'use client';
// The account button in the top bar, with Log out.
import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { logoutAction } from '@/app/(auth)/actions';

export type ShellUser = { name: string; email: string; demo: boolean };

export const LogoutButton = ({ className, demo }: { className: string; demo: boolean }) => (
  <form action={logoutAction}><button className={className}>{demo ? 'Leave demo' : 'Log out'}</button></form>
);

export default function AccountMenu({ user }: { user: ShellUser }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="acct" ref={box}>
      <button className="who" ref={btn} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span><span className="nm">{user.name}</span><small>Production workspace</small></span>
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
      </button>
      {open && <div className="acct-menu"><b>{user.name}</b><small>{user.email}</small><LogoutButton className="btn" demo={user.demo} /></div>}
    </div>
  );
}
