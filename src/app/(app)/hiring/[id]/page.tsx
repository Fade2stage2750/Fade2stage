'use client';
// One start packet (preview). Left: the producer's checklist. Right: what the new hire sees on their phone.
// Steps marked with a lock are where the payroll partner's secure forms will open; here they're stand-ins.
import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Bell, Check, CircleCheck, Circle, Lock, PenLine, Upload } from 'lucide-react';
import { PRODUCTION } from '@/lib/production';
import { useStore } from '@/components/Store';
import { ResidencyBadge, StatusBadge } from '@/components/HiringBadges';
import { Button } from '@/components/shadcn/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/shadcn/card';
import { Avatar } from '@/components/shadcn/avatar';
import { Badge } from '@/components/shadcn/badge';
import { DOCS, docsOf, missingOf, type DocId, type Hire } from '@/lib/hiring';
import { cn } from '@/lib/utils';

const Sample = ({ rows }: { rows: [string, string][] }) => (
  <dl className="m-0 space-y-2 text-xs">
    {rows.map(([k, v]) => <div key={k} className="rounded-md border border-border bg-background px-2.5 py-1.5"><dt className="text-muted-foreground">{k}</dt><dd className="m-0 text-foreground">{v}</dd></div>)}
  </dl>
);

function StepBody({ h, d, finish, setLocal }: { h: Hire; d: DocId; finish: () => void; setLocal: (v: boolean) => void }) {
  const doc = DOCS[d];
  if (doc.handler === 'partner') return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg border border-foreground bg-info-fill p-3 text-xs text-info">
        <Lock className="mb-1.5 size-4" aria-hidden />
        <p className="m-0">This form holds private details, so the payroll partner’s secure screen opens here. Fade2stage only learns that it’s done.</p>
      </div>
      <p className="m-0 text-xs text-muted-foreground">{doc.what}</p>
      <Button size="sm" className="w-full" onClick={finish}><Check aria-hidden />Mark done (preview)</Button>
    </div>
  );
  if (d === 'residency' && h.local === null) return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-sm text-foreground">Do you live in {PRODUCTION.state}?</p>
      <p className="m-0 text-xs text-muted-foreground">Local crew can raise the production’s tax credit, so we ask everyone.</p>
      <div className="grid grid-cols-2 gap-2"><Button size="sm" variant="outline" onClick={() => setLocal(true)}>Yes</Button><Button size="sm" variant="outline" onClick={() => setLocal(false)}>No</Button></div>
    </div>
  );
  if (d === 'residency' && h.local === false) return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-xs text-muted-foreground">You said you don’t live in {PRODUCTION.state}. Confirm it so the production’s records are right.</p>
      <Button size="sm" className="w-full" onClick={finish}><PenLine aria-hidden />Confirm and sign</Button>
    </div>
  );
  const body: Partial<Record<DocId, [string, string][]>> = {
    deal: [['Job', `${h.role} · ${h.dept}`], ['Production', PRODUCTION.name], ['Rate and start date', 'Set by the production']],
    contact: [['Address', 'Typed in by them'], ['Phone', 'Typed in by them'], ['Emergency contact', 'Typed in by them']],
    residency: [['Statement', `I live in ${PRODUCTION.state}, signed and dated`], ['Proof', `A photo of a ${PRODUCTION.state} driver’s license or ID`]],
    union: [['Union', 'For example IATSE Local 720'], ['Member number', 'Typed in by them']],
  };
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-xs text-muted-foreground">{doc.what}</p>
      <Sample rows={body[d] || []} />
      <Button size="sm" className="w-full" onClick={finish}>{d === 'residency' ? <><Upload aria-hidden />Upload and sign (preview)</> : d === 'contact' || d === 'union' ? <><Check aria-hidden />Save (preview)</> : <><PenLine aria-hidden />Sign (preview)</>}</Button>
    </div>
  );
}

