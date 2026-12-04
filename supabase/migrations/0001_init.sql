-- Casa Club: first database schema.
-- Members apply, the club approves them, they swipe ("play with me"), match, message,
-- post trips, offer to host, and log rounds that the people they played with confirm.
-- Row level security is on for every table: members only see what they should.

create extension if not exists "pgcrypto";

-- ---------- Members ----------

create type member_status as enum ('applied', 'waitlisted', 'approved', 'suspended');

create table public.members (
  id            uuid primary key references auth.users (id) on delete cascade,
  status        member_status not null default 'applied',
  member_no     integer unique,
  full_name     text not null,
  city          text,
  work          text,
  home_club     text,
  handicap      numeric(4,1),
  about         text check (char_length(about) <= 300),
  favourite_round text,
  hosts         boolean not null default false,
  host_note     text,
  instagram     text,
  linkedin      text not null,                -- required to apply
  invited_by    uuid references public.members (id),
  invites_left  integer not null default 3,
  created_at    timestamptz not null default now(),
  approved_at   timestamptz
);

create table public.member_photos (
  id          uuid primary key default gen_random_uuid(),
  member_id   uuid not null references public.members (id) on delete cascade,
  path        text not null,                  -- Supabase Storage path
  position    smallint not null check (position between 0 and 5), -- 0 = main photo
  approved    boolean not null default false, -- checked by the club before members see it
  created_at  timestamptz not null default now(),
  unique (member_id, position)
);

-- Phone numbers a member wants to be hidden from (hashed on the device).
create table public.hidden_contacts (
  member_id   uuid not null references public.members (id) on delete cascade,
  phone_hash  text not null,
  primary key (member_id, phone_hash)
);

-- ---------- Discover: likes and matches ----------

create table public.plays (
  from_id     uuid not null references public.members (id) on delete cascade,
  to_id       uuid not null references public.members (id) on delete cascade,
  wants_to_play boolean not null,             -- true = swiped right, false = passed
  created_at  timestamptz not null default now(),
  primary key (from_id, to_id),
  check (from_id <> to_id)
);

create table public.matches (
  id          uuid primary key default gen_random_uuid(),
  member_a    uuid not null references public.members (id) on delete cascade,
  member_b    uuid not null references public.members (id) on delete cascade,
  created_at  timestamptz not null default now(),
  check (member_a < member_b),
  unique (member_a, member_b)
);

-- When both members want to play, create the match.
create function public.make_match() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.wants_to_play and exists (
    select 1 from plays p where p.from_id = new.to_id and p.to_id = new.from_id and p.wants_to_play
  ) then
    insert into matches (member_a, member_b)
    values (least(new.from_id, new.to_id), greatest(new.from_id, new.to_id))
    on conflict do nothing;
  end if;
  return new;
end $$;

create trigger plays_make_match after insert or update on public.plays
for each row execute function public.make_match();

-- ---------- Messages ----------

create table public.messages (
  id          uuid primary key default gen_random_uuid(),
  match_id    uuid not null references public.matches (id) on delete cascade,
  sender_id   uuid not null references public.members (id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 4000),
  created_at  timestamptz not null default now(),
  read_at     timestamptz
);
create index on public.messages (match_id, created_at);

-- ---------- Trips and hosting ----------

create type trip_visibility as enum ('all', 'connections');

create table public.trips (
  id          uuid primary key default gen_random_uuid(),
  member_id   uuid not null references public.members (id) on delete cascade,
  city        text not null,
  country     text not null,
  arrive_on   date not null,
  leave_on    date,
  looking_for text[] not null default '{}',
  visibility  trip_visibility not null default 'all',
  note        text,
  created_at  timestamptz not null default now(),
  check (leave_on is null or leave_on > arrive_on)
);

