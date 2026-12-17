'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { analyzePigeonhole } from '@/lib/math/pigeonhole';
import { solveInclusionExclusion } from '@/lib/math/inclusionExclusion';
import { sievePrimes } from '@/lib/math/primeCounting';
import { findMonochromaticTriangles, k5TriangleFreeColoring } from '@/lib/math/ramsey';
import { Katex } from '@/components/math/Katex';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { cn } from '@/lib/utils';

export const PREVIEW_EASE = [0.22, 1, 0.36, 1] as const;

export function PigeonholeMini({ tick, reduceMotion }: { tick: number; reduceMotion: boolean }) {
  const analysis = React.useMemo(() => analyzePigeonhole(5, 4), []);
  const placed = tick % 6 > 5 ? 5 : tick % 6;
  const boxAssignments = [0, 1, 2, 3, 0];
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < placed; i++) {
    const b = boxAssignments[i]!;
    counts[b] = counts[b]! + 1;
  }
  const collided = counts[0]! >= 2;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        {counts.map((c, idx) => {
          const isCol = idx === 0 && collided;
          return (
            <div
              key={idx}
              className={cn(
                'rounded-md border p-2.5 transition-colors duration-300',
                isCol
                  ? 'border-verdict-guaranteed/60 bg-verdict-guaranteed-soft'
                  : 'border-border bg-bg/80'
              )}
            >
              <div className="flex items-center justify-between font-mono text-[11px] text-text-subtle">
                <span>B{idx + 1}</span>
                <span className={isCol ? 'text-verdict-guaranteed font-semibold' : ''}>{c}</span>
              </div>
              <div className="mt-2 flex min-h-6 items-center gap-1.5">
                <AnimatePresence>
                  {Array.from({ length: c }).map((_, d) => (
                    <motion.span
                      key={d}
                      initial={reduceMotion ? false : { scale: 0.3, opacity: 0, y: -8 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { scale: 0.3, opacity: 0 }}
                      transition={reduceMotion ? { duration: 0 } : { duration: 0.28, ease: PREVIEW_EASE }}
                      className={cn(
                        'h-3.5 w-3.5 rounded-full',
                        isCol ? 'bg-verdict-guaranteed' : 'bg-math'
                      )}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <Katex math={`n = ${analysis.objects} > m = ${analysis.boxes} \\implies \\text{collision}`} />
        <VerdictBadge verdict={analysis.collisionGuaranteed ? 'guaranteed' : 'observed'} detail={`${placed}/5 placed`} />
      </div>
    </div>
  );
}

export function VennMini({ tick, reduceMotion }: { tick: number; reduceMotion: boolean }) {
  const solved = React.useMemo(
    () => solveInclusionExclusion(2, { 1: 12, 2: 10, 3: 4 }),
    []
  );
  const phase = tick % 3;
  const labels = ['Add |A| = 12', 'Add |B| = 10 (overlap ×2)', 'Subtract |A ∩ B| = 4'];

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 320 130" className="h-32 w-full" role="img" aria-label="Inclusion-Exclusion 2-set preview">
        <motion.circle
          cx={126}
          cy={65}
          r={48}
          animate={{
            fillOpacity: phase === 0 ? 0.28 : 0.12,
            scale: phase === 0 && !reduceMotion ? 1.03 : 1,
          }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.35, ease: PREVIEW_EASE }}
          fill="#7c83ff"
          stroke="#7c83ff"
          strokeWidth={1.75}
        />
        <motion.circle
          cx={194}
          cy={65}
          r={45}
          animate={{
            fillOpacity: phase === 1 ? 0.28 : 0.12,
            scale: phase === 1 && !reduceMotion ? 1.03 : 1,
          }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.35, ease: PREVIEW_EASE }}
          fill="#38bdf8"
          stroke="#38bdf8"
          strokeWidth={1.75}
        />
        <text x={96} y={70} textAnchor="middle" fill="#e6edf3" className="font-mono text-xs">
          {solved.disjointRegions[1]}
        </text>
        <text x={160} y={70} textAnchor="middle" fill={phase === 2 ? '#34d399' : '#fbbf24'} className="font-mono text-xs font-semibold">
          {solved.disjointRegions[3]}
        </text>
        <text x={224} y={70} textAnchor="middle" fill="#e6edf3" className="font-mono text-xs">
          {solved.disjointRegions[2]}
        </text>
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono text-text-muted">{labels[phase]}</span>
        <VerdictBadge verdict="guaranteed" detail={`|A∪B| = ${solved.unionSize}`} />
      </div>
    </div>
  );
}

export function SieveMini({ tick, reduceMotion }: { tick: number; reduceMotion: boolean }) {
  const primes = React.useMemo(() => sievePrimes(16), []);
  const phase = tick % 3;
  const activePrime = phase === 1 ? 2 : phase === 2 ? 3 : null;
  const crossed = new Set<number>();
  if (phase >= 1) {
    for (let m = 4; m <= 16; m += 2) crossed.add(m);
  }
  if (phase >= 2) {
    for (let m = 9; m <= 16; m += 3) crossed.add(m);
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-1.5">
        {Array.from({ length: 15 }, (_, i) => i + 2).map((n) => {
          const isP = activePrime === n;
          const isC = crossed.has(n);
          return (
            <motion.div
              key={n}
              animate={{ opacity: isC ? 0.45 : 1 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.25 }}
              className={cn(
                'flex h-7 items-center justify-center rounded-sm border font-mono text-xs',
                isP
                  ? 'border-accent bg-accent text-accent-foreground font-semibold'
                  : isC
                    ? 'border-border bg-bg text-text-subtle line-through'
                    : 'border-verdict-guaranteed/45 bg-verdict-guaranteed-soft text-verdict-guaranteed'
              )}
            >
              {n}
            </motion.div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono text-text-muted">
          {activePrime ? `Cross multiples of ${activePrime} from ${activePrime * activePrime}` : 'Grid 2..16 ready'}
        </span>
        <VerdictBadge verdict="verified-exhaustive" detail={`π(16) = ${primes.length}`} />
      </div>
    </div>
  );
}

export function RamseyMini({ reduceMotion }: { reduceMotion: boolean }) {
  const k5Colors = React.useMemo(() => k5TriangleFreeColoring(), []);
  const triangles = React.useMemo(() => findMonochromaticTriangles(5, k5Colors), [k5Colors]);
  const coords = React.useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / 5;
        return { x: 160 + 48 * Math.cos(a), y: 66 + 48 * Math.sin(a) };
      }),
    []
  );

  const pairs: Array<{ u: number; v: number; color: string }> = [];
  let idx = 0;
  for (let u = 0; u < 5; u++) {
    for (let v = u + 1; v < 5; v++) {
      pairs.push({ u, v, color: k5Colors[idx++]! });
    }
  }

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 320 130" className="h-32 w-full" role="img" aria-label="K5 triangle-free 2-coloring preview">
        {pairs.map(({ u, v, color }, i) => {
          const p1 = coords[u]!;
          const p2 = coords[v]!;
          return (
            <motion.line
              key={i}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={color === 'red' ? '#f87171' : '#38bdf8'}
              strokeWidth={1.8}
              strokeDasharray={color === 'blue' ? '5 3' : undefined}
              initial={reduceMotion ? false : { pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.45, delay: i * 0.03, ease: PREVIEW_EASE }}
            />
          );
        })}
        {coords.map((pt, i) => (
          <circle key={i} cx={pt.x} cy={pt.y} r={8} fill="#131922" stroke="#7c83ff" strokeWidth={1.5} />
        ))}
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <Katex math={`K_5 \\text{ triangles} = ${triangles.length},\\; R(3,3) = 6`} />
        <VerdictBadge verdict="observed" detail="K₅ counterexample" />
      </div>
    </div>
  );
}
