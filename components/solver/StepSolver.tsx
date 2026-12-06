'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import type { Trace } from '@/lib/types/trace';
import { Katex } from '@/components/math/Katex';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { PlaybackControls } from './PlaybackControls';
import { StepList } from './StepList';
import {
  LAB_STEP_VARIANTS,
  LAB_TRANSITION,
  useReducedMotionSafe,
} from '@/components/animations/MotionPrimitives';
import { cn } from '@/lib/utils';

export interface VisualizationComponentProps<S> {
  state: S;
  highlight?: string[];
  stepIndex: number;
  totalSteps: number;
}

export interface StepSolverProps<S> {
  trace: Trace<S>;
  Visualization: React.ComponentType<VisualizationComponentProps<S>>;
  title?: string;
  className?: string;
}

export function StepSolver<S>({
  trace,
  Visualization,
  title = 'Step-by-step solver',
  className,
}: StepSolverProps<S>) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState(1);
  const reduceMotion = useReducedMotionSafe();
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Reset to step 1 whenever the trace changes (e.g. user changed an input)
  React.useEffect(() => {
    setCurrentIndex(0);
    setIsPlaying(false);
  }, [trace]);

  const safeIndex = Math.min(currentIndex, Math.max(0, trace.length - 1));
  const currentStep = trace[safeIndex];

  // Auto-advance timer when playing
  React.useEffect(() => {
    if (!isPlaying || trace.length <= 1) return;
    if (safeIndex >= trace.length - 1) {
      setIsPlaying(false);
      return;
    }
    const baseMs = 1300;
    const intervalMs = Math.max(220, Math.round(baseMs / speed));
    const timer = window.setTimeout(() => {
      setCurrentIndex((prev) => Math.min(trace.length - 1, prev + 1));
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeIndex, speed, trace.length]);

  const handlePrev = React.useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = React.useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((prev) => Math.min(trace.length - 1, prev + 1));
  }, [trace.length]);

  const handleReset = React.useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex(0);
  }, []);

  const handleAutoSolve = React.useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex(Math.max(0, trace.length - 1));
  }, [trace.length]);

  const handleTogglePlay = React.useCallback(() => {
    if (safeIndex >= trace.length - 1) {
      setCurrentIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  }, [safeIndex, trace.length]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT')
    ) {
      return;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === ' ') {
      e.preventDefault();
      handleTogglePlay();
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      handleReset();
    }
  };

  if (!currentStep) {
    return (
      <div className="rounded-lg border border-border bg-surface p-5 text-sm text-text-muted">
        No trace steps available for the current inputs.
      </div>
    );
  }

  return (
    <section
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={title}
      className={cn(
        'rounded-lg border border-border bg-surface p-4 sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className
      )}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <h3 className="font-serif text-lg font-medium text-text">{title}</h3>
          <p className="text-xs text-text-subtle">
            Keyboard: Left / Right to step, Space to play or pause, R to reset.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-border bg-surface-elevated px-2.5 py-1 font-mono text-xs text-text">
            Step {safeIndex + 1} / {trace.length}
          </span>
          {currentStep.verdict ? (
            <VerdictBadge verdict={currentStep.verdict} />
          ) : null}
        </div>
      </div>

      {/* Live region announcing current step */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        Step {safeIndex + 1} of {trace.length}: {currentStep.title}.{' '}
        {currentStep.explanation}
      </div>

      <PlaybackControls
        currentIndex={safeIndex}
        totalSteps={trace.length}
        isPlaying={isPlaying}
        speed={speed}
        onPrev={handlePrev}
        onNext={handleNext}
        onTogglePlay={handleTogglePlay}
        onReset={handleReset}
        onAutoSolve={handleAutoSolve}
        onSpeedChange={setSpeed}
      />

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <div className="rounded-md border border-border bg-bg p-4">
            <Visualization
              state={currentStep.state}
              highlight={currentStep.highlight}
              stepIndex={safeIndex}
              totalSteps={trace.length}
            />
          </div>

          <motion.div
            key={currentStep.id}
            initial={reduceMotion ? false : LAB_STEP_VARIANTS.initial}
            animate={LAB_STEP_VARIANTS.animate}
            transition={reduceMotion ? { duration: 0 } : LAB_TRANSITION}
            className="mt-3 rounded-md border border-border bg-surface-elevated/40 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-serif text-base font-medium text-text">
                {currentStep.title}
              </h4>
              {currentStep.highlight && currentStep.highlight.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {currentStep.highlight.map((item) => (
                    <span
                      key={item}
                      className="rounded-sm border border-math/35 bg-math-soft px-1.5 py-0.5 font-mono text-[11px] text-math"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
            <p className="prose-lab mt-1.5 text-[15px] text-text/95">
              {currentStep.explanation}
            </p>
            {currentStep.latex ? (
              <div className="mt-2 border-t border-border/70 pt-2">
                <Katex math={currentStep.latex} display />
              </div>
            ) : null}
          </motion.div>
        </div>

        <div className="max-h-[540px] min-w-0 overflow-y-auto pr-1 lg:col-span-5">
          <StepList
            steps={trace}
            currentIndex={safeIndex}
            onSelectStep={(idx) => {
              setIsPlaying(false);
              setCurrentIndex(idx);
            }}
          />
        </div>
      </div>
    </section>
  );
}
