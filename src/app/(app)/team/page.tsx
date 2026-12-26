'use client';
// Team: everyone who holds a production card, their department, card and spending so far.
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { PRODUCTION } from '@/lib/production';
import { useStore, findBucket } from '@/components/Store';
import { Foot } from '@/components/ui';
import { Button } from '@/components/shadcn/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/shadcn/card';
import { Badge } from '@/components/shadcn/badge';
import { Avatar } from '@/components/shadcn/avatar';
import { Progress } from '@/components/shadcn/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shadcn/table';
import { BASE, TX } from '@/lib/data';
import { pct, usd } from '@/lib/format';

type Person = { name: string; last: string; dept: string; limit: number; spent: number; state: 'active' | 'frozen' | 'pending'; href?: string };

export default function TeamPage() {
  const { S } = useStore();
  const people: Person[] = [
    ...BASE.map(([name, last, bucket, limit]) => ({
      name, last, limit,
      dept: findBucket(S, bucket)?.name || bucket,
      spent: TX.filter(x => x.who === name).reduce((a, x) => a + x.amt, 0),
      state: (last === '4821' && S.cam.frozen ? 'frozen' : 'active') as Person['state'],
      href: last === '4821' ? '/cards/camera' : undefined,
    })),
    ...S.issued.map(c => ({ name: c.name, last: '····', dept: findBucket(S, c.bucket)?.name || c.bucket, limit: c.limit, spent: 0, state: 'pending' as const })),
  ];
  const active = people.filter(p => p.state === 'active').length;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="!mb-1">Team</h1>
          <p className="m-0 text-sm text-muted-foreground">Everyone on {PRODUCTION.name} who can buy with a production card. Hiring paperwork is in <Link href="/hiring" className="text-foreground">Crew hiring</Link>.</p>
        </div>
        <Button asChild><Link href="/cards/new"><Plus aria-hidden />Give someone a card</Link></Button>
      </div>
      <div className="grid grid-cols-1 gap-[1.5px] border-[1.5px] border-border bg-foreground sm:grid-cols-3">
        <Card className="border-0 p-4"><div className="font-mono text-[15px] leading-tight text-muted-foreground">People with cards</div><div className="mt-2 font-serif text-[34px] leading-none font-medium">{people.length}</div></Card>
        <Card className="border-0 p-4"><div className="font-mono text-[15px] leading-tight text-muted-foreground">Active right now</div><div className="mt-2 font-serif text-[34px] leading-none font-medium text-good">{active}</div></Card>
        <Card className="border-0 p-4"><div className="font-mono text-[15px] leading-tight text-muted-foreground">Spent this week, shown below</div><div className="mt-2 font-serif text-[34px] leading-none font-medium">{usd(people.reduce((a, p) => a + p.spent, 0), 2)}</div></Card>
      </div>
      <Card>
        <CardHeader className="pb-3"><CardTitle>Cardholders</CardTitle><CardDescription>Each card spends only from its department’s budget.</CardDescription></CardHeader>
        <Table>
          <TableHeader><TableRow className="hover:bg-transparent">
            <TableHead className="pl-5">Name</TableHead><TableHead>Department</TableHead><TableHead>Card</TableHead>
            <TableHead className="text-right">Spent this week</TableHead><TableHead className="w-56">Card limit used</TableHead><TableHead className="pr-5">Status</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {people.map(p => {
              const used = pct(p.spent, p.limit);
              return (
                <TableRow key={p.name + p.last}>
                  <TableCell className="pl-5"><div className="flex items-center gap-2.5 whitespace-nowrap"><Avatar name={p.name} />{p.href ? <Link href={p.href} className="font-medium text-foreground">{p.name}</Link> : <span className="font-medium text-foreground">{p.name}</span>}</div></TableCell>
                  <TableCell><Badge variant="outline" className="font-normal">{p.dept}</Badge></TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-xs text-muted-foreground tabular-nums">•••• {p.last}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{usd(p.spent, 2)}</TableCell>
                  <TableCell><div className="flex items-center gap-3"><Progress value={used} label={`${p.name}'s card limit used`} barClassName="bg-foreground" /><span className="w-24 shrink-0 text-right text-xs tabular-nums text-muted-foreground">of {usd(p.limit)}</span></div></TableCell>
                  <TableCell className="pr-5">{p.state === 'active' ? <Badge variant="good">Active</Badge> : p.state === 'frozen' ? <Badge variant="info">Frozen</Badge> : <Badge variant="warn">Not active yet</Badge>}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
      <Foot l="ILLUSTRATIVE WORKSPACE · SAMPLE PRODUCTION DATA" r="Sample cardholders · spending from this week’s purchases" />
    </div>
  );
}
