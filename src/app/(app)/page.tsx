'use client';
// Overview, dark fintech layout: plain-words summary, KPI strip, the featured card, the live "Needs you" list,
// the purchase ledger and department budgets. Built with Shadcn UI pieces, Tailwind and Lucide icons.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, CircleCheck, Download, Nfc, Plus, Snowflake } from 'lucide-react';
import { PRODUCTION } from '@/lib/production';
import Term from '@/components/Term';
import { useStore, totals, cardCounts } from '@/components/Store';
import { Foot } from '@/components/ui';
import { Button } from '@/components/shadcn/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/shadcn/card';
import { Badge } from '@/components/shadcn/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shadcn/table';
import { Progress } from '@/components/shadcn/progress';
import { Avatar } from '@/components/shadcn/avatar';
import { TX, type Tx } from '@/lib/data';
import { check } from '@/lib/rules';
import { pct, usd } from '@/lib/format';
import { OLDER, todos } from '@/lib/todos';
import { cn } from '@/lib/utils';
import type { State } from '@/components/Store';

const BUDGET = 2400000, CREDIT = 175334.25, MAY_COUNT = 1168895, CAP = 360000;

/** $1,284,500 → $1.28M, $175,334 → $175K: round numbers for the plain-language sentence. */
const short = (n: number) => n >= 1e6 ? '$' + (n / 1e6).toFixed(2).replace(/0$/, '') + 'M' : '$' + Math.round(n / 1000) + 'K';

type Tone = 'good' | 'warn' | 'bad' | 'info';
/** One status per purchase: green counts, amber needs a receipt or review, red doesn't count. */
function status(S: State, x: Tx): [Tone, string] {
  const r = check(x);
  if (x.exc && S.exc.queued) return ['info', 'Sent for review'];
  if (r.tag === 'NQ') return ['bad', 'Doesn’t count'];
  if (!S.rc[x.id]) return ['warn', 'Needs receipt'];
  if (r.tag === 'REVIEW') return ['warn', 'Needs review'];
  return ['good', 'Counts'];
}
const DOT: Record<Tone, string> = { good: 'bg-emerald-400', warn: 'bg-amber-400', bad: 'bg-red-400', info: 'bg-sky-400' };

function Kpi({ label, value, note, tone, children }: { label: React.ReactNode; value: string; note: React.ReactNode; tone?: 'good'; children?: React.ReactNode }) {
  return (
    <Card className="p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn('mt-1.5 text-2xl font-semibold tracking-tight tabular-nums', tone === 'good' && 'text-emerald-400')}>{value}</div>
      {children}
      <div className="mt-1.5 text-xs text-zinc-500">{note}</div>
    </Card>
  );
}

