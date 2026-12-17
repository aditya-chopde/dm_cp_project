'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotionSafe } from '@/components/animations/MotionPrimitives';
import { cn } from '@/lib/utils';

const LOOP_STAGES = [
  {
    key: 'Learn',
    title: '01 · Learn',
    summary:
      'Start with a concrete theorem statement, numbered formula, and plain-language intuition.',
  },
  {
    key: 'Experiment',
    title: '02 · Experiment',
    summary:
      'Vary n, m, set sizes, sequences, or graph edges with live inline validation and presets.',
  },
  {
    key: 'Visualize',
    title: '03 · Visualize',
    summary:
      'Watch objects move into boxes, Venn circles resize, multiples cross out, and triangles highlight.',
  },
  {
    key: 'Solve',
    title: '04 · Solve',
    summary:
      'Step forward, backward, or auto-play through the pure mathematical trace at 0.25×–4× speed.',
  },
  {
    key: 'Prove',
    title: '05 · Prove',
    summary:
      'Read or step through the structured textbook proof from Given and Assumption to Conclusion ∎.',
  },
  {
    key: 'Verify',
    title: '06 · Verify',
    summary:
      'Cross-check theorem predictions against brute-force enumeration, Web Workers, or exact BigInt sums.',
  },
] as const;

const EASE = [0.22, 1, 0.36, 1] as const;

export function CoreLoopStrip() {
  const [activeIdx, setActiveIdx] = React.useState(0);
  const reduceMotion = useReducedMotionSafe();
  const current = LOOP_STAGES[activeIdx]!;

  return (
    <motion.section
      id="method"
      aria-label="DiscreteLab workflow"
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.38, ease: EASE }}
      className="scroll-mt-20 overflow-x-hidden rounded-lg border border-border bg-surface p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs uppercase tracking-wider text-math">
          Laboratory Method
        </p>
        <span className="font-serif text-xs text-text-subtle">
          Click any stage to inspect how each module operates
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
        {LOOP_STAGES.map((stage, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={stage.key}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-pressed={active}
              className={cn(
                'relative rounded-md border px-3 py-2 text-left font-mono text-xs transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                active
                  ? 'border-accent text-text'
                  : 'border-border bg-bg/60 text-text-muted hover:border-border-strong hover:text-text'
              )}
            >
              {active ? (
                <motion.span
                  layoutId="core-loop-active"
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 400, damping: 32 }
                  }
                  className="absolute inset-0 rounded-md bg-accent-soft"
                />
              ) : null}
              <span className="relative z-10 block font-medium">{stage.title}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={current.key}
          initial={reduceMotion ? false : { opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, x: -8 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE }}
          className="prose-lab text-sm text-text-muted"
        >
          <span className="mr-2 font-mono text-xs text-accent">{current.key}:</span>
          {current.summary}
        </motion.p>
      </AnimatePresence>
    </motion.section>
  );
}
