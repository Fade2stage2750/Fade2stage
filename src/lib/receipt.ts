// Draws a sample receipt as an SVG data URL, for purchases that start with a "sample" receipt.
import { ACC } from './rules';
import { usd } from './format';
import type { Tx } from './data';

const xml = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!);

export function sampleReceipt(x: Tx): string {
  const a = ACC[x.acct];
  const L = (y: number, t: string, s = 13, w = 400, anchor: 'start' | 'middle' | 'end' = 'start') =>
    `<text x="${anchor === 'end' ? 276 : anchor === 'middle' ? 150 : 24}" y="${y}" font-size="${s}" font-weight="${w}" text-anchor="${anchor}" font-family="Courier New,monospace" fill="#222">${xml(t)}</text>`;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><rect width="300" height="400" fill="#fffdf7"/>`
    + L(46, x.m.toUpperCase(), 15, 700, 'middle') + L(68, x.v.place || '', 12, 400, 'middle')
    + `<line x1="24" y1="90" x2="276" y2="90" stroke="#999" stroke-dasharray="4 4"/>`
    + L(116, x.when) + L(140, a?.d || 'Purchase') + L(140, usd(x.amt, 2), 13, 400, 'end') + L(164, 'Production: Desert Bloom', 11)
    + `<line x1="24" y1="190" x2="276" y2="190" stroke="#999" stroke-dasharray="4 4"/>`
    + L(218, 'TOTAL', 14, 700) + L(218, usd(x.amt, 2), 14, 700, 'end') + L(250, 'VISA DEBIT •• ' + x.last, 11) + L(272, 'APPROVED', 11)
    + L(360, 'SAMPLE RECEIPT · NOT A REAL DOCUMENT', 9, 400, 'middle') + `</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
}
