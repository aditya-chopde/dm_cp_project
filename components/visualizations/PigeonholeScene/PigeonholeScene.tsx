'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import type { VisualizationComponentProps } from '@/components/solver/StepSolver';
import type { PigeonholeStepState } from '@/lib/steps/pigeonholeSteps';
import { useReducedMotionSafe } from '@/components/animations/MotionPrimitives';
import { cn } from '@/lib/utils';

export function PigeonholeScene({
  state,
}: VisualizationComponentProps<PigeonholeStepState>) {
  const reduceMotion = useReducedMotionSafe();

  if (!state.canAnimate) {
    return (
      <div className="rounded-md border border-border bg-surface p-4 text-sm text-text-muted">
        Formula-only mode active (n = {state.objects.toLocaleString()}, m ={' '}
        {state.boxes.toLocaleString()}). Visual boxes are rendered for n ≤ 60
        and m ≤ 30.
      </div>
    );
  }

  const cols = Math.min(5, Math.max(2, Math.ceil(Math.sqrt(state.boxes))));
  const boxW = 122;
  const boxH = 78;
  const gap = 14;
  const rows = Math.ceil(state.boxes / cols);
  const svgWidth = cols * boxW + (cols + 1) * gap;
  const svgHeight = rows * boxH + (rows + 1) * gap + 12;

  return (
    <figure className="space-y-2">
      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ minWidth: `${Math.min(540, svgWidth)}px` }}
          className="h-auto w-full"
          role="img"
          aria-label={`Pigeonhole diagram with ${state.placedCount} of ${state.objects} objects placed across ${state.boxes} boxes`}
        >
          {state.boxCounts.map((count, idx) => {
            const col = idx % cols;
            const row = Math.floor(idx / cols);
            const x = gap + col * (boxW + gap);
            const y = gap + row * (boxH + gap);
            const isCollision = state.collisionBox === idx || count >= 2;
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
                    isCollision
                      ? 'rgba(52, 211, 153, 0.14)'
                      : isActive
                        ? 'rgba(124, 131, 255, 0.14)'
                        : 'rgba(255, 255, 255, 0.02)'
                  }
                  stroke={
                    isCollision
                      ? '#34d399'
                      : isActive
                        ? '#7c83ff'
                        : '#37455c'
                  }
                  strokeWidth={isCollision || isActive ? 2 : 1}
                  strokeDasharray={isCollision ? undefined : undefined}
                />
                <text
                  x={x + 8}
                  y={y + 16}
                  fill="currentColor"
                  className="font-mono text-[11px] opacity-85"
                >
                  B{idx + 1}: {count}
                </text>
                {isCollision ? (
                  <text
                    x={x + boxW - 8}
                    y={y + 16}
                    textAnchor="end"
                    fill="#34d399"
                    className="font-mono text-[9.5px] font-semibold"
                  >
                    COLLISION
                  </text>
                ) : null}

                {Array.from({ length: Math.min(count, 8) }).map((_, dotIdx) => {
                  const dCol = dotIdx % 4;
                  const dRow = Math.floor(dotIdx / 4);
                  const cx = x + 20 + dCol * 24;
                  const cy = y + 38 + dRow * 21;
                  const markCollisionObj = isCollision && dotIdx < 2;
                  return (
                    <motion.circle
                      key={`${idx}-${dotIdx}`}
                      initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={
                        reduceMotion ? { duration: 0 } : { duration: 0.22 }
                      }
                      cx={cx}
                      cy={cy}
                      r={6.5}
                      fill={markCollisionObj ? '#34d399' : '#38bdf8'}
                      stroke={markCollisionObj ? '#e6edf3' : 'none'}
                      strokeWidth={markCollisionObj ? 1.5 : 0}
                    />
                  );
                })}
                {count > 8 ? (
                  <text
                    x={x + boxW - 8}
                    y={y + boxH - 8}
                    textAnchor="end"
                    fill="currentColor"
                    className="font-mono text-[10px]"
                  >
                    +{count - 8}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-2 font-serif text-xs text-text-muted">
        <span>
          Figure 3.1 — {state.placedCount} of {state.objects} objects placed into{' '}
          {state.boxes} boxes.
        </span>
        {state.collisionBox !== null ? (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-sm border border-verdict-guaranteed/45 bg-verdict-guaranteed-soft px-2 py-0.5 font-mono text-[11px] text-verdict-guaranteed'
            )}
          >
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            COLLISION in Box {state.collisionBox + 1}
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
