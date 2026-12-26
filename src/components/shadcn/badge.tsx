// Shadcn UI badge, plus status tones for spending: green counts, amber needs something, red doesn't count.
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const badgeVariants = cva('inline-flex items-center gap-2 rounded-full border px-2 py-1 font-mono text-xs leading-none font-medium whitespace-nowrap', {
  variants: {
    variant: {
      default: 'border-transparent bg-primary text-primary-foreground',
      secondary: 'border-transparent bg-secondary text-secondary-foreground',
      outline: 'border-border text-foreground',
      good: 'border-transparent bg-good-fill text-good',
      warn: 'border-transparent bg-warn-fill text-warn',
      bad: 'border-transparent bg-bad-fill text-bad',
      info: 'border-transparent bg-info-fill text-info',
    },
  },
  defaultVariants: { variant: 'default' },
});

export function Badge({ className, variant, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
