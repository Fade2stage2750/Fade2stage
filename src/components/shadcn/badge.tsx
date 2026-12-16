// Shadcn UI badge, plus status tones for spending: green counts, amber needs something, red doesn't count.
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const badgeVariants = cva('inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap', {
  variants: {
    variant: {
      default: 'border-transparent bg-primary text-primary-foreground',
      secondary: 'border-transparent bg-secondary text-secondary-foreground',
      outline: 'border-border text-muted-foreground',
      good: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
      warn: 'border-amber-500/25 bg-amber-500/10 text-amber-400',
      bad: 'border-red-500/25 bg-red-500/10 text-red-400',
      info: 'border-sky-500/25 bg-sky-500/10 text-sky-400',
    },
  },
  defaultVariants: { variant: 'default' },
});

export function Badge({ className, variant, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
