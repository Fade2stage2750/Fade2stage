// Shadcn UI card.
import * as React from 'react';
import { cn } from '@/lib/utils';

type Div = React.HTMLAttributes<HTMLDivElement>;
export const Card = ({ className, ...p }: Div) => <div className={cn('border-[1.5px] border-border bg-card text-card-foreground', className)} {...p} />;
export const CardHeader = ({ className, ...p }: Div) => <div className={cn('flex flex-col gap-1 p-5', className)} {...p} />;
export const CardTitle = ({ className, ...p }: Div) => <div className={cn('font-serif text-2xl font-medium leading-none tracking-tight', className)} {...p} />;
export const CardDescription = ({ className, ...p }: Div) => <div className={cn('text-sm text-muted-foreground', className)} {...p} />;
export const CardContent = ({ className, ...p }: Div) => <div className={cn('p-5 pt-0', className)} {...p} />;
