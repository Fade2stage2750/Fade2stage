// Shadcn UI progress bar (no Radix dependency needed for a read-only bar).
import { cn } from '@/lib/utils';

export function Progress({ value, className, barClassName, label }: { value: number; className?: string; barClassName?: string; label: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} className={cn('relative h-2.5 w-full overflow-hidden border border-foreground', className)}>
      <div className={cn('h-full bg-foreground transition-all', barClassName)} style={{ width: v + '%' }} />
    </div>
  );
}
