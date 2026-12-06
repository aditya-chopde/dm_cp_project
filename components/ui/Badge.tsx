import * as React from 'react';
import { cn } from '@/lib/utils';

export function Badge({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface-elevated px-2 py-0.5 font-sans text-xs font-medium text-text-muted',
        className
      )}
      {...props}
    />
  );
}
