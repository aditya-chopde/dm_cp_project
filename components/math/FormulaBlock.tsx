'use client';

import * as React from 'react';
import { Katex } from './Katex';
import { cn } from '@/lib/utils';

export interface FormulaBlockProps {
  label?: string;
  latex: string;
  caption?: string;
  className?: string;
}

export function FormulaBlock({
  label,
  latex,
  caption,
  className,
}: FormulaBlockProps) {
  return (
    <figure
      className={cn(
        'rounded-md border border-border bg-surface-elevated/60 px-4 py-3',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 overflow-x-auto py-0.5">
          <Katex math={latex} display />
        </div>
        {label ? (
          <span className="shrink-0 pt-2 font-mono text-xs text-text-subtle">
            ({label})
          </span>
        ) : null}
      </div>
      {caption ? (
        <figcaption className="mt-1.5 border-t border-border/70 pt-1.5 font-serif text-sm text-text-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
