// Plain-language meanings for the words the industry uses. Shown when someone taps a dotted word.
export const GLOSSARY = {
  credit: ['Tax credit', 'Money Nevada gives back to a production for spending in the state. It is paid after filming, once the spending has been checked.'],
  qe: ['QE · qualified expense', 'A purchase that counts toward the Nevada tax credit. The production gets 15% of it back.'],
  nq: ['NQ · not qualified', 'A purchase that is allowed but doesn’t count toward the credit. The production gets nothing back for it.'],
  review: ['Needs review', 'The app couldn’t decide on its own, usually because something about the vendor is unknown. A person checks it and decides.'],
  tag: ['Nevada tag', 'The app’s answer for each purchase: QE (counts), NQ (doesn’t count) or Needs review.'],
  eligible: ['Eligible spend', 'Money spent on purchases that look like they count toward the credit. It isn’t final until it has been reviewed.'],
  bucket: ['Department bucket', 'A department’s share of the total budget, like Camera or Wardrobe. Its cards can only spend what is in the bucket.'],
  allocated: ['Allocated', 'Money set aside for a department. It hasn’t been spent yet; it is that department’s limit.'],
  'budget-line': ['Budget line', 'A code from the production’s budget saying what a cost is for, such as 2800-18 for a lighting package. Nevada’s rules are listed by these codes.'],
  schedule: ['Schedule of Qualified Expenditures', 'Nevada’s official list of production costs, saying which ones count toward the credit and when.'],
  'nv-business': ['Nevada business', 'A vendor with a physical location in Nevada, at least one full-time employee there, and registration to do business in Nevada. Only purchases from one count.'],
  cap: ['Approval cap', 'The most credit Nevada has agreed this production can get. Spending more doesn’t raise it.'],
  vendor: ['Vendor', 'A business the production buys from or rents from.'],
  receipt: ['Receipt', 'Proof of a purchase. Every purchase needs one when the production claims its credit.'],
  claim: ['Claim', 'After filming, the production sends Nevada its spending to get the credit. Nevada checks it first, so clean records matter.'],
} as const satisfies Record<string, readonly [string, string]>;

export type TermKey = keyof typeof GLOSSARY;
