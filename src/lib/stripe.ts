// Reads a Stripe Issuing authorization, transaction or webhook event and turns it into a purchase
// the Nevada rules can check. Stripe sends the merchant's name, city, state, country and category.
// It never says which budget line a purchase is for (that comes from the card's metadata) or whether
// the vendor is a Nevada business (that comes from review, and later from vendor verification).
import { ACC } from './rules';
import { TX } from './data';
import { usd } from './format';
import type { TesterForm, TesterSource } from './tester';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export const STS: [id: string, label: string, payload: Json][] = [
  ['vfg', 'Las Vegas rental house · webhook', { id: 'evt_1QsamplE01', object: 'event', type: 'issuing_authorization.request', data: { object: { id: 'iauth_1QsamplVFG', object: 'issuing.authorization', amount: 0, approved: false, currency: 'usd', status: 'pending',
    pending_request: { amount: 485000, currency: 'usd', merchant_amount: 485000, merchant_currency: 'usd' },
    card: { id: 'ic_1QsamplCAM', object: 'issuing.card', last4: '4821', cardholder: { id: 'ich_1QsamplAM', name: 'Alex Morgan' }, metadata: { production: 'Desert Bloom', budget_line: '2700-18' } },
    merchant_data: { category: 'photographic_photocopy_microfilm_equipment_and_supplies', category_code: '5044', city: 'Las Vegas', country: 'US', name: 'VEGAS FILM GEAR', postal_code: '89118', state: 'NV' }, metadata: {} } } }],
  ['pcg', 'Burbank supplier · transaction', { id: 'ipi_1QsamplPCG', object: 'issuing.transaction', amount: -61240, currency: 'usd', type: 'capture', card: 'ic_1QsamplGRP', authorization: 'iauth_1QsamplPCG',
    merchant_data: { category: 'hardware_stores', category_code: '5251', city: 'Burbank', country: 'US', name: 'PACIFIC COAST GRIP SUPPLY', postal_code: '91502', state: 'CA' }, metadata: { budget_line: '2900-18' } }],
  ['amzn', 'Amazon order · authorization', { id: 'iauth_1QsamplAMZ', object: 'issuing.authorization', amount: 14799, approved: true, currency: 'usd', status: 'closed',
    card: { id: 'ic_1QsamplART', object: 'issuing.card', last4: '5018', cardholder: { id: 'ich_1QsamplCB', name: 'Casey Brooks' }, metadata: { production: 'Desert Bloom', budget_line: '2500-06' } },
    merchant_data: { category: 'book_stores', category_code: '5942', city: 'Amzn.com/bill', country: 'US', name: 'AMZN Mktp US*2K4LM0', postal_code: '98109', state: 'WA' }, metadata: {} }],
  ['dlr', 'Vegas vendor, no budget line on card', { id: 'iauth_1QsamplDLR', object: 'issuing.authorization', amount: 234000, approved: true, currency: 'usd', status: 'closed',
    card: { id: 'ic_1QsamplLGT', object: 'issuing.card', last4: '7290', cardholder: { id: 'ich_1QsamplSR', name: 'Sam Rivera' }, metadata: { production: 'Desert Bloom' } },
    merchant_data: { category: 'equipment_tool_furniture_and_appliance_rental_and_leasing', category_code: '7394', city: 'Las Vegas', country: 'US', name: 'DESERT LIGHT RENTALS', postal_code: '89103', state: 'NV' }, metadata: {} }],
];

const norm = (s: unknown) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export type StripeRead = { err: string } | { err?: undefined; id: string; kind: 'authorization' | 'transaction'; rows: TesterSource['rows']; notes: string[]; form: TesterForm };

