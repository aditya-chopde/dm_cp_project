'use client';

import * as React from 'react';
import { Katex } from './Katex';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export type ProofStageKind =
  | 'Given'
  | 'Assumption'
  | 'Reasoning'
  | 'Theorem used'
  | 'Conclusion';

export interface ProofStageItem {
  kind: ProofStageKind;
  text: string;
  latex?: string;
  highlights?: string[];
}

export interface ProofStepProps {
  theoremTitle: string;
  statement: string;
  statementLatex?: string;
  stages: ProofStageItem[];
  className?: string;
}

export function ProofStep({
  theoremTitle,
  statement,
  statementLatex,
  stages,
  className,
}: ProofStepProps) {
  const [revealedCount, setRevealedCount] = React.useState<number>(stages.length);

  React.useEffect(() => {
    setRevealedCount(stages.length);
  }, [stages]);

  const isProgressive = revealedCount < stages.length;

  return (
    <article
      className={cn(
        'rounded-lg border border-border bg-surface p-5',
        className
      )}
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-math">
            {theoremTitle}
          </p>
          <p className="prose-lab mt-1 text-text">{statement}</p>
          {statementLatex ? (
            <div className="mt-2">
              <Katex math={statementLatex} display />
            </div>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setRevealedCount(isProgressive ? stages.length : 1)}
          >
            {isProgressive ? 'Show full proof' : 'Step through proof'}
          </Button>
          {isProgressive ? (
            <Button
              size="sm"
              variant="primary"
              onClick={() =>
                setRevealedCount((prev) => Math.min(stages.length, prev + 1))
              }
            >
              Reveal next ({revealedCount}/{stages.length})
            </Button>
          ) : null}
        </div>
      </header>

      <ol className="space-y-3" aria-label={`Proof of ${theoremTitle}`}>
        {stages.slice(0, revealedCount).map((stage, idx) => {
          const isLast = idx === stages.length - 1;
          return (
            <li
              key={`${stage.kind}-${idx}`}
              className="rounded-md border border-border/80 bg-bg/60 px-4 py-3 transition-opacity"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-accent">
                  {stage.kind}
                </span>
                {stage.highlights && stage.highlights.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1">
                    {stage.highlights.map((sym) => (
                      <span
                        key={sym}
                        className="rounded-sm border border-math/35 bg-math-soft px-1.5 py-0.5 font-mono text-[11px] text-math"
                      >
                        {sym}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
              <p className="prose-lab mt-1 text-[15px] text-text/95">
                {stage.text}
                {isLast ? (
                  <span
                    className="ml-2 inline-block font-serif text-base text-text"
                    aria-label="End of proof"
                    title="Q.E.D."
                  >
                    ∎
                  </span>
                ) : null}
              </p>
              {stage.latex ? (
                <div className="mt-1.5 border-t border-border/60 pt-1.5">
                  <Katex math={stage.latex} display />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </article>
  );
}
