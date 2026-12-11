// "Test a purchase": the form's state and the ready-made scenarios.
import { ACC, type Purchase } from './rules';

export type TesterSource = { id: string; kind: string; rows: [label: string, value: string, status: 'ok' | 'miss' | 'info', note?: string][]; notes: string[] };
export type TesterForm = {
  m: string; amt: string; acct: string; nv: 'yes' | 'no' | 'unknown'; place: string;
  agency: boolean; resident: '' | 'yes' | 'no'; miles: boolean; pt: 'no' | 'yes'; dealer: boolean;
  preset: string; src?: TesterSource;
};

export const ttFresh = (): TesterForm => ({ m: 'Desert Light Rentals', amt: '2340', acct: '2800-18', nv: 'yes', place: 'Las Vegas, NV', agency: false, resident: '', miles: false, pt: 'no', dealer: false, preset: 'nvlight' });

const blank: Omit<TesterForm, 'preset'> = { m: '', amt: '', acct: '2800-18', nv: 'unknown', place: '', agency: false, resident: '', miles: false, pt: 'no', dealer: false };

export const TTP: [id: string, label: string, form: Partial<TesterForm>][] = [
  ['nvlight', 'Lighting rental, Nevada vendor', { m: 'Desert Light Rentals', amt: '2340', acct: '2800-18', nv: 'yes', place: 'Las Vegas, NV', pt: 'no' }],
  ['flightdirect', 'Flight booked direct', { m: 'Airline booking', amt: '418', acct: '3900-02', nv: 'no', place: 'online', agency: false }],
  ['flightagency', 'Flight via Nevada travel agency', { m: 'Silver State Travel', amt: '418', acct: '3900-02', nv: 'yes', place: 'Las Vegas, NV', agency: true }],
  ['kitca', 'Kit rental to California crew', { m: 'Camera kit · crew member', amt: '350', acct: '2700-82', nv: 'unknown', place: 'Los Angeles, CA', resident: 'no' }],
  ['kitnv', 'Kit rental to Nevada crew', { m: 'Camera kit · crew member', amt: '350', acct: '2700-82', nv: 'unknown', place: 'Henderson, NV', resident: 'yes' }],
  ['passthru', 'Camera from Burbank via Nevada rental house', { m: 'Vegas Film Gear', amt: '4850', acct: '2700-18', nv: 'yes', place: 'Las Vegas, NV', pt: 'yes', dealer: true }],
  ['nostaff', 'Vegas address, no Nevada employees', { m: 'Strip Prop House', amt: '900', acct: '2600-78', nv: 'no', place: 'Las Vegas, NV' }],
  ['unknown', 'Vendor status unknown', { m: 'Mojave Set Supply', amt: '865.50', acct: '2500-06', nv: 'unknown', place: 'Las Vegas, NV' }],
  ['mileage', 'Mileage, Las Vegas to Los Angeles', { m: 'Personal vehicle mileage', amt: '190', acct: '3500-18', nv: 'yes', place: 'Las Vegas, NV', miles: false }],
  ['ticket', 'Parking ticket', { m: 'Parking citation', amt: '85', acct: '3500-22', nv: 'yes', place: 'Las Vegas, NV' }],
  ['insure', 'Insurance, out-of-state broker', { m: 'Production insurance policy', amt: '12000', acct: '6000-02', nv: 'no', place: 'New York, NY', agency: false }],
  ['labor', 'Director of Photography on a card', { m: 'DP day rate', amt: '1500', acct: '2700-02', nv: 'yes', place: 'Las Vegas, NV' }],
];

export const presetForm = (id: string): TesterForm => {
  const p = TTP.find(x => x[0] === id);
  return p ? { ...blank, ...p[2], preset: id } : ttFresh();
};

const titleCase = (s: string) => s.toLowerCase().replace(/(^|[\s/(])\S/g, c => c.toUpperCase());

/** Turns the form into the input the rules engine takes. */
export const ttX = (t: TesterForm): Purchase => ({
  acct: t.acct, amt: +t.amt || 0, dept: titleCase(ACC[t.acct]?.sec || ''),
  v: {
    nv: t.nv === 'yes' ? true : t.nv === 'no' ? false : null, place: t.place, agency: !!t.agency,
    resident: t.resident === 'yes' ? true : t.resident === 'no' ? false : null, nvMiles: !!t.miles, pt: t.pt, dealer: !!t.dealer,
  },
});
