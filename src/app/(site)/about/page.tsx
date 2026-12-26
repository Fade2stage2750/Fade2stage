import type { Metadata } from 'next';
import { PageHead, TryIt } from '@/components/SiteParts';

export const metadata: Metadata = { title: 'About · Fade2stage', description: 'Why Fade2stage exists and where it is today.' };

export default function Page() {
  return (
    <>
      <PageHead paper="gold" title="Film money should be easier to follow">Fade2stage helps productions see what their spending could earn back, while there’s still time to do something about it.</PageHead>
      <section className="prose">
        <h2>Why we’re building it</h2>
        <p>States offer film incentives to bring productions in. But the rules are long, they’re different in every state, and the answers often arrive after the money is gone. A purchase that looked fine on set can turn out not to count at wrap.</p>
        <p>We think that answer should come with the purchase. When it does, a line producer can pick a different seller, ask for the right paperwork, or simply plan for it.</p>
        <h2>Who it’s for</h2>
        <p>Fade2stage is made for line producers and unit production managers. It’s also made for people fresh out of school or on their first show, which is why it uses everyday words and explains the industry ones.</p>
        <h2>Where we are today</h2>
        <p>Fade2stage is in early access. The whole app can be explored with a sample film called Desert Bloom, using Nevada’s rules. Real cards, payroll through a partner, and more states come next.</p>
      </section>
      <TryIt title="See it for yourself" />
    </>
  );
}
