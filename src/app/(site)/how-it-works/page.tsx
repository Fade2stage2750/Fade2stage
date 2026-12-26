import type { Metadata } from 'next';
import { PageHead, TryIt } from '@/components/SiteParts';

export const metadata: Metadata = { title: 'How it works · Fade2stage', description: 'How Fade2stage follows a production’s spending from prep through wrap.' };

type Step = { title: string; text: string; soon?: string };
const PHASES: { name: string; chip: string; intro: string; steps: Step[] }[] = [
  { name: 'Prep', chip: 'vio', intro: 'Set up the show and share out the money.', steps: [
    { title: 'Upload your budget', text: 'Bring in a budget from Movie Magic as a CSV, Excel or XML file. Its lines are sorted into department budgets for you.' },
    { title: 'Bring on your crew', text: 'See which forms each new hire needs, what they still owe you, and who counts as local crew.', soon: 'Payroll and signed forms will come through a payroll partner.' },
    { title: 'Give departments cards', text: 'Each card belongs to one person and one department, with its own limit. Freeze it any time.', soon: 'Real cards. Today you can try this with sample ones.' },
  ] },
  { name: 'Production', chip: '', intro: 'Know where you stand while you’re still shooting.', steps: [
    { title: 'See whether each purchase counts', text: 'Green qualifies for the tax credit, yellow needs review, and red does not qualify. Open any purchase to see the rule behind the answer.' },
    { title: 'Add the receipt', text: 'Attach a receipt to its purchase, and see which ones are still missing.', soon: 'Reading receipts automatically is planned.' },
    { title: 'Settle the unclear ones', text: 'Send a purchase for review while the seller is still easy to reach.' },
  ] },
  { name: 'Wrap', chip: 'warn', intro: 'Close out with your records already in order.', steps: [
    { title: 'Check your totals', text: 'See what you spent, what’s likely to count, and what still needs an answer.' },
    { title: 'Send your records', text: 'Export a cost report and an audit packet for your CPA or the state film office.', soon: 'Exports are planned.' },
  ] },
];

export default function Page() {
  return (
    <>
      <PageHead title="From the first budget to the final report">Fade2stage follows the money through the whole production, so the tax credit isn’t a surprise at the end.</PageHead>
      {PHASES.map((p) => (
        <section key={p.name} className="how" aria-labelledby={`how-${p.name}`}>
          <div className="how-side"><span className={`chip ${p.chip}`}>{p.name}</span><h2 id={`how-${p.name}`}>{p.intro}</h2></div>
          <div className="panel">{p.steps.map((s) => <div key={s.title} className="how-step"><h3>{s.title}</h3><p>{s.text}</p>{s.soon && <p className="how-soon"><b>Coming soon:</b> {s.soon}</p>}</div>)}</div>
        </section>
      ))}
      <TryIt title="Walk through it yourself" />
    </>
  );
}
