'use client';

import * as React from 'react';
import type { Step } from '@/lib/types/trace';
import { Katex } from '@/components/math/Katex';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { cn } from '@/lib/utils';

export interface StepListProps<S> {
  steps: Step<S>[];
  currentIndex: number;
  onSelectStep: (index: number) => void;
}

export function StepList<S>({
  steps,
  currentIndex,
  onSelectStep,
}: StepListProps<S>) {
  return (
    <ol className="space-y-2" aria-label="Solution trace steps">
      {steps.map((step, idx) => {
        const isCurrent = idx === currentIndex;
        const isPast = idx < currentIndex;
        const isFuture = idx > currentIndex;

        return (
          <li key={step.id}>
            <button
              type="button"
              onClick={() => onSelectStep(idx)}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'w-full rounded-md border px-3.5 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                isCurrent &&
                  'border-accent bg-accent-soft/70 text-text',
                isPast &&
                  'border-border/80 bg-surface/60 text-text-muted opacity-65 hover:opacity-90',
                isFuture &&
                  'border-border/50 bg-bg/40 text-text-subtle opacity-45 hover:opacity-75'
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex h-5 min-w-5 items-center justify-center rounded-sm px-1 font-mono text-[11px]',
                      isCurrent
                        ? 'bg-accent text-accent-foreground'
                        : 'bg-surface-elevated text-text-muted'
                    )}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-sm font-medium">{step.title}</span>
                </div>
                {step.verdict ? <VerdictBadge verdict={step.verdict} /> : null}
              </div>

              {(isCurrent || isPast) && (
                <p className="mt-1.5 font-serif text-sm leading-relaxed">
                  {step.explanation}
                </p>
              )}

              {isCurrent && step.latex ? (
                <div className="mt-2 rounded-sm border border-border/70 bg-bg/70 px-2.5 py-1.5">
                  <Katex math={step.latex} display />
                </div>
              ) : null}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
