// Blog posts, newest first. To add one, add it to the top of this list; its page and the sitemap update on their own.
export type Block = { h: string } | { p: string } | { list: string[] };
export type Post = { slug: string; title: string; summary: string; date: string; topic: string; art: 'credit' | 'purchase' | 'wrap'; featured?: boolean; body: Block[] };

export const POSTS: Post[] = [
  {
    slug: 'why-a-las-vegas-purchase-might-not-count',
    title: 'Why a Las Vegas purchase might not count',
    topic: 'Nevada',
    art: 'purchase',
    summary: 'You bought it in Nevada, for a film shooting in Nevada. It can still earn nothing back. Here’s why.',
    date: '2026-12-25',
    body: [
      { p: 'It’s easy to assume that money spent in Nevada counts toward Nevada’s film tax credit. Often it does. But the state looks at who you paid and what you bought, and an address in Las Vegas isn’t enough by itself.' },
      { h: 'The seller has to be a Nevada business' },
      { p: 'For most purchases, the seller needs all three of these:' },
      { list: ['A physical location in Nevada', 'At least one full-time employee there, or the equivalent', 'Registration to do business in Nevada'] },
      { p: 'Miss one, and the purchase doesn’t count. That’s why a rental house with a Las Vegas address can still need a second look.' },
      { h: 'Some purchases have an extra rule' },
      { list: ['Flights count only when they’re bought through a Nevada travel agency. Booking directly with the airline doesn’t count.', 'Box and kit rentals count only when they’re paid to a Nevada resident.', 'Some costs never count, wherever you buy them. A parking ticket is one.'] },
      { h: 'What to do about it' },
      { p: 'Ask before you buy, not after you wrap. If you’re not sure about a seller, ask whether they meet the three points above and keep the answer with the receipt. Finding out in the first week gives you time to choose someone else.' },
      { p: 'This article is based on Nevada’s Schedule of Qualified Expenditures, revised 2021. Rules change, so check with Film Nevada or your CPA before you rely on it.' },
    ],
  },
  {
    slug: 'what-is-a-film-tax-credit',
    title: 'What is a film tax credit?',
    topic: 'Start here',
    art: 'credit',
    featured: true, // the large post at the top of the blog
    summary: 'A plain-language guide for anyone new to production, with a simple example.',
    date: '2026-12-25',
    body: [
      { p: 'Many states want films to shoot there because productions hire local people and spend money at local businesses. To attract them, a state may offer something back based on what the production spends. Depending on the state, it’s called a tax credit, a rebate or a grant.' },
      { h: 'A simple example' },
      { p: 'Say a state gives back 15% of the spending that counts. Your camera department rents $4,850 of gear from a local business that meets the state’s rules. That one rental could be worth $727.50 to the production.' },
      { p: 'Now say the same rental came from a company in another state. If that state’s rules require a local seller, the rental earns nothing back.' },
      { h: 'Why the details matter' },
      { p: 'The money usually comes after filming, once the spending has been checked. Every purchase needs a clear record: what it was, who sold it, and why it counts. If the record is missing, the purchase may not count, even when it should have.' },
      { h: 'Three words you’ll hear' },
      { list: ['Qualified expense: a purchase that counts toward the credit.', 'Non-qualified expense: a purchase you’re allowed to make, but that earns nothing back.', 'Cap: a limit on the credit. Spending past it doesn’t raise the amount.'] },
      { p: 'Every state writes its own rules, so always start with that state’s film office. This article is general information, not tax advice.' },
    ],
  },
  {
    slug: 'five-habits-for-an-easier-wrap',
    title: 'Five habits for an easier wrap',
    topic: 'On set',
    art: 'wrap',
    summary: 'Small things to do during prep and production, so wrap isn’t spent chasing receipts.',
    date: '2026-12-25',
    body: [
      { p: 'Wrap gets hard when weeks of small questions arrive on the same day. These five habits spread the work out.' },
      { h: '1. Read the state’s rules before you spend' },
      { p: 'Find the list of what counts and share the short version with your department heads. They make most of the buying decisions.' },
      { h: '2. Collect the receipt the same day' },
      { p: 'Receipts fade, get lost and leave with day players. Asking on the day takes a minute. Asking two months later can take a week.' },
      { h: '3. Give every purchase a budget code right away' },
      { p: 'The person who bought it knows what it was for. By wrap, everyone is guessing.' },
      { h: '4. Settle unclear purchases weekly' },
      { p: 'Keep a short list of purchases nobody is sure about, and clear it every week while the seller still remembers you.' },
      { h: '5. Track local crew paperwork as you hire' },
      { p: 'If your state gives credit for hiring residents, you’ll need proof of residency. It’s much easier to get on the first day than after someone has moved on to the next show.' },
    ],
  },
];

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);
/** Reading time at about 200 words a minute. */
export const minutes = ({ body }: Post) => Math.max(1, Math.round(body.map((b) => ('h' in b ? b.h : 'p' in b ? b.p : b.list.join(' '))).join(' ').split(/\s+/).length / 200));
export const postDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
