'use client';
// A word with a dotted underline. Tap or click it to see what it means in plain words.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { GLOSSARY, type TermKey } from '@/lib/glossary';

export default function Term({ k, children }: { k: TermKey; children?: ReactNode }) {
  const [pos, setPos] = useState<{ x: number; y: number; up: boolean } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const id = useId();
  const [title, text] = GLOSSARY[k];
  const close = () => setPos(null);

  useEffect(() => {
    if (!pos) return;
    const away = (e: PointerEvent) => { if (!btn.current?.contains(e.target as Node) && !tip.current?.contains(e.target as Node)) close(); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); btn.current?.focus(); } };
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc);
    window.addEventListener('scroll', close, true); window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc);
      window.removeEventListener('scroll', close, true); window.removeEventListener('resize', close);
    };
  }, [pos]);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation(); // don't open the table row the word sits in
    if (pos) return close();
    const r = btn.current!.getBoundingClientRect();
    const up = r.bottom + 160 > window.innerHeight && r.top > 160;
    setPos({ x: Math.min(Math.max(r.left, 8), window.innerWidth - 288), y: up ? window.innerHeight - r.top + 8 : r.bottom + 8, up });
  };

  return (
    <>
      <button type="button" ref={btn} className="term" aria-expanded={!!pos} aria-describedby={pos ? id : undefined} onClick={toggle}>
        {children ?? title}
      </button>
      {pos && createPortal(
        <div ref={tip} id={id} role="tooltip" className="term-tip" style={{ left: pos.x, ...(pos.up ? { bottom: pos.y } : { top: pos.y }) }}>
          <b>{title}</b>{text}
        </div>, document.body)}
    </>
  );
}
