'use client';
// The demo's state, shared by every page. It lives in the browser only and resets on reload.
// When a database is added, this is the layer to replace with server data.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { freshBuckets, defaultLine, type Bucket } from '@/lib/data';
import { ttFresh, type TesterForm } from '@/lib/tester';
import { sampleHires, type Hire } from '@/lib/hiring';

export type Receipt = { name: string; at: string; sample?: boolean; size?: number; img?: boolean; url?: string };
export type Flash = { view: string; title: string; text: string; chip?: string };
export type Exception = { nv: boolean; loc: boolean; fte: boolean; reg: boolean; pt: '' | 'no' | 'yes' | 'unsure'; dealer: boolean; note: string; queued: boolean };
export type IssuedCard = { name: string; email: string; nick: string; bucket: string; acct: string; limit: number; per: number };
export type NewBucketForm = { name: string; amt: string; src: string };
export type NewCardForm = { name: string; email: string; nick: string; bucket: string; acct: string; limit: string; per: string };

export type State = {
  buckets: Bucket[]; issued: IssuedCard[]; lastNew: string | null;
  cam: { limit: number; spent: number; frozen: boolean }; addAmt: number;
  exc: Exception; flash: Flash | null; err: Record<string, string>;
  txf: 'all' | 'review' | 'nq' | 'rc'; rq: string; rf: 'card' | 'labor' | 'nq' | 'all';
  rc: Record<string, Receipt>;
  nb: NewBucketForm; nc: NewCardForm | null;
  tt: TesterForm; st: string; stErr: string; stOpen: boolean;
  bucketFlash: { id: string; name: string } | null;
  /** Screens visited, and whether the Start here guide is on. */
  seen: string[]; guide: boolean; triedTester: boolean;
  /** Crew start packets (hiring preview). */
  hires: Hire[];
};

export const fresh = (): State => ({
  buckets: freshBuckets(), issued: [], lastNew: null,
  cam: { limit: 15000, spent: 4850, frozen: false }, addAmt: 5000,
  exc: { nv: false, loc: false, fte: false, reg: false, pt: '', dealer: false, note: '', queued: false },
  flash: null, err: {}, txf: 'all', rq: '', rf: 'card',
  rc: {
    vfg: { name: 'vegas-film-gear-receipt.jpg', sample: true, at: 'today' },
    ssc: { name: 'silver-state-catering-receipt.jpg', sample: true, at: 'yesterday' },
    mss: { name: 'mojave-set-supply-receipt.jpg', sample: true, at: 'yesterday' },
    air: { name: 'airline-booking-receipt.jpg', sample: true, at: 'Monday' },
  },
  nb: { name: 'Wardrobe', amt: '50000', src: 'pay' }, nc: null,
  tt: ttFresh(), st: '', stErr: '', stOpen: false, bucketFlash: null, seen: [], guide: false, triedTester: false,
  hires: sampleHires(),
});

export const ncDefault = (S: State, bucketId: string): NewCardForm => {
  const b = S.buckets.find(x => x.id === bucketId)!;
  return { name: 'Jordan Lee', email: 'jordan.lee@example.com', nick: b.name + ' purchases', bucket: bucketId, acct: defaultLine(b), limit: '5000', per: '1000' };
};

type Store = {
  S: State;
  /** Change the state, then re-render. */
  update: (fn: (s: State) => void) => void;
  toast: (text: string) => void;
  toastText: string; toastOn: boolean;
  reset: () => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const ref = useRef<State>(fresh());
  const [version, setVersion] = useState(0);
  const [toastText, setToastText] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const update = useCallback((fn: (s: State) => void) => { fn(ref.current); setVersion(v => v + 1); }, []);
  const toast = useCallback((text: string) => {
    setToastText(text); setToastOn(true);
    clearTimeout(timer.current); timer.current = setTimeout(() => setToastOn(false), 2400);
  }, []);
  const reset = useCallback(() => {
    for (const r of Object.values(ref.current.rc)) if (r.url) URL.revokeObjectURL(r.url);
    ref.current = fresh(); setVersion(v => v + 1);
  }, []);

  // version is listed so every update gives consumers a new value and re-renders them.
  const value = useMemo(() => ({ S: ref.current, update, toast, toastText, toastOn, reset }), [version, update, toast, toastText, toastOn, reset]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

export const findBucket = (S: State, id: string) => S.buckets.find(b => b.id === id)!;
export const pendingCards = (S: State, id: string) => S.issued.filter(c => c.bucket === id).length;
export const totals = (S: State) => { const spent = S.buckets.reduce((a, b) => a + b.spent, 0); return { spent, avail: 2400000 - spent }; };
export const cardCounts = (S: State) => {
  const frozen = S.cam.frozen ? 1 : 0;
  return { total: 24 + S.issued.length, active: 24 - frozen, pending: S.issued.length, frozen };
};
