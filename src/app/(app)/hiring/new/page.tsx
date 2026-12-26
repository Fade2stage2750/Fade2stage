'use client';
// Send a start packet (preview): who's being hired and how. The packet's forms are chosen from those answers.
import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Lock, Send } from 'lucide-react';
import { PRODUCTION } from '@/lib/production';
import { useStore } from '@/components/Store';
import { Button } from '@/components/shadcn/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/shadcn/card';
import { DOCS, packetFor, type HireType } from '@/lib/hiring';
import { cn } from '@/lib/utils';

const DEPTS = ['Production', 'Camera', 'Grip & Electric', 'Art', 'Wardrobe', 'Makeup & Hair', 'Locations', 'Transportation', 'Sound'];
const input = 'h-9 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground';

function Choice<T extends string | boolean | null>({ value, set, options, name }: { value: T; set: (v: T) => void; options: [T, string, string?][]; name: string }) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-2 sm:grid-cols-2">
      {options.map(([v, label, hint]) => (
        <button key={String(v)} type="button" role="radio" aria-checked={value === v} onClick={() => set(v)}
          className={cn('cursor-pointer rounded-lg border px-3 py-2.5 text-left transition-colors', value === v ? 'border-foreground bg-info-fill' : 'border-border bg-transparent hover:border-foreground')}>
          <div className="text-sm font-medium text-foreground">{label}</div>
          {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
        </button>
      ))}
    </div>
  );
}
const Field = ({ label, children, err }: { label: string; children: ReactNode; err?: string }) => (
  <label className="block space-y-1.5"><span className="text-sm text-foreground">{label}</span>{children}{err && <span className="block text-xs text-bad">{err}</span>}</label>
);

export default function NewHirePage() {
  const { S, update, toast } = useStore();
  const router = useRouter();
  const [f, setF] = useState({ name: 'Jordan Reyes', email: 'jordan.reyes@example.com', dept: 'Camera', role: 'Camera Utility' });
  const [type, setType] = useState<HireType>('employee');
  const [union, setUnion] = useState(false);
  const [local, setLocal] = useState<boolean | null>(true);
  const [err, setErr] = useState<Record<string, string>>({});
  const docs = packetFor(type, union);

  const send = () => {
    const e: Record<string, string> = {};
    if (!f.name.trim()) e.name = 'Add their name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Add an email address like name@example.com.';
    if (!f.role.trim()) e.role = 'Add their job title.';
    setErr(e);
    if (Object.keys(e).length) return;
    const id = 'h' + (S.hires.length + 1) + '-' + Date.now().toString(36);
    update(s => { s.hires.push({ id, name: f.name.trim(), email: f.email.trim(), dept: f.dept, role: f.role.trim(), type, union, local, sent: 'Today', done: [] }); });
    toast(`Start packet ready for ${f.name.trim()} (preview: no email sent)`);
    router.push(`/hiring/${id}`);
  };

  return (
    <div className="space-y-5">
      <Link href="/hiring" className="text-sm text-muted-foreground no-underline hover:text-foreground">← Crew hiring</Link>
      <div>
        <h1 className="!mb-1">Send a start packet</h1>
        <p className="m-0 max-w-2xl text-sm text-muted-foreground">Tell Fade2stage who you’re hiring. It picks the right forms and sends them a link to fill everything in on their phone.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Card>
          <CardContent className="space-y-5 pt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" err={err.name}><input className={input} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
              <Field label="Email (the link goes here)" err={err.email}><input className={input} type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></Field>
              <Field label="Department"><select className={input} value={f.dept} onChange={e => setF({ ...f, dept: e.target.value })}>{DEPTS.map(d => <option key={d}>{d}</option>)}</select></Field>
              <Field label="Job title" err={err.role}><input className={input} value={f.role} onChange={e => setF({ ...f, role: e.target.value })} /></Field>
            </div>
            <div className="space-y-2"><div className="text-sm text-foreground">How are they being hired?</div>
              <Choice name="Hired as" value={type} set={setType} options={[['employee', 'Employee on payroll', 'Most crew. Gets a W-4, I-9 and direct deposit.'], ['contractor', 'Independent contractor', 'Paid by invoice. Gets a W-9.']]} />
            </div>
            <div className="space-y-2"><div className="text-sm text-foreground">Are they in a union?</div>
              <Choice name="Union" value={union} set={setUnion} options={[[false, 'No'], [true, 'Yes', 'For example IATSE or Teamsters']]} />
            </div>
            <div className="space-y-2"><div className="text-sm text-foreground">Do they live in {PRODUCTION.state}?</div>
              <Choice name="Local" value={local} set={setLocal} options={[[true, 'Yes', 'They’ll be asked for proof'], [false, 'No, they’re traveling in'], [null, 'Not sure', 'They’ll answer in the packet']]} />
            </div>
          </CardContent>
        </Card>
        <Card className="h-fit lg:sticky lg:top-4">
          <CardHeader className="pb-3"><CardTitle>Their packet</CardTitle><CardDescription>{docs.length} forms, chosen from your answers.</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ul className="m-0 list-none space-y-2 p-0">
              {docs.map(d => (
                <li key={d} className="flex items-start gap-2.5 text-sm">
                  {DOCS[d].handler === 'partner' ? <Lock className="mt-0.5 size-3.5 shrink-0 text-info" aria-label="Collected by the payroll partner" /> : <Check className="mt-0.5 size-3.5 shrink-0 text-good" aria-hidden />}
                  <span className="text-foreground">{DOCS[d].label}{DOCS[d].forCredit && <span className="ml-1.5 text-xs text-good">tax credit</span>}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-start gap-2 border-t border-border pt-3 text-xs text-muted-foreground"><Lock className="mt-0.5 size-3 shrink-0 text-info" aria-hidden /><span>Forms with a lock hold sensitive details. Your payroll partner will collect them, not Fade2stage.</span></div>
            <Button className="w-full" onClick={send}><Send aria-hidden />Send start packet</Button>
            <p className="m-0 text-center text-xs text-muted-foreground">Preview: no email is sent.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
