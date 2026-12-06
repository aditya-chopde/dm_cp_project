'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle2, Dices, HelpCircle, ListOrdered, XCircle } from 'lucide-react';
import { UNIT_3_MODULES, getModuleBySlug, type ModuleSlug } from '@/lib/modules';
import {
  checkProblemAnswer,
  generateProblemForModule,
  type GeneratedProblem,
  type ProblemDifficulty,
} from '@/lib/problems/problemGenerator';
import { useSessionStore } from '@/lib/store/sessionStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Katex } from '@/components/math/Katex';
import { HintLadder } from '@/components/solver/HintLadder';

function initialDeterministicProblem(): GeneratedProblem {
  let s = 2026;
  const rng = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  return generateProblemForModule('generalized-pigeonhole', 'Medium', rng);
}

export default function PracticePage() {
  const [topic, setTopic] = React.useState<ModuleSlug | 'all'>('all');
  const [difficulty, setDifficulty] = React.useState<ProblemDifficulty>('Medium');
  const [problem, setProblem] = React.useState<GeneratedProblem>(() =>
    initialDeterministicProblem()
  );
  const [tryMode, setTryMode] = React.useState(true);
  const [answer, setAnswer] = React.useState('');
  const [status, setStatus] = React.useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [wrongAttempts, setWrongAttempts] = React.useState(0);
  const [revealedHints, setRevealedHints] = React.useState(0);
  const [showSolution, setShowSolution] = React.useState(false);

  const recordProblemAttempt = useSessionStore((s) => s.recordProblemAttempt);
  const recordHintUsed = useSessionStore((s) => s.recordHintUsed);

  const generateNext = (nextTopic: ModuleSlug | 'all', nextDiff: ProblemDifficulty) => {
    const chosenSlug =
      nextTopic === 'all'
        ? UNIT_3_MODULES[Math.floor(Math.random() * UNIT_3_MODULES.length)]!.slug
        : nextTopic;
    setProblem(generateProblemForModule(chosenSlug, nextDiff));
    setAnswer('');
    setStatus('idle');
    setWrongAttempts(0);
    setRevealedHints(0);
    setShowSolution(false);
    setTryMode(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    if (checkProblemAnswer(problem, answer)) {
      setStatus('correct');
      setShowSolution(true);
      recordProblemAttempt(true);
    } else {
      const nextWrong = wrongAttempts + 1;
      setStatus('incorrect');
      setWrongAttempts(nextWrong);
      setRevealedHints((prev) => Math.max(prev, Math.min(3, nextWrong)));
      recordProblemAttempt(false);
    }
  };

  const activeMod = getModuleBySlug(problem.moduleSlug);

  return (
    <div className="space-y-6">
      <header className="space-y-2 border-b border-border pb-4">
        <p className="font-mono text-xs uppercase tracking-wider text-math">
          Parametric Problem Generator
        </p>
        <h1 className="font-serif text-3xl font-medium text-text">
          Practice Laboratory
        </h1>
        <p className="prose-lab text-text-muted">
          Choose a topic and difficulty tier. Every problem is constructed and validated by the math engine before display.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Generator Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="flex flex-wrap gap-1.5">
            <Button
              size="sm"
              variant={topic === 'all' ? 'primary' : 'outline'}
              onClick={() => {
                setTopic('all');
                generateNext('all', difficulty);
              }}
            >
              All topics
            </Button>
            {UNIT_3_MODULES.map((m) => (
              <Button
                key={m.slug}
                size="sm"
                variant={topic === m.slug ? 'primary' : 'outline'}
                onClick={() => {
                  setTopic(m.slug);
                  generateNext(m.slug, difficulty);
                }}
              >
                {m.number} {m.shortName}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-text-muted mr-1">Difficulty:</span>
              {(['Easy', 'Medium', 'Hard'] as const).map((d) => (
                <Button
                  key={d}
                  size="sm"
                  variant={difficulty === d ? 'primary' : 'outline'}
                  onClick={() => {
                    setDifficulty(d);
                    generateNext(topic, d);
                  }}
                >
                  {d}
                </Button>
              ))}
            </div>

            <Button variant="primary" size="md" onClick={() => generateNext(topic, difficulty)}>
              <Dices className="h-4 w-4" aria-hidden="true" />
              <span>Generate Random Problem</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-math">
              {activeMod.number} {activeMod.name}
            </span>
            <Badge>{problem.difficulty}</Badge>
          </div>
          <Link href={activeMod.href} className="text-xs text-accent hover:underline">
            Open {activeMod.shortName} lab
          </Link>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <p className="prose-lab text-text">{problem.prompt}</p>
          {problem.latexPrompt ? (
            <div className="rounded-md border border-border bg-bg px-3 py-2">
              <Katex math={problem.latexPrompt} display />
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={tryMode ? 'secondary' : 'outline'}
              onClick={() => setTryMode(true)}
            >
              Try Myself
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (revealedHints < 5) {
                  recordHintUsed();
                  setRevealedHints((h) => Math.min(5, h + 1));
                }
              }}
              disabled={revealedHints >= 5}
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show Hint ({revealedHints}/5)</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowSolution((prev) => !prev)}
            >
              <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showSolution ? 'Hide Solution' : 'Step-by-Step Solution'}</span>
            </Button>
          </div>

          {tryMode ? (
            <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
              <label htmlFor="practice-answer" className="sr-only">
                Your answer
              </label>
              <Input
                id="practice-answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Enter your answer"
                className="max-w-xs"
              />
              <Button type="submit" variant="primary">Check answer</Button>
            </form>
          ) : null}

          {status === 'correct' ? (
            <div role="status" className="flex items-start gap-2 rounded-md border border-verdict-guaranteed/45 bg-verdict-guaranteed-soft p-3 text-sm text-verdict-guaranteed">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium">Correct ({problem.expectedAnswer}).</p>
                <p className="font-serif text-text">{problem.solutionExplanation}</p>
              </div>
            </div>
          ) : null}

          {status === 'incorrect' ? (
            <div role="status" className="flex items-start gap-2 rounded-md border border-verdict-danger/45 bg-verdict-danger-soft p-3 text-sm text-verdict-danger">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Incorrect (attempt {wrongAttempts}). {wrongAttempts < 3 ? `Hint ${wrongAttempts} revealed below.` : 'Inspect hints or view the step-by-step solution.'}
              </span>
            </div>
          ) : null}

          <HintLadder
            hints={problem.hints}
            revealedCount={revealedHints}
            onRevealNext={() => setRevealedHints((h) => Math.min(5, h + 1))}
          />

          {showSolution ? (
            <div className="rounded-md border border-border bg-bg p-4 space-y-2">
              <p className="font-mono text-xs uppercase tracking-wider text-math">
                Step-by-Step Solution (Answer: {problem.expectedAnswer})
              </p>
              <ol className="list-decimal list-inside space-y-1 font-serif text-sm text-text/95">
                {problem.solutionSteps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
              <p className="text-xs text-text-muted">{problem.solutionExplanation}</p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
