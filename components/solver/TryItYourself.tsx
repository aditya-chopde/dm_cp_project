'use client';

import * as React from 'react';
import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import type { ModuleSlug } from '@/lib/modules';
import {
  checkProblemAnswer,
  generateProblemForModule,
  type GeneratedProblem,
  type ProblemDifficulty,
} from '@/lib/problems/problemGenerator';
import { useSessionStore } from '@/lib/store/sessionStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Katex } from '@/components/math/Katex';
import { HintLadder } from './HintLadder';

export interface TryItYourselfProps {
  moduleSlug: ModuleSlug;
  initialDifficulty?: ProblemDifficulty;
}

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function TryItYourself({
  moduleSlug,
  initialDifficulty = 'Medium',
}: TryItYourselfProps) {
  const [difficulty, setDifficulty] =
    React.useState<ProblemDifficulty>(initialDifficulty);
  const [problem, setProblem] = React.useState<GeneratedProblem>(() =>
    generateProblemForModule(
      moduleSlug,
      initialDifficulty,
      createSeededRng(moduleSlug.length * 7919 + 42)
    )
  );
  const [answer, setAnswer] = React.useState('');
  const [wrongAttempts, setWrongAttempts] = React.useState(0);
  const [revealedHints, setRevealedHints] = React.useState(0);
  const [status, setStatus] = React.useState<'idle' | 'correct' | 'incorrect'>(
    'idle'
  );
  const [showSolution, setShowSolution] = React.useState(false);

  const recordProblemAttempt = useSessionStore((s) => s.recordProblemAttempt);

  const loadNewProblem = React.useCallback(
    (diff: ProblemDifficulty) => {
      setDifficulty(diff);
      setProblem(generateProblemForModule(moduleSlug, diff));
      setAnswer('');
      setWrongAttempts(0);
      setRevealedHints(0);
      setStatus('idle');
      setShowSolution(false);
    },
    [moduleSlug]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;

    const ok = checkProblemAnswer(problem, answer);
    if (ok) {
      setStatus('correct');
      setShowSolution(true);
      recordProblemAttempt(true);
    } else {
      const nextWrong = wrongAttempts + 1;
      setStatus('incorrect');
      setWrongAttempts(nextWrong);
      // Automatically reveal hints 1, 2, 3 on successive wrong attempts
      setRevealedHints((prev) => Math.max(prev, Math.min(3, nextWrong)));
      recordProblemAttempt(false);
    }
  };

  return (
    <div className="rounded-lg border border-border bg-surface p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div>
          <h3 className="font-serif text-lg font-medium text-text">
            Try it yourself
          </h3>
          <p className="text-xs text-text-muted">
            Generated with fresh parameters and checked by the math engine.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['Easy', 'Medium', 'Hard'] as const).map((d) => (
            <Button
              key={d}
              size="sm"
              variant={difficulty === d ? 'primary' : 'outline'}
              onClick={() => loadNewProblem(d)}
            >
              {d}
            </Button>
          ))}
          <Button
            size="sm"
            variant="secondary"
            onClick={() => loadNewProblem(difficulty)}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Try another example</span>
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="prose-lab text-text">{problem.prompt}</p>
        {problem.latexPrompt ? (
          <div className="rounded-md border border-border bg-bg px-3 py-2">
            <Katex math={problem.latexPrompt} display />
          </div>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
        <label htmlFor={`try-input-${problem.id}`} className="sr-only">
          Your answer
        </label>
        <Input
          id={`try-input-${problem.id}`}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Enter your answer"
          className="max-w-xs"
        />
        <Button type="submit" variant="primary" size="md">
          Check answer
        </Button>
        {wrongAttempts >= 3 && !showSolution ? (
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setShowSolution(true)}
          >
            Show solution
          </Button>
        ) : null}
      </form>

      {status === 'correct' ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-md border border-verdict-guaranteed/45 bg-verdict-guaranteed-soft px-3.5 py-2.5 text-sm text-verdict-guaranteed"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Correct ({problem.expectedAnswer}).</p>
            <p className="mt-0.5 font-serif text-text">
              {problem.solutionExplanation}
            </p>
          </div>
        </div>
      ) : null}

      {status === 'incorrect' ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-md border border-verdict-danger/45 bg-verdict-danger-soft px-3.5 py-2.5 text-sm text-verdict-danger"
        >
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">
              Not quite (attempt {wrongAttempts}).
            </p>
            <p className="mt-0.5 text-text-muted">
              {wrongAttempts < 3
                ? `Hint ${wrongAttempts} has been unlocked below.`
                : 'You can inspect the remaining hints or reveal the full solution.'}
            </p>
          </div>
        </div>
      ) : null}

      <HintLadder
        hints={problem.hints}
        revealedCount={revealedHints}
        onRevealNext={() =>
          setRevealedHints((prev) => Math.min(5, prev + 1))
        }
      />

      {showSolution ? (
        <div className="rounded-md border border-border bg-bg p-4 space-y-2">
          <p className="font-mono text-xs uppercase tracking-wider text-math">
            Worked Solution (Answer: {problem.expectedAnswer})
          </p>
          <ol className="list-decimal list-inside space-y-1 font-serif text-sm text-text/95">
            {problem.solutionSteps.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
}
