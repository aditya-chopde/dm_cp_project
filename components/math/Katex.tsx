'use client';

import * as React from 'react';
import katex from 'katex';
import { cn } from '@/lib/utils';

export interface KatexProps {
  math: string;
  display?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function Katex({
  math,
  display = false,
  className,
  ariaLabel,
}: KatexProps) {
  const html = React.useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: display,
        throwOnError: false,
        strict: 'ignore',
      });
    } catch {
      return math;
    }
  }, [math, display]);

  if (display) {
    return (
      <div
        role={ariaLabel ? 'img' : undefined}
        aria-label={ariaLabel}
        className={cn('overflow-x-auto py-1 text-text', className)}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      className={cn('inline-block align-baseline text-text', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