create table public.host_offers (
  trip_id     uuid not null references public.trips (id) on delete cascade,
  host_id     uuid not null references public.members (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (trip_id, host_id)
);

-- ---------- Courses and rounds ----------

-- Filled from a licensed golf course database. Par is never typed by members.
create table public.courses (
  id          uuid primary key default gen_random_uuid(),
  external_id text unique,
  name        text not null,
  place       text not null,
  country     text,
  par         smallint not null
);
create index courses_search on public.courses using gin (to_tsvector('simple', name || ' ' || place));

create table public.rounds (
  id          uuid primary key default gen_random_uuid(),
  member_id   uuid not null references public.members (id) on delete cascade,
  course_id   uuid not null references public.courses (id),
  played_on   date not null check (played_on <= current_date),
  score       smallint not null check (score between 50 and 160),
  created_at  timestamptz not null default now()
);

create table public.round_partners (
  round_id    uuid not null references public.rounds (id) on delete cascade,
  partner_id  uuid not null references public.members (id) on delete cascade,
  confirmed   boolean not null default false,
  primary key (round_id, partner_id)
);

-- ---------- Helpers ----------

create function public.is_approved(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where id = uid and status = 'approved');
$$;

create function public.in_match(m uuid, uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from matches where id = m and (member_a = uid or member_b = uid));
$$;

create function public.connected(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from matches where member_a = least(a, b) and member_b = greatest(a, b));
$$;

-- ---------- Row level security ----------

alter table public.members         enable row level security;
alter table public.member_photos   enable row level security;
alter table public.hidden_contacts enable row level security;
alter table public.plays           enable row level security;
alter table public.matches         enable row level security;
alter table public.messages        enable row level security;
alter table public.trips           enable row level security;
alter table public.host_offers     enable row level security;
alter table public.courses         enable row level security;
alter table public.rounds          enable row level security;
alter table public.round_partners  enable row level security;

-- Members: you can always see and edit yourself; approved members see other approved members.
create policy "own profile" on public.members for select using (id = auth.uid());
create policy "approved see approved" on public.members for select
  using (status = 'approved' and public.is_approved(auth.uid()));
create policy "apply" on public.members for insert with check (id = auth.uid() and status = 'applied');
create policy "edit own" on public.members for update using (id = auth.uid())
  with check (id = auth.uid());
-- Status, member number and approval are changed by the club (service role), not by members.
revoke update (status, member_no, approved_at, invites_left) on public.members from authenticated;

create policy "own photos" on public.member_photos for all using (member_id = auth.uid()) with check (member_id = auth.uid());
create policy "see approved photos" on public.member_photos for select
  using (approved and public.is_approved(auth.uid()));

create policy "own hidden contacts" on public.hidden_contacts for all using (member_id = auth.uid()) with check (member_id = auth.uid());

-- Plays are private: you only see your own swipes.
create policy "own plays" on public.plays for all using (from_id = auth.uid())
  with check (from_id = auth.uid() and public.is_approved(auth.uid()));

create policy "my matches" on public.matches for select using (auth.uid() in (member_a, member_b));

create policy "read my chats" on public.messages for select using (public.in_match(match_id, auth.uid()));
create policy "send in my chats" on public.messages for insert
  with check (sender_id = auth.uid() and public.in_match(match_id, auth.uid()));

create policy "own trips" on public.trips for all using (member_id = auth.uid()) with check (member_id = auth.uid());
create policy "see trips" on public.trips for select using (
  public.is_approved(auth.uid()) and (visibility = 'all' or public.connected(member_id, auth.uid()))
);

create policy "offer to host" on public.host_offers for insert
  with check (host_id = auth.uid() and public.is_approved(auth.uid()));
create policy "see offers" on public.host_offers for select using (
  host_id = auth.uid() or exists (select 1 from public.trips t where t.id = trip_id and t.member_id = auth.uid())
);

create policy "courses readable" on public.courses for select using (auth.uid() is not null);

create policy "own rounds" on public.rounds for all using (member_id = auth.uid()) with check (member_id = auth.uid());
create policy "partner sees round" on public.rounds for select using (
  exists (select 1 from public.round_partners rp where rp.round_id = id and rp.partner_id = auth.uid())
);

create policy "tag partners" on public.round_partners for insert with check (
  exists (select 1 from public.rounds r where r.id = round_id and r.member_id = auth.uid())
);
create policy "see partners" on public.round_partners for select using (
  partner_id = auth.uid() or exists (select 1 from public.rounds r where r.id = round_id and r.member_id = auth.uid())
);
create policy "confirm my tag" on public.round_partners for update using (partner_id = auth.uid())
  with check (partner_id = auth.uid());

-- Realtime for chat.
alter publication supabase_realtime add table public.messages;
