'use client';

import * as React from 'react';
import type { VisualizationComponentProps } from '@/components/solver/StepSolver';
import type { ErdosSzekeresStepState } from '@/lib/steps/erdosSzekeresSteps';

export function ErdosSzekeresScene({
  state,
}: VisualizationComponentProps<ErdosSzekeresStepState>) {
  const n = state.sequence.length;
  const minVal = Math.min(...state.sequence, 0);
  const maxVal = Math.max(...state.sequence, 1);
  const span = Math.max(1, maxVal - Math.min(0, minVal));

  const barW = Math.max(20, Math.min(44, Math.floor(420 / Math.max(1, n))));
  const gap = 6;
  const svgW = Math.max(340, n * (barW + gap) + 24);
  const svgH = 210;
  const plotBottom = 148;
  const maxBarH = 112;

  const lisSet = new Set(state.lisIndices);
  const ldsSet = new Set(state.ldsIndices);

  return (
    <figure className="space-y-2">
      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          style={{ minWidth: `${Math.min(520, svgW)}px` }}
          className="h-auto w-full"
          role="img"
          aria-label={`Sequence bar chart of length ${n}`}
        >
          {state.sequence.map((val, idx) => {
            const x = 12 + idx * (barW + gap);
            const normalized = Math.max(0.08, (val - Math.min(0, minVal)) / span);
            const h = Math.round(normalized * maxBarH);
            const y = plotBottom - h;
            const isActive = state.activeIndex === idx;
            const inLis = lisSet.has(idx);
            const inLds = ldsSet.has(idx);

            let fill = 'rgba(124, 131, 255, 0.25)';
            let stroke = '#7c83ff';
            if (isActive) {
              fill = 'rgba(251, 191, 36, 0.35)';
              stroke = '#fbbf24';
            } else if (inLis && inLds) {
              fill = 'rgba(56, 189, 248, 0.45)';
              stroke = '#38bdf8';
            } else if (inLis) {
              fill = 'rgba(52, 211, 153, 0.35)';
              stroke = '#34d399';
            } else if (inLds) {
              fill = 'rgba(248, 113, 113, 0.32)';
              stroke = '#f87171';
            }

            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={h}
                  rx={3}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isActive || inLis || inLds ? 2 : 1}
                />
                <text
                  x={x + barW / 2}
                  y={y - 5}
                  textAnchor="middle"
                  fill="currentColor"
                  className="font-mono text-[10px]"
                >
                  {val}
                </text>
                <text
                  x={x + barW / 2}
                  y={plotBottom + 16}
                  textAnchor="middle"
                  fill="#34d399"
                  className="font-mono text-[10px]"
                >
                  {state.inc[idx] ?? 0}
                </text>
                <text
                  x={x + barW / 2}
                  y={plotBottom + 30}
                  textAnchor="middle"
                  fill="#f87171"
                  className="font-mono text-[10px]"
                >
                  {state.dec[idx] ?? 0}
                </text>
              </g>
            );
          })}

          <text x={12} y={plotBottom + 48} fill="#34d399" className="font-mono text-[10px]">
            Top label = inc[i] (LIS best: {state.bestIncSoFar})
          </text>
          <text x={svgW - 12} y={plotBottom + 48} textAnchor="end" fill="#f87171" className="font-mono text-[10px]">
            Bottom label = dec[i] (LDS best: {state.bestDecSoFar})
          </text>
        </svg>
      </div>
      <figcaption className="font-serif text-xs text-text-muted">
        Figure 3.11 — Vertical bars with DP labels (inc[i], dec[i]). Green bars highlight longest strictly increasing; red bars highlight longest strictly decreasing.
      </figcaption>
    </figure>
  );
}
