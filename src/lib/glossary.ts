// Plain-language meanings for the words the industry uses. Shown when someone taps a dotted word.
export const GLOSSARY = {
  credit: ['Tax credit', 'Money a state gives back to a production for filming there. It comes after filming, once the spending has been checked. Some states call it a rebate or grant, and each state has its own rules.'],
  qe: ['Counts · QE', 'Short for qualified expense: a purchase that counts toward the state’s credit. In Nevada, the production gets 15% of it back.'],
  nq: ['Doesn’t count · NQ', 'Short for not qualified: a purchase that is allowed but doesn’t count toward the credit. The production gets nothing back for it.'],
  review: ['Needs review', 'The app couldn’t decide on its own, usually because something about the vendor is unknown. A person checks it and decides.'],
  tag: ['Counts for the credit?', 'The app’s answer for each purchase: Counts, Doesn’t count, or Needs review. Experts call these QE (qualified expense) and NQ (not qualified).'],
  eligible: ['Spending that may count', 'Money spent on purchases that look like they count toward the credit. It isn’t final until it has been reviewed.'],
  bucket: ['Department budget', 'A department’s share of the production’s money, like Camera or Wardrobe. Its cards can only spend what is left in it. Some teams call this a bucket.'],
  allocated: ['Shared out', 'Money given to a department’s budget. It hasn’t been spent yet; it is that department’s limit. Also called allocated.'],
  'budget-line': ['Budget code', 'Also called a budget line or account number. A code from the production’s budget saying what a cost is for, such as 2800-18 for a lighting package. State rules are listed by these codes.'],
  schedule: ['Schedule of Qualified Expenditures', 'In Nevada, the state’s official list of production costs, saying which ones count toward the credit and when.'],
  'nv-business': ['Nevada business', 'A Nevada rule. A vendor with a physical location in Nevada, at least one full-time employee there, and registration to do business in Nevada. Only purchases from one count.'],
  cap: ['Approval cap', 'The most credit the state has agreed this production can get. Spending more doesn’t raise it.'],
  vendor: ['Vendor', 'A business the production buys from or rents from.'],
  receipt: ['Receipt', 'Proof of a purchase. Every purchase needs one when the production claims its credit.'],
  claim: ['Claim', 'After filming, the production sends the state its spending to get the credit. The state checks it first, so clean records matter.'],
} as const satisfies Record<string, readonly [string, string]>;

export type TermKey = keyof typeof GLOSSARY;