function CardModule() {
  const { S, update, toast } = useStore();
  const c = S.cam, used = pct(c.spent, c.limit);
  const freeze = () => {
    update(s => { s.cam.frozen = !s.cam.frozen; });
    toast(c.frozen ? 'Camera card unfrozen. Purchases enabled.' : 'Camera card frozen. New purchases will be declined.');
  };
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between pb-4">
        <div><CardTitle>Featured card</CardTitle><CardDescription className="mt-1">Camera department · virtual</CardDescription></div>
        <Link href="/cards/camera" className="inline-flex items-center gap-1 text-xs text-zinc-400 no-underline hover:text-zinc-100 hover:no-underline">Open <ArrowUpRight className="size-3.5" aria-hidden /></Link>
      </CardHeader>
      <CardContent>
        {/* The card itself */}
        <div className={cn('relative aspect-[1.586] w-full overflow-hidden rounded-xl p-5 text-zinc-100 ring-1 ring-white/10',
          'bg-[radial-gradient(120%_90%_at_100%_0%,rgba(16,185,129,0.28),transparent_55%),linear-gradient(140deg,#27272a_0%,#111113_55%,#09090b_100%)]', c.frozen && 'grayscale')}
          role="img" aria-label={`Virtual Visa card for Alex Morgan ending 4821${c.frozen ? ', frozen' : ''}`}>
          <div className="flex items-start justify-between">
            <span className="font-serif text-lg leading-none" style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}>fade2stage</span>
            <Nfc className="size-5 text-zinc-400" aria-hidden />
          </div>
          <div className="mt-5 h-7 w-9 rounded-md bg-[linear-gradient(135deg,#d4d4d8,#71717a)] opacity-80" aria-hidden />
          <div className="absolute inset-x-5 bottom-12 font-mono text-[15px] tracking-[0.18em] tabular-nums text-zinc-200">•••• •••• •••• 4821</div>
          <div className="absolute inset-x-5 bottom-4 flex items-end justify-between">
            <div><div className="text-[9px] uppercase tracking-wider text-zinc-500">Cardholder</div><div className="text-xs font-medium uppercase tracking-wide">Alex Morgan</div></div>
            <div className="text-right"><div className="text-[9px] uppercase tracking-wider text-zinc-500">Valid thru</div><div className="text-xs tabular-nums">09/29</div></div>
            <span className="text-xl font-bold italic tracking-tight text-zinc-100">VISA</span>
          </div>
          {c.frozen && <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/60 text-sm font-medium text-sky-200"><Snowflake className="mr-2 size-4" aria-hidden />Frozen</div>}
        </div>
        {/* Limit and actions */}
        <div className="mt-4 flex items-baseline justify-between text-xs">
          <span className="text-muted-foreground">Spending limit</span>
          <span className="tabular-nums"><b className="font-medium text-zinc-100">{usd(c.spent)}</b> <span className="text-zinc-500">of {usd(c.limit)}</span></span>
        </div>
        <Progress className="mt-2" value={used} label="Card spending limit used" barClassName={used > 85 ? 'bg-amber-400' : 'bg-emerald-400'} />
        <div className="mt-1.5 text-xs text-zinc-500 tabular-nums">{usd(c.limit - c.spent)} left on this card</div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button asChild size="sm"><Link href="/cards/new"><Plus aria-hidden />Issue card</Link></Button>
          <Button size="sm" variant="outline" onClick={freeze}><Snowflake aria-hidden />{c.frozen ? 'Unfreeze' : 'Freeze'}</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function NeedsYou() {
  const { S } = useStore();
  const list = todos(S);
  return (
    <Card id="needs-you">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">Needs you {list.length > 0 && <Badge variant="warn" className="tabular-nums">{list.length}</Badge>}</CardTitle>
        <CardDescription>{list.length ? 'Start at the top. Each one takes a minute.' : 'You’re all caught up.'}</CardDescription>
      </CardHeader>
      <CardContent className="pb-4">
        <ul className="m-0 list-none p-0">
          {list.map(d => (
            <li key={d.key} className="border-t border-border first:border-t-0">
              <Link href={d.href} className="group flex items-center gap-3 py-3 text-inherit no-underline hover:no-underline">
                <span className={cn('size-2 shrink-0 rounded-full', d.tone === 'warn' ? 'bg-amber-400' : d.tone === 'vio' ? 'bg-sky-400' : 'bg-zinc-500')} aria-hidden />
                <span className="min-w-0 flex-1"><b className="block text-sm font-medium text-zinc-100 group-hover:text-white">{d.text}</b><span className="block text-xs text-zinc-500">{d.why}</span></span>
                <span className="inline-flex h-7 items-center rounded-md border border-border px-2.5 text-xs text-zinc-300 group-hover:bg-zinc-800">{d.btn}</span>
              </Link>
            </li>
          ))}
        </ul>
        {!list.length && <p className="m-0 flex items-center gap-2 text-sm text-emerald-400"><CircleCheck className="size-4" aria-hidden />Nothing is waiting on you right now.</p>}
        <p className="mt-3 mb-0 border-t border-border pt-3 text-xs text-zinc-500">
          Also waiting from earlier: {OLDER.checks} purchases with a reviewer and {OLDER.receipts} receipts. <Link href="/transactions" className="text-zinc-300">See all purchases →</Link>
        </p>
      </CardContent>
    </Card>
  );
}

function Ledger() {
  const { S } = useStore();
  const router = useRouter();
  return (
    <Card className="min-w-0">
      <CardHeader className="flex-row items-center justify-between pb-3">
        <div><CardTitle>Purchases</CardTitle><CardDescription className="mt-1">Every card purchase, checked against {PRODUCTION.state}’s rules the moment it happens.</CardDescription></div>
        <Link href="/transactions" className="inline-flex items-center gap-1 text-xs text-zinc-400 no-underline hover:text-zinc-100 hover:no-underline">View all <ArrowUpRight className="size-3.5" aria-hidden /></Link>
      </CardHeader>
      <Table>
        <TableHeader><TableRow className="hover:bg-transparent">
          <TableHead className="pl-5">Date</TableHead><TableHead>Seller</TableHead><TableHead>Cardholder</TableHead>
          <TableHead className="text-right">Amount</TableHead><TableHead className="pr-5"><Term k="tag">Counts?</Term></TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {TX.map(x => {
            const [tone, label] = status(S, x);
            return (
              <TableRow key={x.id} className="cursor-pointer" onClick={() => router.push('/transactions/' + x.id)}>
                <TableCell className="pl-5 whitespace-nowrap text-xs text-zinc-500">{x.when}</TableCell>
                <TableCell className="whitespace-nowrap"><Link href={'/transactions/' + x.id} className="font-medium text-zinc-100 no-underline hover:underline" onClick={e => e.stopPropagation()}>{x.m}</Link></TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5 whitespace-nowrap">
                    <Avatar name={x.who} />
                    <span className="text-zinc-300">{x.who}</span>
                    <Badge variant="outline" className="font-normal">{x.dept}</Badge>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums">{usd(x.amt, 2)}</TableCell>
                <TableCell className="pr-5"><Badge variant={tone}><span className={cn('size-1.5 rounded-full', DOT[tone])} aria-hidden />{label}</Badge></TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}

function Departments() {
  const { S } = useStore();
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between pb-3">
        <div><CardTitle>Departments</CardTitle><CardDescription className="mt-1">Each spends only from its own <Term k="bucket">budget</Term>.</CardDescription></div>
        <Link href="/buckets" className="inline-flex items-center gap-1 text-xs text-zinc-400 no-underline hover:text-zinc-100 hover:no-underline">All <ArrowUpRight className="size-3.5" aria-hidden /></Link>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
        {S.buckets.map(b => {
          const p = pct(b.spent, b.alloc);
          return (
            <div key={b.id}>
              <div className="mb-1.5 flex justify-between gap-3 text-xs"><span className="font-medium text-zinc-200">{b.name}</span><span className="tabular-nums text-zinc-500">{Math.round(p)}%</span></div>
              <Progress value={p} label={`${b.name} budget used`} barClassName={p > 85 ? 'bg-amber-400' : 'bg-zinc-300'} />
              <div className="mt-1.5 text-xs tabular-nums text-zinc-500">{usd(b.alloc - b.spent)} left of {usd(b.alloc)}</div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default function Overview() {
  const { S, toast } = useStore();
  const t = totals(S), c = cardCounts(S);
  // Receipts: this week's purchases plus the older sample ones still missing.
  const allRc = TX.length + OLDER.receipts, got = TX.filter(x => S.rc[x.id]).length;
  const used = pct(t.spent, BUDGET);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="!mb-1 !text-2xl">{PRODUCTION.name}</h1>
          <p className="m-0 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">Feature film · {PRODUCTION.city}, {PRODUCTION.code} · Shoot day 18 of 30 <Badge variant="good">Filming now</Badge></p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => toast('Exports aren’t connected in this prototype')}><Download aria-hidden />Export</Button>
          <Button asChild><Link href="/cards/new"><Plus aria-hidden />Give someone a card</Link></Button>
        </div>
      </div>

      <p className="m-0 max-w-3xl text-lg leading-relaxed text-zinc-400">
        {PRODUCTION.name} has spent <b className="font-semibold text-zinc-50 tabular-nums">{short(t.spent)}</b> of its <b className="font-semibold text-zinc-50">{short(BUDGET)}</b> budget, with 12 shoot days to go.
        About <b className="font-semibold text-emerald-400 tabular-nums">{short(CREDIT)}</b> of that may come back from {PRODUCTION.state} as a <Term k="credit">tax credit</Term>.
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Production budget" value={usd(BUDGET)} note={`${usd(t.avail)} left to spend · ${Math.round(used)}% spent`}>
          <Progress className="mt-3" value={used} label="Production budget spent" />
        </Kpi>
        <Kpi label={<Term k="cap">Approved tax credit amount</Term>} value={usd(CAP)} tone="good"
          note={<>The most {PRODUCTION.state} will give back. You’re on track for <b className="font-medium text-zinc-300">{usd(Math.round(CREDIT))}</b> so far; spending that counts could earn up to <b className="font-medium text-zinc-300">{usd(Math.round(CAP - CREDIT))}</b> more.</>}>
          <Progress className="mt-3" value={CREDIT / CAP * 100} label="Share of the approved tax credit earned so far" barClassName="bg-emerald-400" />
        </Kpi>
        <Kpi label={<Term k="receipt">Receipts collected</Term>} value={`${got} of ${allRc}`}
          note={got === allRc ? 'Every purchase has its receipt.' : <>{allRc - got} still missing. The state checks receipts before paying the credit. <Link href="/transactions" className="text-zinc-300">Add them →</Link></>}>
          <Progress className="mt-3" value={got / allRc * 100} label="Receipts collected" barClassName={got === allRc ? 'bg-emerald-400' : 'bg-amber-400'} />
        </Kpi>
        <Kpi label="Active cards" value={String(c.active)} note={`${c.total} cards in all${c.pending ? ` · ${c.pending} not active yet` : ''}${c.frozen ? ' · 1 frozen' : ''}`} />
      </div>

      <details className="text-sm text-muted-foreground">
        <summary className="cursor-pointer text-zinc-300">How is {short(CREDIT)} worked out?</summary>
        <p className="mt-2 mb-1 max-w-3xl">{usd(MAY_COUNT)} of spending that may count × {PRODUCTION.rate}% {PRODUCTION.state} rate for purchases that count (QE) = <span className="tabular-nums">{usd(CREDIT, 2)}</span>.</p>
        <p className="m-0 max-w-3xl">{PRODUCTION.state} has agreed this production can get up to <Term k="cap">{usd(CAP)}</Term> (sample figure), so <span className="tabular-nums">{usd(CAP - CREDIT, 2)}</span> of room is left. Card purchases only: labor isn’t covered yet. The +5% rural county bonus isn’t met so far. The state makes the final decision. <Link href="/tax">See the rules →</Link></p>
      </details>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
        <CardModule />
        <NeedsYou />
      </div>

      <Ledger />
      <Departments />

      <Foot l="ILLUSTRATIVE WORKSPACE · SAMPLE PRODUCTION DATA" r={`All amounts in USD · ${PRODUCTION.program}`} />
    </div>
  );
}