/** Reads a parsed Stripe object. Use readStripeText for pasted JSON. */
export function readStripe(input: unknown): StripeRead {
  let o = input as Json;
  if (o && o.object === 'event' && o.data && o.data.object) o = o.data.object;
  if (!o || !/^issuing\.(authorization|transaction)$/.test(o.object)) {
    return { err: 'This isn’t a Stripe Issuing purchase. Look for "object": "issuing.authorization" or "issuing.transaction", or paste the webhook event that contains one.' };
  }
  const md: Json = o.merchant_data || {}, auth = o.object === 'issuing.authorization', pr: Json = o.pending_request || {};
  const cents = Math.abs(auth ? o.amount || pr.amount || o.merchant_amount || 0 : o.amount || 0);
  const cur: string = (auth && !o.amount && pr.currency) || o.currency || 'usd';
  const meta: Json = { ...((o.card && typeof o.card === 'object' && o.card.metadata) || {}), ...(o.metadata || {}) };
  const line = String(meta.budget_line || meta.budget_code || meta.account || '').trim();
  const place = [md.city, md.state].filter(Boolean).join(', ') + (md.country && md.country !== 'US' ? ` (${md.country})` : '');
  const name: string = md.name || '';
  const amzn = /\bamzn\b|amazon/i.test(name), known = TX.find(x => norm(x.m) === norm(name));
  let nv: TesterForm['nv'], nvWhy: string;
  if (amzn) { nv = 'unknown'; nvWhy = 'Amazon marketplace: the card shows Amazon’s billing address, not the seller. Check “Sold by” and “Ships from” on the receipt.'; }
  else if (md.country && md.country !== 'US') { nv = 'no'; nvWhy = `Stripe shows the merchant in ${md.country}, so it has no Nevada location.`; }
  else if (md.state && md.state !== 'NV') { nv = 'no'; nvWhy = `Stripe shows the merchant in ${md.state}, not Nevada, so it fails the Nevada location test.`; }
  else if (known && known.v.nv === true) { nv = 'yes'; nvWhy = 'Matches a vendor already confirmed at review.'; }
  else if (known && known.v.nv === false) { nv = 'no'; nvWhy = 'Matches a vendor already found not to be a Nevada business.'; }
  else { nv = 'unknown'; nvWhy = known ? 'Known vendor, still waiting on review.' : 'Stripe can’t say this. The vendor isn’t in the register yet, so a reviewer checks the receipt.'; }
  const acc = ACC[line];
  const rows: TesterSource['rows'] = [
    ['Merchant', name || 'missing', name ? 'ok' : 'miss'],
    ['Amount', cents ? usd(cents / 100, 2) + (cur !== 'usd' ? ' ' + cur.toUpperCase() : '') : 'missing', cents ? 'ok' : 'miss'],
    ['Location', place || 'missing', place ? 'ok' : 'miss'],
    ['Category', md.category_code ? `${md.category_code} ${String(md.category || '').replace(/_/g, ' ')}` : 'missing', 'info', 'Shown for reference. A category isn’t a budget line.'],
    ['Budget line', acc ? `${line} ${acc.d}` : line ? `${line} isn’t on the Nevada schedule` : 'not on the card', acc ? 'ok' : 'miss', acc ? 'From the card’s metadata.' : 'Add budget_line to the card’s metadata in Stripe, or pick one below.'],
    ['Nevada business', nv === 'yes' ? 'Yes' : nv === 'no' ? 'No' : 'Not known', nv === 'unknown' ? 'miss' : 'ok', nvWhy],
  ];
  const notes: string[] = [];
  if (auth && o.status === 'reversed') notes.push('This authorization was reversed, so no money was spent.');
  else if (auth && o.approved === false && o.status !== 'pending') notes.push('Stripe declined this purchase, so nothing was spent.');
  if (auth && o.status === 'pending' && pr.amount) notes.push('Live approval request: Fade2stage would tag it as the card is used.');
  if (cur !== 'usd') notes.push('Not in US dollars. The credit estimate treats the amount as dollars.');
  return {
    id: o.id || '', kind: auth ? 'authorization' : 'transaction', rows, notes,
    form: { m: name, amt: cents ? (cents / 100).toFixed(2) : '', acct: acc ? line : '', nv, place: amzn ? 'Amazon marketplace, seller not shown' : place, agency: false, resident: '', miles: false, pt: 'no', dealer: false, preset: '' },
  };
}

export function readStripeText(txt: string): StripeRead {
  let o: unknown;
  try { o = JSON.parse(txt); } catch {
    return { err: 'That isn’t valid JSON. Copy the whole object from Stripe: the purchase’s JSON in the Dashboard, the API response, or the webhook event from the Stripe CLI.' };
  }
  return readStripe(o);
}
