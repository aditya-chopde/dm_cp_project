'use client';

import * as React from 'react';
import type { VisualizationComponentProps } from '@/components/solver/StepSolver';
import type { GeneralizedPigeonholeStepState } from '@/lib/steps/generalizedPigeonholeSteps';

export function GeneralizedPigeonholeScene({
  state,
}: VisualizationComponentProps<GeneralizedPigeonholeStepState>) {
  if (!state.canAnimate) {
    return (
      <div className="rounded-md border border-border bg-surface p-4 text-sm text-text-muted">
        Formula-only mode active (n = {state.objects.toLocaleString()}, m ={' '}
        {state.boxes.toLocaleString()}). Round-robin animation renders for n ≤
        60 and m ≤ 30.
      </div>
    );
  }

  const cols = Math.min(6, Math.max(2, state.boxes));
  const boxW = 94;
  const boxH = 82;
  const gap = 12;
  const rows = Math.ceil(state.boxes / cols);
  const svgW = cols * boxW + (cols + 1) * gap;
  const svgH = rows * boxH + (rows + 1) * gap + 10;

  return (
    <figure className="space-y-2">
      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          style={{ minWidth: `${Math.min(540, svgW)}px` }}
          className="h-auto w-full"
          role="img"
          aria-label={`Round-robin distribution of ${state.placedCount} of ${state.objects} objects across ${state.boxes} boxes`}
        >
          {state.boxCounts.map((count, idx) => {
            const col = idx % cols;
            const row = Math.floor(idx / cols);
            const x = gap + col * (boxW + gap);
            const y = gap + row * (boxH + gap);
            const reachesCeil = count >= state.ceilValue;
            const isActive = state.activeBox === idx;

            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={y}
                  width={boxW}
                  height={boxH}
                  rx={6}
                  fill={
                    reachesCeil
                      ? 'rgba(52, 211, 153, 0.14)'
                      : isActive
                        ? 'rgba(124, 131, 255, 0.14)'
                        : 'rgba(255, 255, 255, 0.02)'
                  }
                  stroke={
                    reachesCeil
                      ? '#34d399'
                      : isActive
                        ? '#7c83ff'
                        : '#37455c'
                  }
                  strokeWidth={reachesCeil || isActive ? 2 : 1}
                />
                <text
                  x={x + 8}
                  y={y + 16}
                  fill="currentColor"
                  className="font-mono text-[11px]"
                >
                  B{idx + 1}: {count}
                </text>
                {reachesCeil ? (
                  <text
                    x={x + boxW - 6}
                    y={y + 16}
                    textAnchor="end"
                    fill="#34d399"
                    className="font-mono text-[10px] font-semibold"
                  >
                    MAX
                  </text>
                ) : null}

                {Array.from({ length: Math.min(count, 12) }).map((_, dotIdx) => {
                  const dCol = dotIdx % 4;
                  const dRow = Math.floor(dotIdx / 4);
                  return (
                    <circle
                      key={dotIdx}
                      cx={x + 17 + dCol * 19}
                      cy={y + 34 + dRow * 16}
                      r={5.5}
                      fill={reachesCeil ? '#34d399' : '#38bdf8'}
                    />
                  );
                })}
                {count > 12 ? (
                  <text
                    x={x + boxW - 8}
                    y={y + boxH - 8}
                    textAnchor="end"
                    fill="currentColor"
                    className="font-mono text-[10px]"
                  >
                    +{count - 12}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="font-serif text-xs text-text-muted">
        Figure 3.2 — Even round-robin balance: {state.placedCount} of{' '}
        {state.objects} placed; ceiling load = {state.ceilValue}, floor load ={' '}
        {state.floorValue}.
      </figcaption>
    </figure>
  );
}
