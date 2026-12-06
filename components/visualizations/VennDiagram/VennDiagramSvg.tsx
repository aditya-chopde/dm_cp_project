'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import {
  maskToExclusiveLabel,
  type SetCount,
} from '@/lib/math/inclusionExclusion';
import { useReducedMotionSafe } from '@/components/animations/MotionPrimitives';

export interface VennDiagramSvgProps {
  setCount: SetCount;
  disjointRegions: Record<number, number>;
  activeTermMask?: number | null;
  activeSign?: 1 | -1 | null;
  selectedRegionMask?: number | null;
  onSelectRegion?: (mask: number) => void;
  regionMultiplicities?: Record<number, number>;
}

const REGION_POS_2: Record<number, { x: number; y: number }> = {
  1: { x: 145, y: 155 },
  2: { x: 315, y: 155 },
  3: { x: 230, y: 155 },
};

const REGION_POS_3: Record<number, { x: number; y: number }> = {
  1: { x: 148, y: 120 },
  2: { x: 312, y: 120 },
  3: { x: 230, y: 108 },
  4: { x: 230, y: 245 },
  5: { x: 175, y: 185 },
  6: { x: 285, y: 185 },
  7: { x: 230, y: 162 },
};

const REGION_POS_4: Record<number, { x: number; y: number }> = {
  1: { x: 116, y: 176 },
  2: { x: 169, y: 68 },
  3: { x: 144, y: 118 },
  4: { x: 311, y: 68 },
  5: { x: 159, y: 219 },
  6: { x: 240, y: 105 },
  7: { x: 190, y: 158 },
  8: { x: 364, y: 176 },
  9: { x: 240, y: 276 },
  10: { x: 321, y: 219 },
  11: { x: 279, y: 242 },
  12: { x: 336, y: 118 },
  13: { x: 201, y: 242 },
  14: { x: 290, y: 158 },
  15: { x: 240, y: 201 },
};

const ELLIPSES_4 = [
  { label: 'A', cx: 185, cy: 195, rx: 145, ry: 74, deg: 42, lx: 74, ly: 138, color: '#7c83ff' },
  { label: 'B', cx: 225, cy: 148, rx: 145, ry: 74, deg: 42, lx: 154, ly: 32, color: '#38bdf8' },
  { label: 'C', cx: 255, cy: 148, rx: 145, ry: 74, deg: -42, lx: 326, ly: 32, color: '#34d399' },
  { label: 'D', cx: 295, cy: 195, rx: 145, ry: 74, deg: -42, lx: 406, ly: 138, color: '#fbbf24' },
];

