'use client';
// Import a budget: drop a Movie Magic Budgeting export (.csv, .xlsx or .xml) and see its lines grouped into department buckets.
// Everything happens in this browser tab; the file is not uploaded anywhere.
import { useRef, useState, type DragEvent } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp, Download, FileSpreadsheet, RotateCcw, Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/shadcn/card';
import { Badge } from '@/components/shadcn/badge';
import { Button } from '@/components/shadcn/button';
import { Progress } from '@/components/shadcn/progress';
import { ACCEPT, MAX_BYTES, detectColumns, groupRows, parseCsv, rowsFromTable, rowsFromXml, type Department, type Grouped, type Row } from '@/lib/budgetImport';
import { usd } from '@/lib/format';
import { cn } from '@/lib/utils';

const SAMPLE = '/samples/movie-magic-sample-budget.csv';
const SHOWN = 5;

async function readRows(file: File): Promise<Row[]> {
  const ext = file.name.toLowerCase().split('.').pop();
  if (ext === 'csv') return parseCsv(await file.text());
  if (ext === 'xml') return rowsFromXml(new DOMParser().parseFromString(await file.text(), 'application/xml'));
  if (ext === 'xlsx') {
    const { readSheet } = await import('read-excel-file/browser');
    return rowsFromTable(await readSheet(file, { worker: false }));
  }
  throw new Error('Choose a .csv, .xlsx or .xml file.');
}

function DepartmentCard({ d, grand }: { d: Department; grand: number }) {
  const [open, setOpen] = useState(false);
  const items = open ? d.items : d.items.slice(0, SHOWN);
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Badge variant="outline" className="mb-2 font-mono font-normal">{d.code}</Badge>
            <CardTitle>{d.name}</CardTitle>
          </div>
          <div className="text-right">
            <div className="text-xl font-mono font-medium tracking-tight">{usd(d.total)}</div>
            <div className="text-xs text-muted-foreground tabular-nums">{grand ? Math.round(d.total / grand * 100) : 0}% of budget</div>
          </div>
        </div>
        <Progress className="mt-4" value={grand ? d.total / grand * 100 : 0} label={`${d.name} share of the budget`} barClassName="bg-foreground" />
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        <ul className="m-0 list-none p-0 text-sm">
          {items.map((it, i) => (
            <li key={i} className="flex items-baseline gap-4 border-t border-border py-2">
              <span className="w-11 shrink-0 font-mono text-xs text-muted-foreground">{it.account}</span>
              <span className="min-w-0 flex-1 break-words text-foreground">{it.description}</span>
              <span className="shrink-0 font-mono text-xs text-foreground">{usd(it.total)}</span>
            </li>
          ))}
        </ul>
        {d.items.length > SHOWN && (
          <button className="mt-1 inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-xs text-muted-foreground hover:text-foreground" onClick={() => setOpen(!open)} aria-expanded={open}>
            {open ? <><ChevronUp className="size-3.5" aria-hidden />Show fewer</> : <><ChevronDown className="size-3.5" aria-hidden />Show all {d.items.length} line items</>}
          </button>
        )}
      </CardContent>
    </Card>
  );
}

export default function ImportBudgetPage() {
  const [result, setResult] = useState<(Grouped & { file: string }) | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const load = async (file?: File | null) => {
    if (!file) return;
    setError(''); setBusy(true);
    try {
      if (file.size > MAX_BYTES) throw new Error('That file is over 10 MB.');
      const rows = await readRows(file);
      if (!rows.length) throw new Error('No rows were found in that file.');
      const cols = detectColumns(Object.keys(rows[0]));
      if (!cols.total || !(cols.accountCode || cols.categoryCode))
        throw new Error('This file needs an account or category code column and a total column, for example Account_Code and Total.');
      const g = groupRows(rows, cols);
      if (!g.departments.length) throw new Error('No budget lines with a code and a total were found.');
      setResult({ ...g, file: file.name });
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : 'That file couldn’t be read.');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };
  const trySample = async () => {
    setBusy(true);
    try {
      const res = await fetch(SAMPLE);
      if (!res.ok) throw new Error();
      await load(new File([await res.blob()], 'movie-magic-sample-budget.csv', { type: 'text/csv' }));
    } catch { setError('The sample file couldn’t be loaded.'); setBusy(false); }
  };
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); load(e.dataTransfer.files[0]); };

  return (
    <div className="space-y-6">
      <Link href="/buckets" className="text-sm text-muted-foreground no-underline hover:text-foreground">← Department budgets</Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="!mb-1">Upload your budget</h1>
          <p className="m-0 max-w-2xl text-sm text-muted-foreground">Drop in your production budget, for example one exported from Movie Magic Budgeting. Fade2stage groups every line into department buckets so you can check them. The file stays in your browser.</p>
        </div>
        <Button variant="outline" asChild><a href={SAMPLE} download><Download aria-hidden />Download sample file</a></Button>
      </div>

      {!result && (
        <label
          onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}
          className={cn('flex cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors',
            over ? 'border-teal bg-good-fill' : 'border-foreground bg-card hover:border-teal')}>
          <span className="flex size-12 items-center justify-center rounded-full bg-muted"><Upload className="size-5 text-foreground" aria-hidden /></span>
          <span className="text-base font-medium text-foreground">{busy ? 'Reading your file…' : 'Drag your budget file here, or click to choose one'}</span>
          <span className="text-sm text-muted-foreground">For example, a Movie Magic export · .csv, .xlsx or .xml · up to 10 MB</span>
          <input ref={input} type="file" accept={ACCEPT} className="sr" onChange={e => load(e.target.files?.[0])} />
        </label>
      )}
      {!result && (
        <p className="m-0 text-sm text-muted-foreground">No file handy? <button className="cursor-pointer border-0 bg-transparent p-0 text-foreground underline underline-offset-2" onClick={trySample}>Try the sample budget</button>, a Desert Bloom budget with standard 4-digit codes.</p>
      )}
      {error && <div role="alert" className="rounded-lg border border-transparent bg-bad-fill px-4 py-4 text-sm text-bad">{error}</div>}

      {result && (
        <>
          <Card className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="flex size-10 items-center justify-center rounded-lg bg-good-fill"><FileSpreadsheet className="size-5 text-good" aria-hidden /></span>
                <div>
                  <div className="text-sm font-medium text-foreground">{result.file}</div>
                  <div className="text-xs text-muted-foreground">{result.departments.length} departments · {result.lines} line items{result.skipped ? ` · ${result.skipped} rows skipped (no code or total)` : ''}</div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right"><div className="text-xs text-muted-foreground">Total budget</div><div className="font-mono text-[28px] leading-tight font-medium tracking-[-0.04em]">{usd(result.total)}</div></div>
                <Button variant="outline" onClick={() => { setResult(null); setError(''); }}><RotateCcw aria-hidden />Import another file</Button>
              </div>
            </div>
          </Card>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {result.departments.map(d => <DepartmentCard key={d.code} d={d} grand={result.total} />)}
          </div>
          <p className="m-0 text-xs text-muted-foreground">This is a preview. The imported buckets aren’t saved to the production yet.</p>
        </>
      )}
    </div>
  );
}
