import type { ValidationResult } from '@/lib/types/trace';
import { validateInt } from './core';

export type SetCount = 2 | 3 | 4;

/**
 * Mask is a bitmask in [1 .. (1 << setCount) - 1].
 * Bit 0 = A, Bit 1 = B, Bit 2 = C, Bit 3 = D.
 * `intersections[mask]` holds |∩_{i in mask} S_i|.
 */
export type IntersectionInputMap = Record<number, number>;

export interface InclusionExclusionTerm {
  mask: number;
  label: string;
  size: number;
  sign: 1 | -1;
  value: number;
  runningTotal: number;
}

export interface InclusionExclusionResult {
  setCount: SetCount;
  intersections: Record<number, number>;
  disjointRegions: Record<number, number>; // bitmask -> exclusive region count
  terms: InclusionExclusionTerm[];
  unionSize: number;
  directUniverseCount: number;
  regionMaskCoverageInTerms: Record<number, number[]>; // regionMask -> running multiplicity after each term
}

const SET_NAMES = ['A', 'B', 'C', 'D'] as const;

export function maskToIntersectionLabel(mask: number, setCount: SetCount): string {
  const parts: string[] = [];
  for (let i = 0; i < setCount; i++) {
    if (mask & (1 << i)) parts.push(SET_NAMES[i]!);
  }
  return parts.join(' ∩ ');
}

export function maskToExclusiveLabel(mask: number, setCount: SetCount): string {
  const parts: string[] = [];
  for (let i = 0; i < setCount; i++) {
    const name = SET_NAMES[i]!;
    parts.push(mask & (1 << i) ? name : `${name}'`);
  }
  return parts.join(' ∩ ');
}

export function getAllNonEmptyMasks(setCount: SetCount): number[] {
  const maxMask = (1 << setCount) - 1;
  const masks: number[] = [];
  for (let m = 1; m <= maxMask; m++) masks.push(m);
  masks.sort((a, b) => popcount(a) - popcount(b) || a - b);
  return masks;
}

export function popcount(n: number): number {
  let c = 0;
  let x = n;
  while (x > 0) {
    c += x & 1;
    x >>= 1;
  }
  return c;
}

/**
 * Given intersection cardinalities I[mask] = |∩_{i in mask} S_i|,
 * computes every exclusive disjoint region count R[mask] via Möbius inversion:
 * R[mask] = Σ_{superset s >= mask, s & mask === mask} (-1)^(|s| - |mask|) * I[s]
 */
export function computeDisjointRegions(
  setCount: SetCount,
  intersections: IntersectionInputMap
): Record<number, number> {
  const maxMask = (1 << setCount) - 1;
  const regions: Record<number, number> = {};
  for (let mask = 1; mask <= maxMask; mask++) {
    let sum = 0;
    const baseBits = popcount(mask);
    for (let sup = mask; sup <= maxMask; sup++) {
      if ((sup & mask) === mask) {
        const diff = popcount(sup) - baseBits;
        const sign = diff % 2 === 0 ? 1 : -1;
        sum += sign * (intersections[sup] ?? 0);
      }
    }
    regions[mask] = sum;
  }
  return regions;
}

export function validateInclusionExclusion(
  setCount: SetCount,
  intersections: IntersectionInputMap
): ValidationResult<IntersectionInputMap> {
  if (setCount !== 2 && setCount !== 3 && setCount !== 4) {
    return { ok: false, error: 'Number of sets must be 2, 3, or 4.' };
  }

  const maxMask = (1 << setCount) - 1;
  const cleaned: IntersectionInputMap = {};

  for (let mask = 1; mask <= maxMask; mask++) {
    const label = `|${maskToIntersectionLabel(mask, setCount)}|`;
    const val = intersections[mask];
    if (val === undefined) {
      return { ok: false, error: `Missing cardinality for ${label}.` };
    }
    const check = validateInt(val, label, 0, 100_000);
    if (!check.ok) return { ok: false, error: check.error };
    cleaned[mask] = val;
  }

  // Monotonicity check: any intersection cannot exceed any of its sub-intersections (parent sets)
  for (let mask = 1; mask <= maxMask; mask++) {
    const val = cleaned[mask]!;
    for (let bit = 0; bit < setCount; bit++) {
      if (mask & (1 << bit)) {
        const parent = mask ^ (1 << bit);
        if (parent !== 0 && val > cleaned[parent]!) {
          return {
            ok: false,
            error: `Inconsistent input: |${maskToIntersectionLabel(
              mask,
              setCount
            )}| = ${val} cannot exceed |${maskToIntersectionLabel(
              parent,
              setCount
            )}| = ${cleaned[parent]!}.`,
          };
        }
      }
    }
  }

  // Disjoint region non-negativity check
  const regions = computeDisjointRegions(setCount, cleaned);
  for (let mask = 1; mask <= maxMask; mask++) {
    const rVal = regions[mask]!;
    if (rVal < 0) {
      return {
        ok: false,
        error: `Inconsistent intersections: exclusive region (${maskToExclusiveLabel(
          mask,
          setCount
        )}) evaluates to ${rVal}, which cannot be negative.`,
      };
    }
  }

  return { ok: true, value: cleaned };
}

export function solveInclusionExclusion(
  setCount: SetCount,
  intersections: IntersectionInputMap
): InclusionExclusionResult {
  const valid = validateInclusionExclusion(setCount, intersections);
  if (!valid.ok || !valid.value) {
    throw new RangeError(valid.error);
  }
  const clean = valid.value;
  const disjointRegions = computeDisjointRegions(setCount, clean);
  const orderedMasks = getAllNonEmptyMasks(setCount);

  const terms: InclusionExclusionTerm[] = [];
  let runningTotal = 0;

  for (const mask of orderedMasks) {
    const size = popcount(mask);
    const sign: 1 | -1 = size % 2 === 1 ? 1 : -1;
    const value = clean[mask]!;
    runningTotal += sign * value;
    terms.push({
      mask,
      label: `|${maskToIntersectionLabel(mask, setCount)}|`,
      size,
      sign,
      value,
      runningTotal,
    });
  }

  // Build explicit labeled element universe from disjoint regions to verify union directly
  const universeSetIds: number[] = [];
  for (const rMask of orderedMasks) {
    const count = disjointRegions[rMask]!;
    for (let k = 0; k < count; k++) {
      universeSetIds.push(rMask);
    }
  }
  const directUniverseCount = universeSetIds.length;

  // Track multiplicity of each disjoint region across partial sums of the IE terms
  const regionMaskCoverageInTerms: Record<number, number[]> = {};
  for (const rMask of orderedMasks) {
    const mults: number[] = [];
    let currentMult = 0;
    for (const term of terms) {
      if ((rMask & term.mask) === term.mask) {
        currentMult += term.sign;
      }
      mults.push(currentMult);
    }
    regionMaskCoverageInTerms[rMask] = mults;
  }

  return {
    setCount,
    intersections: clean,
    disjointRegions,
    terms,
    unionSize: runningTotal,
    directUniverseCount,
    regionMaskCoverageInTerms,
  };
}
