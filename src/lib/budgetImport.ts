// Reads a Movie Magic Budgeting export (CSV, XLSX or XML rows) and groups its lines into department buckets.
// The file never leaves the browser. Reading the file into rows happens in the page; this module turns rows into buckets.

export type Row = Record<string, string>;
export type LineItem = { account: string; description: string; total: number };
export type Department = { code: string; name: string; total: number; items: LineItem[] };
export type Grouped = { departments: Department[]; total: number; lines: number; skipped: number };

/** Standard 4-digit film budget categories (Movie Magic's feature template), used when a file has no category names. */
export const CATEGORY_NAMES: Record<string, string> = {
  '1100': 'Story & Rights', '1200': 'Producers', '1300': 'Direction', '1400': 'Cast', '1500': 'Above-the-line Travel & Living',
  '2000': 'Production Staff', '2100': 'Production Staff', '2200': 'Art Department', '2300': 'Set Construction', '2400': 'Set Decoration',
  '2500': 'Property Department', '2600': 'Camera', '2700': 'Electric', '2800': 'Grip', '2900': 'Production Sound',
  '3000': 'Special Effects', '3100': 'Visual Effects', '3200': 'Set Operations', '3300': 'Wardrobe', '3400': 'Makeup & Hair',
  '3500': 'Locations', '3600': 'Transportation', '3700': 'Video', '3800': 'Studio Facilities', '3900': 'Extras',
  '4000': 'Production Film & Media', '4100': 'Tests', '4200': 'Second Unit', '5100': 'Editing', '5200': 'Post-Production Lab',
  '5300': 'Post-Production Sound', '5400': 'Music', '5500': 'Titles', '5600': 'Visual Effects (Post)', '5700': 'Post-Production Video',
  '5800': 'Post Facilities', '6100': 'Insurance', '6200': 'Legal', '6300': 'Publicity', '6400': 'General Expenses',
};

/** Column names we understand, written without spaces, underscores or case. The first match wins. */
const ALIASES = {
  categoryCode: ['categorycode', 'catcode', 'categoryno', 'categorynumber', 'category', 'cat'],
  categoryName: ['categoryname', 'categorydescription', 'categorytitle', 'department', 'dept', 'departmentname'],
  accountCode: ['accountcode', 'acctcode', 'acctno', 'accountno', 'accountnumber', 'account', 'acct'],
  accountName: ['accountname', 'accountdescription', 'accounttitle', 'acctdescription'],
  description: ['detaildescription', 'detail', 'description', 'lineitem', 'item', 'desc'],
  total: ['total', 'totalamount', 'amounttotal', 'budget', 'subtotal', 'linetotal'],
} as const;
export type Field = keyof typeof ALIASES;
export type Columns = Partial<Record<Field, string>>;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Works out which column holds which field, from the header names. */
export function detectColumns(headers: string[]): Columns {
  const byNorm = new Map(headers.map(h => [norm(h), h]));
  const out: Columns = {};
  const used = new Set<string>();
  for (const field of Object.keys(ALIASES) as Field[]) {
    for (const alias of ALIASES[field]) {
      const h = byNorm.get(alias);
      if (h && !used.has(h)) { out[field] = h; used.add(h); break; }
    }
  }
  return out;
}

/** "$1,250.00" → 1250, "(300)" → -300, "" → NaN. */
export function toNumber(v: unknown): number {
  if (typeof v === 'number') return v;
  const s = String(v ?? '').trim();
  if (!s) return NaN;
  const neg = /^\(.*\)$/.test(s) || s.startsWith('-');
  const n = parseFloat(s.replace(/[^0-9.]/g, ''));
  return Number.isNaN(n) ? NaN : neg ? -n : n;
}

/** The 4-digit category a line belongs to: its category code, or the first two digits of its account code + "00". */
export function categoryOf(categoryCode: string | undefined, accountCode: string | undefined): string | null {
  const cat = (categoryCode || '').replace(/\D/g, '');
  if (cat.length >= 4) return cat.slice(0, 2) + '00';
  if (cat.length === 2) return cat + '00';
  const acct = (accountCode || '').replace(/\D/g, '');
  return acct.length >= 2 ? acct.slice(0, 2) + '00' : null;
}

/** Groups rows into departments, sorted by code. Rows with no code or no total, and "Total" summary rows, are skipped. */
export function groupRows(rows: Row[], cols: Columns = detectColumns(Object.keys(rows[0] || {}))): Grouped {
  const deps = new Map<string, Department>();
  let skipped = 0;
  const get = (r: Row, f: Field) => (cols[f] ? String(r[cols[f]!] ?? '').trim() : '');
  for (const r of rows) {
    const code = categoryOf(get(r, 'categoryCode'), get(r, 'accountCode'));
    const total = toNumber(get(r, 'total'));
    const detail = get(r, 'description'), acctName = get(r, 'accountName');
    const description = acctName && detail && !detail.toLowerCase().includes(acctName.toLowerCase()) ? `${acctName} · ${detail}` : detail || acctName;
    if (!code || Number.isNaN(total) || /^(account\s+)?total\b|^grand total/i.test(description)) { skipped++; continue; }
    let d = deps.get(code);
    if (!d) {
      d = { code, name: get(r, 'categoryName') || CATEGORY_NAMES[code] || `Category ${code}`, total: 0, items: [] };
      deps.set(code, d);
    }
    d.items.push({ account: get(r, 'accountCode') || code, description: description || 'No description', total });
    d.total += total;
  }
  const departments = [...deps.values()].sort((a, b) => a.code.localeCompare(b.code));
  for (const d of departments) d.total = Math.round(d.total * 100) / 100;
  return { departments, total: Math.round(departments.reduce((a, d) => a + d.total, 0) * 100) / 100, lines: departments.reduce((a, d) => a + d.items.length, 0), skipped };
}

/** Reads CSV text (commas or semicolons, quoted fields, "" escapes, CRLF) into rows keyed by the header line. */
export function parseCsv(text: string): Row[] {
  const src = text.replace(/^﻿/, '');
  const firstLine = src.split(/\r?\n/, 1)[0] || '';
  const sep = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
  const table: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell); table.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); table.push(row); }
  return rowsFromTable(table);
}

/** Turns a grid (first non-empty row = headers) into rows. Used for CSV and Excel sheets. */
export function rowsFromTable(table: unknown[][]): Row[] {
  const cells = table.map(r => r.map(c => c instanceof Date ? c.toISOString().slice(0, 10) : String(c ?? '').trim()));
  const start = cells.findIndex(r => r.filter(Boolean).length >= 2);
  if (start < 0) return [];
  const headers = cells[start].map((h, i) => h || `Column ${i + 1}`);
  return cells.slice(start + 1).filter(r => r.some(Boolean)).map(r => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ''])));
}

/** Reads an XML export: every element whose attributes or simple child elements include a code and a total is one row. */
export function rowsFromXml(doc: Document): Row[] {
  if (doc.getElementsByTagName('parsererror').length) throw new Error('That XML file couldn’t be read.');
  const rows: Row[] = [];
  for (const el of Array.from(doc.getElementsByTagName('*'))) {
    const row: Row = {};
    for (const a of Array.from(el.attributes)) row[a.name] = a.value;
    for (const c of Array.from(el.children)) if (!c.children.length) row[c.tagName] = (c.textContent || '').trim();
    const cols = detectColumns(Object.keys(row));
    if ((cols.accountCode || cols.categoryCode) && cols.total) rows.push(row);
  }
  return rows;
}

export const ACCEPT = '.csv,.xlsx,.xml';
export const MAX_BYTES = 10 * 1048576;
