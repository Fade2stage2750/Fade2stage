'use client';
// Crew hiring (preview): every start packet sent, what's still missing, and who has proven they're local crew.
import Link from 'next/link';
import { Lock, Send } from 'lucide-react';
import { PRODUCTION } from '@/lib/production';
import { useStore } from '@/components/Store';
import { Foot } from '@/components/ui';
import { Button } from '@/components/shadcn/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/shadcn/card';
import { Badge } from '@/components/shadcn/badge';
import { Avatar } from '@/components/shadcn/avatar';
import { Progress } from '@/components/shadcn/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shadcn/table';
import { DEMO_PARTNER, docsOf, hiringSummary, missingOf } from '@/lib/hiring';
import { ResidencyBadge, StatusBadge } from '@/components/HiringBadges';

export default function HiringPage() {
  const { S } = useStore();
  const sum = hiringSummary(S.hires);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="!mb-1 flex items-center gap-3">Crew hiring <Badge variant="info">Preview</Badge></h1>
          <p className="m-0 max-w-2xl text-sm text-muted-foreground">Send each new hire their start paperwork online. They fill it in on their phone, and you see what’s missing at a glance, including proof they’re local crew for the {PRODUCTION.state} tax credit.</p>
        </div>
        <Button asChild><Link href="/hiring/new"><Send aria-hidden />Send a start packet</Link></Button>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-foreground bg-info-fill px-4 py-3 text-sm text-info">
        <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p className="m-0">This is how hiring will work once Fade2stage connects to a payroll partner. Tax forms, ID checks and bank details will be collected by that partner, so Fade2stage never stores Social Security numbers. For now, nothing is emailed and the crew below are samples.</p>
      </div>

      <div className="grid grid-cols-2 gap-[1.5px] border-[1.5px] border-border bg-foreground lg:grid-cols-4">
        <Card className="border-0 p-4"><div className="font-mono text-[15px] leading-tight text-muted-foreground">Start packets sent</div><div className="mt-2 font-serif text-[34px] leading-none font-medium">{sum.sent}</div></Card>
        <Card className="border-0 p-4"><div className="font-mono text-[15px] leading-tight text-muted-foreground">All paperwork in</div><div className="mt-2 font-serif text-[34px] leading-none font-medium text-good">{sum.complete}</div></Card>
        <Card className="border-0 p-4"><div className="font-mono text-[15px] leading-tight text-muted-foreground">Forms still missing</div><div className={'mt-2 font-serif text-[34px] leading-none font-medium ' + (sum.missing ? 'text-warn' : 'text-good')}>{sum.missing}</div></Card>
        <Card className="border-0 p-4">
          <div className="font-mono text-[15px] leading-tight text-muted-foreground">Local crew with proof</div>
          <div className="mt-2 font-serif text-[34px] leading-none font-medium">{sum.localProven} <span className="text-base font-normal text-muted-foreground">of {sum.localClaimed}</span></div>
          <div className="mt-1 text-xs text-muted-foreground">Who say they live in {PRODUCTION.state}</div>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle>Start packets</CardTitle><CardDescription>Open someone to see each form and send a reminder.</CardDescription></CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">Name</TableHead><TableHead>Job</TableHead><TableHead>Hired as</TableHead>
              <TableHead className="w-48">Forms done</TableHead><TableHead>Local crew</TableHead><TableHead className="pr-5">Status</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {S.hires.map(h => {
                const all = docsOf(h).length, done = all - missingOf(h).length;
                return (
                  <TableRow key={h.id}>
                    <TableCell className="pl-5"><div className="flex items-center gap-2.5 whitespace-nowrap"><Avatar name={h.name} /><Link href={`/hiring/${h.id}`} className="font-medium text-foreground">{h.name}</Link></div></TableCell>
                    <TableCell><div className="whitespace-nowrap text-foreground">{h.role}</div><div className="text-xs text-muted-foreground">{h.dept}</div></TableCell>
                    <TableCell className="whitespace-nowrap text-foreground">{h.type === 'employee' ? 'Employee' : 'Contractor'}{h.union ? <span className="text-muted-foreground"> · union</span> : null}</TableCell>
                    <TableCell><div className="flex items-center gap-3"><Progress value={all ? done / all * 100 : 0} label={`${h.name}'s forms done`} barClassName={done === all ? 'bg-good-fill' : 'bg-foreground'} /><span className="w-10 shrink-0 text-right text-xs tabular-nums text-muted-foreground">{done}/{all}</span></div></TableCell>
                    <TableCell><ResidencyBadge h={h} /></TableCell>
                    <TableCell className="pr-5"><StatusBadge h={h} /></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
      <Foot l="PREVIEW · SAMPLE CREW" r={`Payroll partner: ${DEMO_PARTNER.connected ? DEMO_PARTNER.name : 'not connected yet'}`} />
    </div>
  );
}
