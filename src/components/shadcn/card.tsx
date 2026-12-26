// Shadcn UI card.
import * as React from 'react';
import { cn } from '@/lib/utils';

type Div = React.HTMLAttributes<HTMLDivElement>;
export const Card = ({ className, ...p }: Div) => <div className={cn('rounded-lg border border-border bg-card shadow-card text-card-foreground', className)} {...p} />;
export const CardHeader = ({ className, ...p }: Div) => <div className={cn('flex flex-col gap-1 p-6', className)} {...p} />;
export const CardTitle = ({ className, ...p }: Div) => <div className={cn('font-serif text-xl font-bold leading-tight tracking-tight', className)} {...p} />;
export const CardDescription = ({ className, ...p }: Div) => <div className={cn('text-sm text-muted-foreground', className)} {...p} />;
export const CardContent = ({ className, ...p }: Div) => <div className={cn('p-6 pt-0', className)} {...p} />;