export function VennDiagramSvg({
  setCount,
  disjointRegions,
  activeTermMask = null,
  activeSign = null,
  selectedRegionMask = null,
  onSelectRegion,
  regionMultiplicities,
}: VennDiagramSvgProps) {
  const reduceMotion = useReducedMotionSafe();

  const regionPositions =
    setCount === 2 ? REGION_POS_2 : setCount === 3 ? REGION_POS_3 : REGION_POS_4;

  // Smoothly resize circles proportionally to set totals for 2- and 3-set diagrams
  const setSize = (bit: number) => {
    let total = 0;
    for (const [mStr, val] of Object.entries(disjointRegions)) {
      if (Number(mStr) & (1 << bit)) total += val;
    }
    return total;
  };
  const maxSetSize = Math.max(
    1,
    setSize(0),
    setSize(1),
    setCount >= 3 ? setSize(2) : 1
  );
  const circleRadius = (bit: number) => {
    const ratio = setSize(bit) / maxSetSize;
    return 72 + Math.round(ratio * 24);
  };

  return (
    <figure className="space-y-2">
      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={setCount === 4 ? '0 0 480 340' : '0 0 460 310'}
          style={{ minWidth: '420px' }}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`${setCount}-set Venn diagram showing exclusive region counts`}
        >
          {setCount === 2 ? (
            <>
              <motion.circle
                cx={175}
                cy={155}
                animate={{ r: circleRadius(0) }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.3 }}
                fill={
                  activeTermMask !== null && (activeTermMask & 1) === 1
                    ? 'rgba(124,131,255,0.22)'
                    : 'rgba(124,131,255,0.1)'
                }
                stroke="#7c83ff"
                strokeWidth={2}
              />
              <motion.circle
                cx={285}
                cy={155}
                animate={{ r: circleRadius(1) }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.3 }}
                fill={
                  activeTermMask !== null && (activeTermMask & 2) === 2
                    ? 'rgba(56,189,248,0.22)'
                    : 'rgba(56,189,248,0.1)'
                }
                stroke="#38bdf8"
                strokeWidth={2}
              />
              <text x={115} y={48} fill="#7c83ff" className="font-serif text-base font-semibold">A</text>
              <text x={338} y={48} fill="#38bdf8" className="font-serif text-base font-semibold">B</text>
            </>
          ) : null}

          {setCount === 3 ? (
            <>
              <motion.circle
                cx={182}
                cy={132}
                animate={{ r: circleRadius(0) }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.3 }}
                fill="rgba(124,131,255,0.11)"
                stroke="#7c83ff"
                strokeWidth={2}
              />
              <motion.circle
                cx={278}
                cy={132}
                animate={{ r: circleRadius(1) }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.3 }}
                fill="rgba(56,189,248,0.11)"
                stroke="#38bdf8"
                strokeWidth={2}
              />
              <motion.circle
                cx={230}
                cy={208}
                animate={{ r: circleRadius(2) }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.3 }}
                fill="rgba(52,211,153,0.11)"
                stroke="#34d399"
                strokeWidth={2}
              />
              <text x={100} y={56} fill="#7c83ff" className="font-serif text-base font-semibold">A</text>
              <text x={352} y={56} fill="#38bdf8" className="font-serif text-base font-semibold">B</text>
              <text x={225} y={298} fill="#34d399" className="font-serif text-base font-semibold">C</text>
            </>
          ) : null}

          {setCount === 4
            ? ELLIPSES_4.map((e, idx) => {
                const active =
                  activeTermMask !== null &&
                  (activeTermMask & (1 << idx)) !== 0;
                return (
                  <g key={e.label}>
                    <ellipse
                      cx={e.cx}
                      cy={e.cy}
                      rx={e.rx}
                      ry={e.ry}
                      transform={`rotate(${e.deg} ${e.cx} ${e.cy})`}
                      fill={active ? `${e.color}30` : `${e.color}14`}
                      stroke={e.color}
                      strokeWidth={active ? 2.4 : 1.5}
                    />
                    <text
                      x={e.lx}
                      y={e.ly}
                      textAnchor="middle"
                      fill={e.color}
                      className="font-serif text-base font-semibold"
                    >
                      {e.label}
                    </text>
                  </g>
                );
              })
            : null}

          {Object.entries(regionPositions).map(([maskStr, pos]) => {
            const mask = Number(maskStr);
            const count = disjointRegions[mask] ?? 0;
            const inActiveTerm =
              activeTermMask !== null && (mask & activeTermMask) === activeTermMask;
            const isSelected = selectedRegionMask === mask;
            const mult = regionMultiplicities?.[mask];

            return (
              <g
                key={mask}
                role={onSelectRegion ? 'button' : undefined}
                tabIndex={onSelectRegion ? 0 : undefined}
                aria-label={`Region ${maskToExclusiveLabel(mask, setCount)} count ${count}`}
                onClick={onSelectRegion ? () => onSelectRegion(mask) : undefined}
                onKeyDown={
                  onSelectRegion
                    ? (ev) => {
                        if (ev.key === 'Enter' || ev.key === ' ') {
                          ev.preventDefault();
                          onSelectRegion(mask);
                        }
                      }
                    : undefined
                }
                className={onSelectRegion ? 'cursor-pointer focus:outline-none' : undefined}
              >
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={setCount === 4 ? 14 : 17}
                  fill={
                    isSelected
                      ? '#7c83ff'
                      : inActiveTerm
                        ? activeSign === -1
                          ? 'rgba(248, 113, 113, 0.35)'
                          : 'rgba(52, 211, 153, 0.35)'
                        : 'rgba(13, 17, 23, 0.78)'
                  }
                  stroke={
                    isSelected
                      ? '#e6edf3'
                      : inActiveTerm
                        ? activeSign === -1
                          ? '#f87171'
                          : '#34d399'
                        : '#37455c'
                  }
                  strokeWidth={isSelected || inActiveTerm ? 2 : 1}
                />
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  fill="#e6edf3"
                  className="font-mono text-xs font-medium"
                >
                  {count}
                </text>
                {mult !== undefined ? (
                  <text
                    x={pos.x}
                    y={pos.y + (setCount === 4 ? 22 : 26)}
                    textAnchor="middle"
                    fill={mult === 1 ? '#34d399' : '#fbbf24'}
                    className="font-mono text-[10px]"
                  >
                    ×{mult}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="font-serif text-xs text-text-muted">
        Figure 3.3 — {setCount === 4 ? 'Symmetric 4-ellipse Venn layout (all 15 regions)' : `${setCount}-circle proportional Venn diagram`}. Click any region count to inspect its multiplicity across partial sums.
      </figcaption>
    </figure>
  );
}
