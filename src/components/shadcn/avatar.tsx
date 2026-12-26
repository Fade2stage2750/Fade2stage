// Shadcn UI avatar, initials only.
import { cn } from '@/lib/utils';

export const initials = (name: string) => name.split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();

export function Avatar({ name, className }: { name: string; className?: string }) {
  return <span aria-hidden className={cn('inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-info-fill font-serif text-[11px] font-semibold text-info', className)}>{initials(name)}</span>;
}
