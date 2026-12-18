import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { categoryOf, detectColumns, groupRows, parseCsv, rowsFromTable, toNumber } from '../src/lib/budgetImport';

describe('reading a Movie Magic budget', () => {
  it('reads CSV with quoted commas, escaped quotes and Windows line ends', () => {
    const rows = parseCsv('Account_Code,Detail_Description,Total\r\n2810,"Dolly, track & ""dance floor""",31200.00\r\n2815,Grip Expendables,2800\r\n');
    expect(rows).toEqual([
      { Account_Code: '2810', Detail_Description: 'Dolly, track & "dance floor"', Total: '31200.00' },
      { Account_Code: '2815', Detail_Description: 'Grip Expendables', Total: '2800' },
    ]);
  });

  it('reads semicolon-separated CSV', () => {
    expect(parseCsv('Acct No;Description;Total\n2601;DP;60000')).toEqual([{ 'Acct No': '2601', Description: 'DP', Total: '60000' }]);
  });

  it('finds columns under different names', () => {
    expect(detectColumns(['Category_Code', 'Category_Name', 'Account_Code', 'Account_Name', 'Detail_Description', 'Rate', 'Total']))
      .toEqual({ categoryCode: 'Category_Code', categoryName: 'Category_Name', accountCode: 'Account_Code', accountName: 'Account_Name', description: 'Detail_Description', total: 'Total' });
    expect(detectColumns(['Acct No', 'Description', 'Amount', 'Subtotal'])).toEqual({ accountCode: 'Acct No', description: 'Description', total: 'Subtotal' });
  });

  it('reads money in different formats', () => {
    expect(toNumber('$1,250.50')).toBe(1250.5);
    expect(toNumber('(300)')).toBe(-300);
    expect(toNumber(42)).toBe(42);
    expect(toNumber('')).toBeNaN();
  });

  it('uses the category code, or the first two digits of the account code', () => {
    expect(categoryOf('2600', '2610')).toBe('2600');
    expect(categoryOf('', '2715')).toBe('2700');
    expect(categoryOf('35', '')).toBe('3500');
    expect(categoryOf('', '')).toBeNull();
  });

  it('reads Excel grids, skipping title rows above the headers', () => {
    const rows = rowsFromTable([['Desert Bloom budget', null], ['Account_Code', 'Total'], [2610, 57000], [null, null]]);
    expect(rows).toEqual([{ Account_Code: '2610', Total: '57000' }]);
  });
});

describe('grouping into department buckets', () => {
  it('groups by account code and names standard departments when the file has no names', () => {
    const g = groupRows([
      { Account_Code: '2610', Detail_Description: 'Camera package', Total: '57000' },
      { Account_Code: '2612', Detail_Description: 'Expendables', Total: '2500' },
      { Account_Code: '3510', Detail_Description: 'Catering', Total: '71400' },
      { Account_Code: '', Detail_Description: 'Account Total for 2600', Total: '59500' },
      { Account_Code: '2601', Detail_Description: 'Total', Total: '59500' },
    ]);
    expect(g.departments.map(d => [d.code, d.name, d.total, d.items.length])).toEqual([['2600', 'Camera', 59500, 2], ['3500', 'Locations', 71400, 1]]);
    expect(g.total).toBe(130900);
    expect(g.skipped).toBe(2);
  });

  it('groups the sample file into its nine departments', () => {
    const g = groupRows(parseCsv(readFileSync('public/samples/movie-magic-sample-budget.csv', 'utf8')));
    expect(g.departments.map(d => d.name)).toEqual(['Production Staff', 'Art Department', 'Property Department', 'Camera', 'Electric', 'Grip', 'Wardrobe', 'Locations', 'Transportation']);
    expect(g.lines).toBe(43);
    expect(g.skipped).toBe(0);
    expect(g.total).toBe(950400);
    expect(g.departments.find(d => d.code === '2600')!.total).toBe(133900);
    expect(g.departments[0].items[0].description).toBe('Unit Production Manager · Prep');
  });
});
