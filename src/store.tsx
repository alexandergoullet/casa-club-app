// App state for the sample-data version. Every action here maps to a Supabase table
// (see supabase/migrations/0001_init.sql) once the backend is connected.

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

export type Me = {
  name: string;
  work: string;
  city: string;
  club: string;
  hcp: number;
  hosting: boolean;
  about: string;
  round: string;
};

export type Round = { course: string; date: string; par: number; score: number; with: string[]; pending?: boolean };
export type Trip = { city: string; country: string; from: string; to: string; wants: string[]; vis: 'all' | 'conn'; note?: string };
export type ChatMessage = { me: boolean; text: string };

type State = {
  me: Me;
  invited: boolean;
  photos: string[]; // tones for now; real photos come from Supabase Storage
  rounds: Round[];
  myTrips: Trip[];
  chats: string[];
  log: Record<string, ChatMessage[]>;
  offered: Record<string, boolean>;
  toast: string;
  // Discover
  idx: number;
  place: string;
  hostsOnly: boolean;
  hcpF: number;
  tab: Tab;
};

export type Tab = 'discover' | 'trips' | 'rounds' | 'inbox' | 'me';

const initial: State = {
  me: { name: 'Alexander', work: '', city: '', club: '', hcp: 12, hosting: true, about: '', round: '' },
  invited: false,
  photos: ['#1F3A2E', '#5A4630', '#2F4A5A'],
  rounds: [
    { course: 'Real Club Valderrama', date: '28 Nov 2026', par: 71, score: 84, with: ['lb'] },
    { course: 'Emirates Golf Club, Majlis', date: '9 Nov 2026', par: 72, score: 88, with: ['an', 'jo'] },
    { course: 'Golf Club Milano', date: '19 Oct 2026', par: 72, score: 86, with: ['sm'] },
    { course: 'Finca Cortesin', date: '2 Oct 2026', par: 72, score: 91, with: [] },
    { course: 'Real Club de Golf Las Brisas', date: '14 Sep 2026', par: 72, score: 89, with: ['lb'] },
    { course: 'Old Course, St Andrews', date: '22 Aug 2026', par: 72, score: 93, with: ['jo', 'ko'] },
  ],
  myTrips: [{ city: 'Marbella', country: 'Spain', from: '12 Jan', to: '16 Jan', wants: ['A host at their club', 'A round with a member'], vis: 'all' }],
  chats: ['lb', 'ko'],
  log: {
    lb: [
      { me: false, text: 'Good to connect. Are you still coming to Sotogrande in January?' },
      { me: true, text: 'I am, the week of the 12th.' },
      { me: false, text: 'Then you must play my club. I’ll put us down for the Tuesday.' },
    ],
    ko: [{ me: false, text: 'If you’re ever in Tokyo in spring, I know a course you’ll never forget.' }],
  },
  offered: {},
  toast: '',
  idx: 0,
  place: 'near',
  hostsOnly: false,
  hcpF: 0,
  tab: 'discover',
};

type Store = State & {
  set: (patch: Partial<State> | ((s: State) => Partial<State>)) => void;
  flash: (msg: string) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const set = useCallback<Store['set']>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  }, []);

  const flash = useCallback((msg: string) => {
    setState((s) => ({ ...s, toast: msg }));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState((s) => ({ ...s, toast: '' })), 2400);
  }, []);

  const value = useMemo(() => ({ ...state, set, flash }), [state, set, flash]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
