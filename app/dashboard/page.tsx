'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Dices } from 'lucide-react';
import { UNIT_3_MODULES } from '@/lib/modules';
import { useSessionStore } from '@/lib/store/sessionStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ExperimentHistoryPanel } from '@/components/solver/ExperimentHistoryPanel';
import { ModuleExplorerGrid } from '@/components/landing/ModuleExplorerGrid';

export default function DashboardPage() {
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
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-wider text-math">
            Laboratory Workspace
          </p>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-text">
            Session Dashboard
          </h1>
          <p className="text-sm text-text-muted">
            Track session progress, review experiment runs, and jump into any Unit 3 module.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/unit-3/pigeonhole">
            <Button variant="primary" size="md">
              <span>First Module</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link href="/practice">
            <Button variant="secondary" size="md">
              <Dices className="h-4 w-4" aria-hidden="true" />
              <span>Random Problem</span>
            </Button>
          </Link>
          <Link href="/learn">
            <Button variant="outline" size="md">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Learn Mode</span>
            </Button>
          </Link>
        </div>
      </header>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">Session Laboratory Stats</CardTitle>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-text-muted">
            <input
              type="checkbox"
              checked={persistOptIn}
              onChange={(e) => setPersistOptIn(e.target.checked)}
              className="h-3.5 w-3.5 rounded-sm border border-border accent-accent"
            />
            <span>Remember stats in this browser (opt-in)</span>
          </label>
        </CardHeader>
        <CardContent className="pt-4">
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
        </CardContent>
      </Card>

      <ExperimentHistoryPanel />

      <ModuleExplorerGrid />
    </div>
  );
}
