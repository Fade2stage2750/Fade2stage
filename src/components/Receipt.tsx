'use client';
// Receipt upload: one per purchase, by file picker or drag and drop. Kept in this browser window only.
import { useState, type DragEvent } from 'react';
import { useStore } from './Store';
import { sampleReceipt } from '@/lib/receipt';
import { kb } from '@/lib/format';
import type { Tx } from '@/lib/data';

export function useAttach() {
  const { update, toast } = useStore();
  return (id: string, f?: File | null) => {
    if (!f) return;
    if (!/^image\/|application\/pdf/.test(f.type)) { toast('Use a photo or a PDF'); return; }
    if (f.size > 15 * 1048576) { toast('That file is over 15 MB'); return; }
    update(s => {
      const old = s.rc[id];
      if (old?.url) URL.revokeObjectURL(old.url);
      s.rc[id] = { name: f.name, size: f.size, img: f.type.startsWith('image/'), url: URL.createObjectURL(f), at: 'just now' };
    });
    toast('Receipt attached');
  };
}

export const RcChip = ({ x }: { x: Tx }) => {
  const { S } = useStore();
  return S.rc[x.id] ? <span className="chip">Attached</span> : <span className="chip warn">Missing</span>;
};

export function RcBox({ x }: { x: Tx }) {
  const { S, update, toast } = useStore();
  const attach = useAttach();
  const [over, setOver] = useState(false);
  const r = S.rc[x.id];
  if (r) {
    const src = r.sample ? sampleReceipt(x) : r.img ? r.url : '';
    const remove = () => { update(s => { const old = s.rc[x.id]; if (old?.url) URL.revokeObjectURL(old.url); delete s.rc[x.id]; }); toast('Receipt removed'); };
    return (
      <div className="rc">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="rcimg">{src ? <img src={src} alt={`Receipt for ${x.m}`} /> : <div className="pdf">PDF</div>}</div>
        <div style={{ flex: 1 }}>
          <b style={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{r.name}</b>
          <small>{r.sample ? 'Sample receipt' : kb(r.size || 0)} · attached {r.at}</small>
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <label className="btn">Replace<input type="file" accept="image/*,application/pdf" hidden onChange={e => attach(x.id, e.target.files?.[0])} /></label>
            <button className="btn" onClick={remove}>Remove</button>
          </div>
        </div>
      </div>
    );
  }
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); attach(x.id, e.dataTransfer.files[0]); };
  return (
    <label className={'drop' + (over ? ' over' : '')} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <input type="file" accept="image/*,application/pdf" hidden onChange={e => attach(x.id, e.target.files?.[0])} />
      <svg className="ico" viewBox="0 0 24 24" style={{ width: 26, height: 26 }}><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>
      <b>Upload receipt</b><span>Drop a photo or PDF here, or click to choose</span>
    </label>
  );
}

export const RcPanel = ({ x }: { x: Tx }) => (
  <div className="panel">
    <div className="ph"><h2>Receipt</h2><RcChip x={x} /></div>
    <RcBox x={x} />
    <p style={{ fontSize: 13, color: 'var(--muted)', margin: '12px 0 0' }}>The receipt is the evidence a reviewer uses for this purchase: vendor name and address, what was bought, and the total. In this prototype it stays in your browser window only.</p>
  </div>
);
