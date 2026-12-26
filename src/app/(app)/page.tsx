'use client';
// Overview: plain-words summary, KPI strip, the featured card, the live "Needs you" list,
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

function Kpi({ label, value, note, tone, children }: { label: React.ReactNode; value: string; note: React.ReactNode; tone?: 'good'; children?: React.ReactNode }) {
  return (
    <Card className="border-0 p-4">
      <div className="font-mono text-[15px] leading-tight text-muted-foreground">{label}</div>
      <div className={cn('mt-2 font-serif text-[34px] leading-none font-medium tracking-tight', tone === 'good' && 'text-good')}>{value}</div>
      {children}
      <div className="mt-1.5 text-xs text-muted-foreground">{note}</div>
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
        <Link href="/cards/camera" className="inline-flex items-center gap-1 text-xs text-muted-foreground no-underline hover:text-foreground hover:no-underline">Open <ArrowUpRight className="size-3.5" aria-hidden /></Link>
      </CardHeader>
      <CardContent>
        {/* The card itself */}
        <div className={cn('relative aspect-[1.586] w-full overflow-hidden rounded-[14px] bg-foreground p-5 text-white', c.frozen && 'grayscale')}
          role="img" aria-label={`Virtual Visa card for Alex Morgan ending 4821${c.frozen ? ', frozen' : ''}`}>
          <div className="flex items-start justify-between">
            <span className="font-serif text-xl leading-none">fade2stage</span>
            <Nfc className="size-5" aria-hidden />
          </div>
          <div className="mt-5 h-7 w-9 rounded-md bg-warn-fill" aria-hidden />
          <div className="absolute inset-x-5 bottom-12 font-mono text-[17px] tracking-[0.12em]">•••• •••• •••• 4821</div>
          <div className="absolute inset-x-5 bottom-4 flex items-end justify-between">
            <div><div className="font-mono text-xs text-white/75">Cardholder</div><div className="font-mono text-sm">Alex Morgan</div></div>
            <div className="text-right"><div className="font-mono text-xs text-white/75">Valid thru</div><div className="font-mono text-sm">09/29</div></div>
            <span className="text-xl font-bold italic tracking-tight">VISA</span>
          </div>
          {c.frozen && <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-sm font-medium text-white"><Snowflake className="mr-2 size-4" aria-hidden />Frozen</div>}
        </div>
        {/* Limit and actions */}
        <div className="mt-4 flex items-baseline justify-between text-xs">
          <span className="text-muted-foreground">Spending limit</span>
          <span className="tabular-nums"><b className="font-medium text-foreground">{usd(c.spent)}</b> <span className="text-muted-foreground">of {usd(c.limit)}</span></span>
        </div>
        <Progress className="mt-2" value={used} label="Card spending limit used" barClassName={used > 85 ? 'bg-warn-fill' : 'bg-good-fill'} />
        <div className="mt-1.5 text-xs text-muted-foreground tabular-nums">{usd(c.limit - c.spent)} left on this card</div>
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
                <span className={cn('size-3 shrink-0 border border-foreground', d.tone === 'warn' ? 'bg-warn-fill' : d.tone === 'vio' ? 'bg-info-fill' : 'bg-muted-foreground')} aria-hidden />
                <span className="min-w-0 flex-1"><b className="block text-sm font-medium text-foreground group-hover:text-foreground">{d.text}</b><span className="block text-xs text-muted-foreground">{d.why}</span></span>
                <span className="inline-flex h-7 items-center rounded-md border border-border px-2.5 text-xs text-foreground group-hover:bg-accent">{d.btn}</span>
              </Link>
            </li>
          ))}
        </ul>
        {!list.length && <p className="m-0 flex items-center gap-2 text-sm text-good"><CircleCheck className="size-4" aria-hidden />Nothing is waiting on you right now.</p>}
        <p className="mt-3 mb-0 border-t border-border pt-3 text-xs text-muted-foreground">
          Also waiting from earlier: {OLDER.checks} purchases with a reviewer and {OLDER.receipts} receipts. <Link href="/transactions" className="text-foreground">See all purchases →</Link>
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
        <Link href="/transactions" className="inline-flex items-center gap-1 text-xs text-muted-foreground no-underline hover:text-foreground hover:no-underline">View all <ArrowUpRight className="size-3.5" aria-hidden /></Link>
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
                <TableCell className="pl-5 whitespace-nowrap text-xs text-muted-foreground">{x.when}</TableCell>
                <TableCell className="whitespace-nowrap"><Link href={'/transactions/' + x.id} className="font-medium text-foreground no-underline hover:underline" onClick={e => e.stopPropagation()}>{x.m}</Link></TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5 whitespace-nowrap">
                    <Avatar name={x.who} />
                    <span className="text-foreground">{x.who}</span>
                    <Badge variant="outline" className="font-normal">{x.dept}</Badge>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums">{usd(x.amt, 2)}</TableCell>
                <TableCell className="pr-5"><Badge variant={tone}>{label}</Badge></TableCell>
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
        <Link href="/buckets" className="inline-flex items-center gap-1 text-xs text-muted-foreground no-underline hover:text-foreground hover:no-underline">All <ArrowUpRight className="size-3.5" aria-hidden /></Link>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
        {S.buckets.map(b => {
          const p = pct(b.spent, b.alloc);
          return (
            <div key={b.id}>
              <div className="mb-1.5 flex justify-between gap-3 text-xs"><span className="font-medium text-foreground">{b.name}</span><span className="tabular-nums text-muted-foreground">{Math.round(p)}%</span></div>
              <Progress value={p} label={`${b.name} budget used`} barClassName={p > 85 ? 'bg-warn-fill' : 'bg-foreground'} />
              <div className="mt-1.5 text-xs tabular-nums text-muted-foreground">{usd(b.alloc - b.spent)} left of {usd(b.alloc)}</div>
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
          <h1 className="!mb-1">{PRODUCTION.name}</h1>
          <p className="m-0 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">Feature film · {PRODUCTION.city}, {PRODUCTION.code} · Shoot day 18 of 30 <Badge variant="good">Filming now</Badge></p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => toast('Exports aren’t connected in this prototype')}><Download aria-hidden />Export</Button>
          <Button asChild><Link href="/cards/new"><Plus aria-hidden />Give someone a card</Link></Button>
        </div>
      </div>

      <p className="mt-0 mb-6 max-w-3xl text-lg leading-relaxed">
        {PRODUCTION.name} has spent <b className="font-semibold text-foreground tabular-nums">{short(t.spent)}</b> of its <b className="font-semibold text-foreground">{short(BUDGET)}</b> budget, with 12 shoot days to go.
        About <mark><b className="font-semibold">{short(CREDIT)}</b></mark> of that may come back from {PRODUCTION.state} as a <Term k="credit">tax credit</Term>.
      </p>

      <div className="grid grid-cols-1 gap-[1.5px] border-[1.5px] border-border bg-foreground sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Production budget" value={usd(BUDGET)} note={`${usd(t.avail)} left to spend · ${Math.round(used)}% spent`}>
          <Progress className="mt-3" value={used} label="Production budget spent" />
        </Kpi>
        <Kpi label={<Term k="cap">Approved tax credit amount</Term>} value={usd(CAP)} tone="good"
          note={<>The most {PRODUCTION.state} will give back. You’re on track for <b className="font-medium text-foreground">{usd(Math.round(CREDIT))}</b> so far; spending that counts could earn up to <b className="font-medium text-foreground">{usd(Math.round(CAP - CREDIT))}</b> more.</>}>
          <Progress className="mt-3" value={CREDIT / CAP * 100} label="Share of the approved tax credit earned so far" barClassName="bg-good-fill" />
        </Kpi>
        <Kpi label={<Term k="receipt">Receipts collected</Term>} value={`${got} of ${allRc}`}
          note={got === allRc ? 'Every purchase has its receipt.' : <>{allRc - got} still missing. The state checks receipts before paying the credit. <Link href="/transactions" className="text-foreground">Add them →</Link></>}>
          <Progress className="mt-3" value={got / allRc * 100} label="Receipts collected" barClassName={got === allRc ? 'bg-good-fill' : 'bg-warn-fill'} />
        </Kpi>
        <Kpi label="Active cards" value={String(c.active)} note={`${c.total} cards in all${c.pending ? ` · ${c.pending} not active yet` : ''}${c.frozen ? ' · 1 frozen' : ''}`} />
      </div>

      <details className="text-sm text-muted-foreground">
        <summary className="cursor-pointer text-foreground">How is {short(CREDIT)} worked out?</summary>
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