export default function HirePage() {
  const { id } = useParams<{ id: string }>();
  const { S, update, toast } = useStore();
  const h = S.hires.find(x => x.id === id);
  const [step, setStep] = useState<DocId | null>(null);
  if (!h) return (
    <div className="flex flex-col gap-3"><Link href="/hiring" className="text-sm text-muted-foreground no-underline">← Crew hiring</Link><p className="text-foreground">That start packet isn’t here. Demo changes reset when the page reloads.</p></div>
  );
  const docs = docsOf(h), missing = missingOf(h);
  const current = step && !h.done.includes(step) ? step : missing[0] ?? null;
  const finish = (d: DocId) => {
    update(s => { const x = s.hires.find(y => y.id === h.id)!; if (!x.done.includes(d)) x.done.push(d); });
    setStep(null);
  };
  const setLocal = (v: boolean) => update(s => { s.hires.find(y => y.id === h.id)!.local = v; });

  return (
    <div className="space-y-5">
      <Link href="/hiring" className="text-sm text-muted-foreground no-underline hover:text-foreground">← Crew hiring</Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar name={h.name} />
          <div>
            <h1 className="!m-0">{h.name}</h1>
            <p className="m-0 text-sm text-muted-foreground">{h.role} · {h.dept} · {h.type === 'employee' ? 'Employee' : 'Contractor'}{h.union ? ' · union' : ''} · sent {h.sent}</p>
          </div>
        </div>
        <div className="flex items-center gap-2"><ResidencyBadge h={h} /><StatusBadge h={h} /></div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Paperwork</CardTitle>
            <CardDescription>{missing.length ? `${docs.length - missing.length} of ${docs.length} forms in. Remind them about the rest.` : 'Everything is in.'}</CardDescription>
          </CardHeader>
          <CardContent className="pb-4">
            <ul className="m-0 list-none p-0">
              {docs.map(d => {
                const doc = DOCS[d], ok = h.done.includes(d);
                return (
                  <li key={d} className="flex items-start gap-3 border-t border-border py-3">
                    {ok ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-good" aria-label="Done" /> : <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-label="Missing" />}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm text-foreground">
                        {doc.label}
                        {doc.handler === 'partner' && <Badge variant="info"><Lock className="size-3" aria-hidden />Payroll partner</Badge>}
                        {doc.forCredit && <Badge variant="good">Tax credit</Badge>}
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground">{doc.what}</div>
                    </div>
                    {ok ? <span className="shrink-0 text-xs text-good">Done</span>
                      : <Button size="sm" variant="outline" className="shrink-0" onClick={() => toast(`Reminder about ${doc.label} ready for ${h.name} (preview: not sent)`)}><Bell aria-hidden />Remind</Button>}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        <div>
          <div className="mb-2 text-xs text-muted-foreground">What {h.name.split(' ')[0]} sees on their phone</div>
          <div className="mx-auto w-full max-w-[320px] rounded-[2rem] border border-foreground bg-foreground p-3 shadow-2xl">
            <div className="rounded-[1.5rem] bg-card p-4">
              <div className="mb-3 flex items-center justify-between"><span className="text-xs font-semibold text-foreground">fade2stage</span><span className="text-xs text-muted-foreground">{PRODUCTION.name}</span></div>
              <div className="mb-4 flex gap-1" aria-hidden>
                {docs.map(d => <span key={d} className={cn('h-1 flex-1 rounded-full', h.done.includes(d) ? 'bg-good-fill' : d === current ? 'bg-foreground' : 'bg-muted')} />)}
              </div>
              {current ? (
                <>
                  <div className="mb-1 text-xs text-muted-foreground">Step {docs.indexOf(current) + 1} of {docs.length}</div>
                  <div className="mb-3 text-sm font-semibold text-foreground">{DOCS[current].label}</div>
                  <StepBody h={h} d={current} finish={() => finish(current)} setLocal={setLocal} />
                </>
              ) : (
                <div className="py-6 text-center">
                  <CircleCheck className="mx-auto mb-2 size-8 text-good" aria-hidden />
                  <div className="text-sm font-semibold text-foreground">You’re all set</div>
                  <p className="m-0 mt-1 text-xs text-muted-foreground">Your paperwork is in. See you on set.</p>
                </div>
              )}
              {missing.length > 1 && current && (
                <div className="mt-4 border-t border-border pt-3">
                  <div className="mb-1.5 text-xs text-muted-foreground">Or jump to</div>
                  <div className="flex flex-wrap gap-1.5">
                    {missing.filter(d => d !== current).map(d => <button key={d} onClick={() => setStep(d)} className="cursor-pointer rounded border border-border bg-transparent px-2 py-0.5 text-xs text-foreground hover:border-foreground">{DOCS[d].label.split(' · ')[0]}</button>)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
