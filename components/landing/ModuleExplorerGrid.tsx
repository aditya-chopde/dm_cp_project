'use client';

import * as React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowRightLeft,
  BookOpen,
  Boxes,
  Divide,
  Filter,
  GitMerge,
  Layers,
  Shapes,
  Share2,
  Shuffle,
  TrendingUp,
  Triangle,
} from 'lucide-react';
import {
  UNIT_3_MODULES,
  type DifficultyLevel,
  type ModuleSlug,
} from '@/lib/modules';
import { useReducedMotionSafe } from '@/components/animations/MotionPrimitives';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

const MODULE_ICONS: Record<ModuleSlug, React.ComponentType<{ className?: string }>> = {
  pigeonhole: Boxes,
  'generalized-pigeonhole': Layers,
  'inclusion-exclusion': GitMerge,
  derangements: Shuffle,
  'onto-functions': ArrowRightLeft,
  'euler-phi': Divide,
  'prime-counting': Filter,
  ramsey: Share2,
  mantel: Triangle,
  turan: Shapes,
  'erdos-szekeres': TrendingUp,
};

type FilterOption = 'All' | DifficultyLevel;
const FILTERS: readonly FilterOption[] = ['All', 'Foundational', 'Intermediate', 'Advanced'];

export function ModuleExplorerGrid() {
  const [filter, setFilter] = React.useState<FilterOption>('All');
  const reduceMotion = useReducedMotionSafe();

  const filtered = React.useMemo(
    () =>
      filter === 'All'
        ? UNIT_3_MODULES
        : UNIT_3_MODULES.filter((m) => m.difficulty === filter),
    [filter]
  );

  return (
    <section
      id="modules"
      aria-labelledby="modules-heading"
      className="scroll-mt-20 space-y-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="modules-heading" className="font-serif text-2xl font-medium text-text">
            Unit 3 Combinatorial Modules
          </h2>
          <p className="text-sm text-text-muted">
            Eleven interactive laboratories covering pigeonhole bounds, counting principles, number theory, and extremal graph theory.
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

      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter modules by difficulty">
        {FILTERS.map((opt) => {
          const active = filter === opt;
          const count =
            opt === 'All'
              ? UNIT_3_MODULES.length
              : UNIT_3_MODULES.filter((m) => m.difficulty === opt).length;
          return (
            <button
              key={opt}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(opt)}
              className={cn(
                'relative rounded-md border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                active
                  ? 'border-accent text-accent-foreground'
                  : 'border-border bg-surface text-text-muted hover:border-border-strong hover:text-text'
              )}
            >
              {active ? (
                <motion.span
                  layoutId="module-filter-pill"
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-md bg-accent"
                />
              ) : null}
              <span className="relative z-10">
                {opt} ({count})
              </span>
            </button>
          );
        })}
      </div>

      <motion.div
        layout={!reduceMotion}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((mod, idx) => {
            const Icon = MODULE_ICONS[mod.slug];
            return (
              <motion.div
                key={mod.slug}
                layout={!reduceMotion}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduceMotion
                    ? undefined
                    : { opacity: 0, scale: 0.98, transition: { duration: 0.14 } }
                }
                whileHover={reduceMotion ? undefined : { y: -2 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { duration: 0.24, delay: Math.min(idx * 0.03, 0.24), ease: [0.22, 1, 0.36, 1] }
                }
                className="flex flex-col justify-between rounded-lg border border-border bg-surface text-text transition-colors hover:border-border-strong"
              >
                <div className="flex flex-col gap-1 border-b border-border px-5 py-4 pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-math">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{mod.theoremLabel}</span>
                    </span>
                    <Badge>{mod.difficulty}</Badge>
                  </div>
                  <h3 className="mt-1 font-serif text-lg font-medium tracking-tight text-text">
                    {mod.name}
                  </h3>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 px-5 py-4 pt-3">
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

                  <Link href={mod.href} className="group inline-block">
                    <Button variant="outline" size="sm" className="w-full justify-between transition-colors duration-200 group-hover:border-accent/60">
                      <span>Explore {mod.number}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
