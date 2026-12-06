'use client';

import * as React from 'react';
import { HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useSessionStore } from '@/lib/store/sessionStore';

export interface HintLadderProps {
  hints: readonly string[];
  revealedCount: number;
  onRevealNext: () => void;
  title?: string;
}

export function HintLadder({
  hints,
  revealedCount,
  onRevealNext,
  title = 'Progressive hint ladder',
}: HintLadderProps) {
  const recordHintUsed = useSessionStore((s) => s.recordHintUsed);
  const cappedHints = hints.slice(0, 5);
  const canRevealMore = revealedCount < cappedHints.length;

  const handleReveal = () => {
    if (!canRevealMore) return;
    recordHintUsed();
    onRevealNext();
  };

  return (
    <div className="rounded-md border border-border bg-bg/70 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-math" aria-hidden="true" />
          <span className="text-sm font-medium text-text">{title}</span>
          <span className="font-mono text-xs text-text-subtle">
            ({revealedCount}/{cappedHints.length})
          </span>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={handleReveal}
          disabled={!canRevealMore}
        >
          {canRevealMore
            ? `Show hint ${revealedCount + 1}`
            : 'All hints shown'}
        </Button>
      </div>

      {revealedCount > 0 ? (
        <ol className="space-y-2">
          {cappedHints.slice(0, revealedCount).map((hint, idx) => (
            <li
              key={idx}
              className="rounded-sm border border-border/80 bg-surface px-3 py-2 text-sm text-text/95"
            >
              <span className="mr-2 font-mono text-xs text-math">
                Hint {idx + 1}:
              </span>
              <span className="font-serif">{hint}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-xs text-text-subtle">
          Hints are hidden until requested. Each hint narrows down the next
          mathematical step.
        </p>
      )}
    </div>
  );
}
