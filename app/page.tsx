'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Dices } from 'lucide-react';
import { UNIT_3_MODULES } from '@/lib/modules';
import { useSessionStore } from '@/lib/store/sessionStore';
import { useReducedMotionSafe } from '@/components/animations/MotionPrimitives';
import { Button } from '@/components/ui/Button';
import { Katex } from '@/components/math/Katex';
import { HeroTheoremPreview } from '@/components/landing/HeroTheoremPreview';
import { CoreLoopStrip } from '@/components/landing/CoreLoopStrip';
import { ModuleExplorerGrid } from '@/components/landing/ModuleExplorerGrid';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function HomePage() {
  const problemsSolved = useSessionStore((s) => s.problemsSolved);
  const conceptsExplored = useSessionStore((s) => s.conceptsExplored);
  const experimentsRun = useSessionStore((s) => s.experimentsRun);
  const currentStreak = useSessionStore((s) => s.currentStreak);
  const persistOptIn = useSessionStore((s) => s.persistOptIn);
  const setPersistOptIn = useSessionStore((s) => s.setPersistOptIn);
  const hydrateIfOptedIn = useSessionStore((s) => s.hydrateIfOptedIn);
  const reduceMotion = useReducedMotionSafe();

  React.useEffect(() => {
    hydrateIfOptedIn();
  }, [hydrateIfOptedIn]);

  return (
    <div className="space-y-8">
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.35, ease: EASE }}
        className="rounded-lg border border-border bg-surface p-6 sm:p-8"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-wider text-math">
              Discrete Mathematics — Unit 3 Laboratory
            </p>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-text sm:text-4xl">
              DiscreteLab — Interactive Visualizer for Advanced Combinatorial Techniques
            </h1>
            <p className="prose-lab text-text-muted">
              Explore advanced combinatorics through interactive simulations,
              mathematical proofs, visual experiments, and step-by-step problem
              solving.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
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
              <Link href="/learn">
                <Button variant="outline" size="lg">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Guided Learn</span>
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/80 pt-3 text-xs text-text-subtle">
              <span>
                Exact <span className="font-mono text-text">BigInt</span> counts:{' '}
                <Katex math="n!, \binom{n}{k}, D(n), \varphi(n)" />
              </span>
              <span>11 interactive proofs & traces</span>
              <span>Web Worker exhaustive checks</span>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <HeroTheoremPreview />
          </div>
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
            {[
              { label: 'Problems solved', value: problemsSolved, accent: false },
              {
                label: 'Concepts explored',
                value: `${conceptsExplored.length} / ${UNIT_3_MODULES.length}`,
                accent: false,
              },
              { label: 'Experiments run', value: experimentsRun, accent: false },
              { label: 'Current streak', value: currentStreak, accent: true },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-md border border-border bg-bg px-4 py-3 transition-colors hover:border-border-strong"
              >
                <p className="font-mono text-xs text-text-subtle">{stat.label}</p>
                <p
                  className={
                    stat.accent
                      ? 'mt-1 font-mono text-xl font-medium text-verdict-guaranteed'
                      : 'mt-1 font-mono text-xl font-medium text-text'
                  }
                >
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      <CoreLoopStrip />

      <ModuleExplorerGrid />
    </div>
  );
}
