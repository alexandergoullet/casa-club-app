// Sample data so every screen works before the backend is connected.
// Once Supabase is set up, these come from the database (see supabase/migrations).

// Bundled images are numeric asset ids from require().

export const PHOTOS: number[] = [
  require('../assets/photos/first-tee.jpg'),
  require('../assets/photos/mediterranean.jpg'),
  require('../assets/photos/doorway.jpg'),
];

export type Member = {
  id: string;
  name: string;
  first: string;
  initials: string;
  tone: string;
  work: string;
  city: string;
  hcp: number;
  rounds: number;
  since: string;
  club: string;
  hosts: boolean;
  hostNote: string;
  mutual: string;
  about: string;
  round: string;
  /** Sample only: whether this member has already said they want to play with you. */
  yes: boolean;
  connected?: string;
  photo: number;
};

export type Person = Pick<Member, 'id' | 'name' | 'first' | 'initials' | 'tone' | 'club'> & { connected?: string };

const base: Omit<Member, 'photo'>[] = [
  {
    id: 'sm', name: 'Sofia Marchetti', first: 'Sofia', initials: 'SM', tone: '#5E6B4E', work: 'Architect', city: 'Milan', hcp: 9, rounds: 40, since: '2026',
    club: 'Golf Club Milano, Monza', hosts: true, hostNote: 'Happy to host members on weekdays', mutual: 'Luca Bianchi and 4 others',
    about: "I design houses by the lake and spend weekends trying to fix my slice. Grew up in Rome, moved north for work and stayed for the mountains. I'll always say yes to a walking round and a long lunch after. Ask me about Italian modernism, or the best risotto in Milan.",
    round: 'Nine holes at dusk in Scotland with my father, the summer before he stopped playing. We didn’t keep score.', yes: true, connected: 'TODAY',
  },
  {
    id: 'jo', name: 'James Okafor', first: 'James', initials: 'JO', tone: '#2F4A5A', work: 'Surgeon', city: 'London', hcp: 4, rounds: 70, since: '2026',
    club: 'Royal Mid-Surrey', hosts: true, hostNote: 'Hosts on Saturdays', mutual: 'Kenji Oda and 2 others',
    about: 'Paediatric surgeon, father of two, early riser. Golf is the one place my phone stays in the bag. I learned the game at a municipal course in Lagos and still love a scruffy links more than any manicured parkland. Happy to talk cricket, jazz or medicine.',
    round: 'A wet Tuesday at Royal Dornoch. Four of us, no one else on the course, and a 3-wood I still think about.', yes: false,
  },
  {
    id: 'cf', name: 'Camille Fournier', first: 'Camille', initials: 'CF', tone: '#7A5A3A', work: 'Wine maker', city: 'Bordeaux', hcp: 18, rounds: 25, since: '2026',
    club: 'Golf du Médoc', hosts: false, hostNote: 'Prefers to be a guest for now', mutual: 'Sofia Marchetti',
    about: "Third generation at our family vineyard near Margaux. I came to golf late and play for the company more than the card. If you visit Bordeaux, the tasting is on me. I'm learning Japanese, badly, and I read too many crime novels.",
    round: 'My first par, aged 34, with three strangers who became my closest friends.', yes: true, connected: 'TODAY',
  },
  {
    id: 'dr', name: 'Daniel Reyes', first: 'Daniel', initials: 'DR', tone: '#3E3550', work: 'Founder', city: 'Mexico City', hcp: 12, rounds: 50, since: '2026',
    club: 'Club de Golf Chapultepec', hosts: true, hostNote: 'Hosts most weekends', mutual: 'No mutual connections yet',
    about: 'I build software for farmers across Latin America. Golf came from my grandfather, who played Chapultepec for fifty years. I travel most months and love meeting people on the first tee. Big fan of mezcal, Formula 1 and very early tee times.',
    round: 'Playing the back nine with my daughter caddying. She read every putt and was right about all of them.', yes: false,
  },
  {
    id: 'an', name: 'Amira Nasser', first: 'Amira', initials: 'AN', tone: '#6B3F3F', work: 'Investor', city: 'Dubai', hcp: 7, rounds: 60, since: '2026',
    club: 'Emirates Golf Club', hosts: true, hostNote: 'Happy to host visiting members', mutual: 'James Okafor and 1 other',
    about: "I invest in early-stage companies across the Gulf and play most mornings before the heat. Born in Beirut, raised in London, home is Dubai. I'm happiest on a quiet course with people who are curious about the world. Next goal: break 75.",
    round: 'A 5am tee time in the desert, before the heat, with the whole course to ourselves.', yes: true, connected: 'TODAY',
  },
];

