// Shadcn UI avatar, initials only.
import { cn } from '@/lib/utils';

export const initials = (name: string) => name.split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();

export function Avatar({ name, className }: { name: string; className?: string }) {
  return <span aria-hidden className={cn('inline-flex size-7 shrink-0 items-center justify-center border border-foreground bg-background pt-0.5 font-mono text-xs text-foreground', className)}>{initials(name)}</span>;
}
