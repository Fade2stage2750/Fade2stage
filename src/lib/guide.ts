// The "Start here" guide: the main job, one step at a time, in plain words.
import type { State } from '@/components/Store';

/** look: the step is only reading, so the guide offers Next straight away. */
export type GuideStep = { look?: boolean; href: string; views: string[]; title: string; why: string; todo: string; done: (s: State) => boolean };

export const GUIDE: GuideStep[] = [
  {
    look: true, href: '/', views: ['overview'], title: 'See the big picture',
    why: 'This is the production’s home screen: the budget, what has been spent, and how much money the state may give back.',
    todo: 'Look at the four boxes at the top, then the tax-credit outlook below them. Tap any dotted word to see what it means.',
    done: s => s.seen.includes('overview') && s.seen.length > 2, // looked at the overview, then moved on
  },
  {
    href: '/buckets/new', views: ['new-bucket', 'buckets'], title: 'Give a department its budget',
    why: 'Each department, like Camera or Wardrobe, gets its own share of the money. Its cards can’t spend more than that.',
    todo: 'The form is filled in with an example. Click “Create budget”.',
    done: s => s.buckets.some(b => b.isNew),
  },
  {
    href: '/cards/new', views: ['new-card', 'cards'], title: 'Give someone a card',
    why: 'Crew members buy what they need with a card tied to their department, so every purchase is tracked from the start.',
    todo: 'The form is filled in for you. Check the summary next to it, then click “Issue virtual card”.',
    done: s => s.issued.length > 0,
  },
  {
    href: '/transactions/dlr', views: ['tx-dlr'], title: 'Check a purchase the app wasn’t sure about',
    why: 'Most purchases are sorted automatically. This one wasn’t, because nobody has confirmed the vendor is a local business, which Nevada requires.',
    todo: 'Tick what you know about the vendor, click “Use sample receipt”, then “Send for review”.',
    done: s => s.exc.queued,
  },
  {
    href: '/tax#tester', views: ['tax'], title: 'Try the rules yourself',
    why: 'Each state has rules about what counts, and this production uses Nevada’s. Trying a few purchases is the fastest way to learn them.',
    todo: 'Under “Test a purchase”, pick a scenario such as “Flight booked direct” and read why it does or doesn’t count.',
    done: s => s.triedTester,
  },
];

export const guideProgress = (s: State) => GUIDE.filter(g => g.done(s)).length;
