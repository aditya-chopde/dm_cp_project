'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Dices } from 'lucide-react';
import { UNIT_3_MODULES } from '@/lib/modules';
import { useSessionStore } from '@/lib/store/sessionStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function HomePage() {
  const problemsSolved = useSessionStore((s) => s.problemsSolved);
  const conceptsExplored = useSessionStore((s) => s.conceptsExplored);
  const experimentsRun = useSessionStore((s) => s.experimentsRun);
  const currentStreak = useSessionStore((s) => s.currentStreak);
  const persistOptIn = useSessionStore((s) => s.persistOptIn);
  const setPersistOptIn = useSessionStore((s) => s.setPersistOptIn);
  const hydrateIfOptedIn = useSessionStore((s) => s.hydrateIfOptedIn);

  React.useEffect(() => {
    hydrateIfOptedIn();
  }, [hydrateIfOptedIn]);

  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-border bg-surface p-6 sm:p-8">
        <p className="font-mono text-xs uppercase tracking-wider text-math">
          Discrete Mathematics — Unit 3 Laboratory
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-text sm:text-4xl">
          DiscreteLab — Interactive Visualizer for Advanced Combinatorial Techniques
        </h1>
        <p className="prose-lab mt-3 text-text-muted">
          Explore advanced combinatorics through interactive simulations,
          mathematical proofs, visual experiments, and step-by-step problem
          solving.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/unit-3/pigeonhole">
            <Button variant="primary" size="lg">
              <span>Start Exploring</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link href="/practice">
            <Button variant="secondary" size="lg">
              <Dices className="h-4 w-4" aria-hidden="true" />
              <span>Try Random Problem</span>
            </Button>
          </Link>
        </div>

        <div className="mt-6 space-y-3 border-t border-border pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs uppercase tracking-wider text-text-subtle">
              Session Laboratory Stats
            </p>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-text-muted">
              <input
                type="checkbox"
                checked={persistOptIn}
                onChange={(e) => setPersistOptIn(e.target.checked)}
                className="h-3.5 w-3.5 rounded-sm border border-border accent-accent"
              />
              <span>Remember stats in this browser (opt-in)</span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-md border border-border bg-bg px-4 py-3">
              <p className="font-mono text-xs text-text-subtle">Problems solved</p>
              <p className="mt-1 font-mono text-xl font-medium text-text">
                {problemsSolved}
              </p>
            </div>
            <div className="rounded-md border border-border bg-bg px-4 py-3">
              <p className="font-mono text-xs text-text-subtle">Concepts explored</p>
              <p className="mt-1 font-mono text-xl font-medium text-text">
                {conceptsExplored.length} / {UNIT_3_MODULES.length}
              </p>
            </div>
            <div className="rounded-md border border-border bg-bg px-4 py-3">
              <p className="font-mono text-xs text-text-subtle">Experiments run</p>
              <p className="mt-1 font-mono text-xl font-medium text-text">
                {experimentsRun}
              </p>
            </div>
            <div className="rounded-md border border-border bg-bg px-4 py-3">
              <p className="font-mono text-xs text-text-subtle">Current streak</p>
              <p className="mt-1 font-mono text-xl font-medium text-verdict-guaranteed">
                {currentStreak}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="modules-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="modules-heading"
              className="font-serif text-2xl font-medium text-text"
            >
              Unit 3 Combinatorial Modules
            </h2>
            <p className="text-sm text-text-muted">
              Eleven interactive laboratories covering pigeonhole bounds, counting
              principles, number theory, and extremal graph theory.
            </p>
          </div>
          <Link
            href="/learn"
            className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Guided learn mode</span>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {UNIT_3_MODULES.map((mod) => (
            <Card
              key={mod.slug}
              className="flex flex-col justify-between transition-colors hover:border-border-strong"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-math">
                    {mod.theoremLabel}
                  </span>
                  <Badge>{mod.difficulty}</Badge>
                </div>
                <CardTitle className="mt-1 text-lg">{mod.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-3">
                <div className="space-y-3">
                  <p className="font-serif text-sm leading-relaxed text-text-muted">
                    {mod.description}
                  </p>
                  <ul className="flex flex-wrap gap-1.5">
                    {mod.concepts.map((c) => (
                      <li
                        key={c}
                        className="rounded-sm border border-border bg-bg px-2 py-0.5 text-[11px] text-text-subtle"
                      >
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>

                <Link href={mod.href} className="inline-block">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-between"
                  >
                    <span>Explore {mod.number}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
