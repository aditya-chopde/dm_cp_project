'use client';

import * as React from 'react';
import * as d3 from 'd3';
import type { VisualizationComponentProps } from '@/components/solver/StepSolver';
import type { PrimeCountingStepState } from '@/lib/steps/primeCountingSteps';
import { cn } from '@/lib/utils';

export function SieveGridScene({
  state,
}: VisualizationComponentProps<PrimeCountingStepState>) {
  if (!state.canAnimateSieve) {
    return (
      <div className="rounded-md border border-border bg-surface p-4 text-sm text-text-muted">
        Computed summary mode (n = {state.n.toLocaleString()}). Animated sieve grid renders for n ≤ 400.
      </div>
    );
  }

  const crossedSet = new Set(state.crossedOut);
  const newlySet = new Set(state.newlyCrossed);

  return (
    <figure className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
        <span className="inline-flex items-center gap-1.5 text-accent">
          <span className="h-3 w-3 rounded-sm border border-accent bg-accent-soft" />
          Current prime (p)
        </span>
        <span className="inline-flex items-center gap-1.5 text-verdict-observed">
          <span className="h-3 w-3 rounded-sm border border-verdict-observed bg-verdict-observed-soft" />
          Crossing now (≥ p²)
        </span>
        <span className="inline-flex items-center gap-1.5 text-text-subtle">
          <span className="h-3 w-3 rounded-sm border border-border bg-bg" />
          Composite (×)
        </span>
        <span className="inline-flex items-center gap-1.5 text-verdict-guaranteed">
          <span className="h-3 w-3 rounded-sm border border-verdict-guaranteed bg-verdict-guaranteed-soft" />
          Prime / unmarked
        </span>
      </div>

      <div className="max-h-72 overflow-y-auto grid grid-cols-8 sm:grid-cols-10 gap-1">
        {Array.from({ length: state.n - 1 }, (_, i) => i + 2).map((num) => {
          const isCurrentPrime = state.currentPrime === num;
          const isNewCross = newlySet.has(num);
          const isCrossed = crossedSet.has(num);
          return (
            <div
              key={num}
              aria-label={`${num}: ${isCurrentPrime ? 'current prime' : isNewCross ? 'being crossed' : isCrossed ? 'composite' : 'prime candidate'}`}
              className={cn(
                'flex h-7 items-center justify-center rounded-sm border font-mono text-xs',
                isCurrentPrime &&
                  'border-accent bg-accent text-accent-foreground font-semibold',
                !isCurrentPrime &&
                  isNewCross &&
                  'border-verdict-observed bg-verdict-observed-soft text-verdict-observed line-through',
                !isCurrentPrime &&
                  !isNewCross &&
                  isCrossed &&
                  'border-border/60 bg-bg/40 text-text-subtle/50 line-through',
                !isCurrentPrime &&
                  !isCrossed &&
                  'border-verdict-guaranteed/40 bg-verdict-guaranteed-soft text-verdict-guaranteed'
              )}
            >
              {num}
            </div>
          );
        })}
      </div>

      <figcaption className="font-serif text-xs text-text-muted">
        Figure 3.7 — Sieve grid 2..{state.n}. Running prime count: π_rem = {state.runningPi}.
      </figcaption>
    </figure>
  );
}

export function PntComparisonChart({
  series,
}: {
  series: Array<{ x: number; piX: number; approx: number }>;
}) {
  const width = 440;
  const height = 180;
  const margin = { top: 14, right: 16, bottom: 26, left: 40 };

  const maxX = series[series.length - 1]?.x ?? 10;
  const maxY = Math.max(
    1,
    ...series.map((d) => Math.max(d.piX, d.approx))
  );

  const xScale = d3.scaleLinear().domain([2, maxX]).range([margin.left, width - margin.right]);
  const yScale = d3.scaleLinear().domain([0, maxY]).range([height - margin.bottom, margin.top]);

  const piPath =
    d3
      .line<{ x: number; piX: number }>()
      .x((d) => xScale(d.x))
      .y((d) => yScale(d.piX))(series) ?? '';

  const approxPath =
    d3
      .line<{ x: number; approx: number }>()
      .x((d) => xScale(d.x))
      .y((d) => yScale(d.approx))(series) ?? '';

  return (
    <figure className="space-y-1.5">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Comparison chart of pi(x) versus x divided by ln(x)">
        <line x1={margin.left} y1={height - margin.bottom} x2={width - margin.right} y2={height - margin.bottom} stroke="#37455c" />
        <line x1={margin.left} y1={margin.top} x2={margin.left} y2={height - margin.bottom} stroke="#37455c" />
        <path d={piPath} fill="none" stroke="#34d399" strokeWidth={2} />
        <path d={approxPath} fill="none" stroke="#fbbf24" strokeWidth={1.75} strokeDasharray="4 3" />
        <text x={width - margin.right} y={margin.top + 8} textAnchor="end" fill="#34d399" className="font-mono text-[10px]">
          exact π(x)
        </text>
        <text x={width - margin.right} y={margin.top + 22} textAnchor="end" fill="#fbbf24" className="font-mono text-[10px]">
          x / ln(x) approx
        </text>
        <text x={margin.left} y={height - 6} fill="currentColor" className="font-mono text-[10px] opacity-70">
          2
        </text>
        <text x={width - margin.right} y={height - 6} textAnchor="end" fill="currentColor" className="font-mono text-[10px] opacity-70">
          {maxX.toLocaleString()}
        </text>
      </svg>
      <figcaption className="font-serif text-xs text-text-muted">
        Side note: x / ln(x) is shown as an asymptotic approximation only (the Prime Number Theorem is outside Unit 3).
      </figcaption>
    </figure>
  );
}