export const MEMBERS: Member[] = base.map((m, i) => ({ ...m, photo: PHOTOS[i % PHOTOS.length] }));

const EXTRA: Record<string, Person> = {
  lb: { id: 'lb', name: 'Luca Bianchi', first: 'Luca', initials: 'LB', tone: '#4B5D3A', club: 'Real Club Valderrama area', connected: '2 DEC' },
  ko: { id: 'ko', name: 'Kenji Oda', first: 'Kenji', initials: 'KO', tone: '#2E3F4F', club: 'Tokyo', connected: '28 NOV' },
};

export function person(id: string): Person {
  return EXTRA[id] ?? MEMBERS.find((m) => m.id === id) ?? { id, name: 'Member', first: 'Member', initials: '?', tone: '#5C675F', club: '' };
}

/** Short "Mutual · Luca +4" line for Discover cards. */
export function mutualShort(m: Member): string {
  const mm = m.mutual.match(/^(\S+)\s\S+(?: and (\d+) others?)?$/);
  return !mm ? 'New to the club' : 'Mutual · ' + mm[1] + (mm[2] ? ' +' + mm[2] : '');
}

export const PICKABLE_PEOPLE = ['lb', 'ko', ...MEMBERS.map((m) => m.id)];

export type Course = { name: string; place: string; par: number };

// Prototype list. The real app searches a licensed golf course database (all courses worldwide).
export const COURSES: Course[] = (
  [
    ['Real Club Valderrama', 'Sotogrande, Spain', 71], ['Real Club de Golf Sotogrande', 'Sotogrande, Spain', 72],
    ['Finca Cortesin', 'Casares, Spain', 72], ['Real Club de Golf Las Brisas', 'Marbella, Spain', 72],
    ['Old Course, St Andrews', 'St Andrews, Scotland', 72], ['Kingsbarns Golf Links', 'Fife, Scotland', 72],
    ['Muirfield', 'Gullane, Scotland', 71], ['Royal Dornoch, Championship', 'Dornoch, Scotland', 70],
    ['Carnoustie, Championship', 'Carnoustie, Scotland', 72], ['Royal County Down', 'Newcastle, Northern Ireland', 71],
    ['Sunningdale, Old', 'Berkshire, England', 70], ['Wentworth, West', 'Surrey, England', 72],
    ['Emirates Golf Club, Majlis', 'Dubai, UAE', 72], ['Golf Club Milano', 'Monza, Italy', 72],
    ['Pebble Beach Golf Links', 'California, USA', 72], ['TPC Scottsdale, Stadium', 'Arizona, USA', 71],
  ] as const
).map(([name, place, par]) => ({ name, place, par }));

export type Destination = { city: string; country: string; members: number; hosts: string[] };

export const DESTINATIONS: Destination[] = (
  [
    ['Marbella', 'Spain', 38, ['sm', 'cf', 'an']], ['Sotogrande', 'Spain', 21, ['lb']], ['Dubai', 'UAE', 44, ['an', 'jo']],
    ['London', 'United Kingdom', 96, ['jo', 'sm']], ['St Andrews', 'Scotland', 17, ['jo']], ['Algarve', 'Portugal', 26, ['sm', 'cf']],
    ['Scottsdale', 'USA', 33, ['dr']], ['Milan', 'Italy', 29, ['sm']], ['Mexico City', 'Mexico', 18, ['dr']],
    ['Bordeaux', 'France', 12, ['cf']], ['Tokyo', 'Japan', 23, ['ko']], ['Monterey', 'USA', 15, ['dr', 'jo']],
  ] as const
).map(([city, country, members, hosts]) => ({ city, country, members, hosts: [...hosts] }));

export const WANTS = ['A round with a member', 'A host at their club', 'A playing partner', 'Local tips'];

export const TRAVELLING = [
  { id: 'jo', from: 'London', to: 'Dubai', when: '8 to 11 Dec' },
  { id: 'dr', from: 'Mexico City', to: 'Scottsdale', when: '20 to 23 Jan' },
  { id: 'sm', from: 'Milan', to: 'Algarve', when: '3 to 7 Feb' },
  { id: 'an', from: 'Dubai', to: 'St Andrews', when: 'Late May' },
];

export const HCP_RANGES: [string, number, number][] = [
  ['Any', 0, 99], ['0–9', 0, 9], ['10–18', 10, 18], ['19+', 19, 99],
];
