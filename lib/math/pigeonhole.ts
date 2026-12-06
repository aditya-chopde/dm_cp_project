import type { ValidationResult } from '@/lib/types/trace';
import { bigIntPow, gcdBigInt, validateInt } from './core';

export const PIGEONHOLE_LIMITS = {
  maxAnimatedObjects: 60,
  maxAnimatedBoxes: 30,
  maxFormulaValue: 1_000_000_000,
} as const;

export type PlacementStrategy = 'random' | 'sequential' | 'custom';

export interface PigeonholeInput {
  objects: number;
  boxes: number;
}

export interface PigeonholeAnalysis {
  objects: number;
  boxes: number;
  collisionGuaranteed: boolean;
  canAnimate: boolean;
  noCollisionNum: bigint;
  noCollisionDen: bigint;
  noCollisionProbability: number;
  collisionProbability: number;
}

export interface PigeonholePlacementStep {
  objectIndex: number; // 0-based
  boxIndex: number; // 0-based
  boxCountAfter: number;
  causedCollision: boolean;
}

export interface PigeonholeTrialResult {
  objects: number;
  boxes: number;
  strategy: PlacementStrategy;
  placements: PigeonholePlacementStep[];
  boxCounts: number[];
  firstCollisionBox: number | null;
  firstCollisionStep: number | null; // 1-based object index
  hasCollision: boolean;
  maxOccupancy: number;
  averageOccupancy: number;
}

export function validatePigeonhole(
  objects: number,
  boxes: number
): ValidationResult<PigeonholeInput> {
  const oCheck = validateInt(
    objects,
    'Objects (n)',
    1,
    PIGEONHOLE_LIMITS.maxFormulaValue
  );
  if (!oCheck.ok) return { ok: false, error: oCheck.error };

  const bCheck = validateInt(
    boxes,
    'Boxes (m)',
    1,
    PIGEONHOLE_LIMITS.maxFormulaValue
  );
  if (!bCheck.ok) return { ok: false, error: bCheck.error };

  return { ok: true, value: { objects, boxes } };
}

/**
 * Exact probability of NO collision when placing n objects uniformly at random into m boxes:
 * P(no collision) = m! / ((m - n)! * m^n) for n <= m, and 0 for n > m.
 */
export function exactNoCollisionRatio(
  objects: number,
  boxes: number
): { num: bigint; den: bigint; decimal: number } {
  if (objects > boxes) {
    return { num: 0n, den: 1n, decimal: 0 };
  }
  if (objects <= 1) {
    return { num: 1n, den: 1n, decimal: 1 };
  }
  // For very large formula inputs where n <= m, compute sequentially only up to a safe cap
  // or compute floating ratio alongside exact BigInt when n <= 1000.
  if (objects <= 1000) {
    let num = 1n;
    for (let i = 0; i < objects; i++) {
      num *= BigInt(boxes - i);
    }
    const den = bigIntPow(BigInt(boxes), objects);
    const g = gcdBigInt(num, den);
    const rNum = num / g;
    const rDen = den / g;
    // Scale to 1e12 precision in BigInt so float conversion never overflows
    const scaled = Number((rNum * 1_000_000_000_000n) / rDen) / 1e12;
    return { num: rNum, den: rDen, decimal: scaled };
  }
  // For huge n > 1000 and n <= m, product of (1 - i/m) in log space converges quickly to 0
  let logProb = 0;
  for (let i = 1; i < objects; i++) {
    logProb += Math.log1p(-i / boxes);
    if (logProb < -70) return { num: 0n, den: 1n, decimal: 0 };
  }
  return { num: 0n, den: 1n, decimal: Math.exp(logProb) };
}

export function analyzePigeonhole(
  objects: number,
  boxes: number
): PigeonholeAnalysis {
  const valid = validatePigeonhole(objects, boxes);
  if (!valid.ok) {
    throw new RangeError(valid.error);
  }
  const canAnimate =
    objects <= PIGEONHOLE_LIMITS.maxAnimatedObjects &&
    boxes <= PIGEONHOLE_LIMITS.maxAnimatedBoxes;
  const collisionGuaranteed = objects > boxes;
  const ratio = exactNoCollisionRatio(objects, boxes);

  return {
    objects,
    boxes,
    collisionGuaranteed,
    canAnimate,
    noCollisionNum: ratio.num,
    noCollisionDen: ratio.den,
    noCollisionProbability: ratio.decimal,
    collisionProbability: 1 - ratio.decimal,
  };
}

export function runPigeonholeTrial(
  objects: number,
  boxes: number,
  strategy: PlacementStrategy,
  customAssignments?: number[],
  rng: () => number = Math.random
): PigeonholeTrialResult {
  const valid = validatePigeonhole(objects, boxes);
  if (!valid.ok) throw new RangeError(valid.error);

  const boxCounts = new Array<number>(boxes).fill(0);
  const placements: PigeonholePlacementStep[] = [];
  let firstCollisionBox: number | null = null;
  let firstCollisionStep: number | null = null;

  for (let i = 0; i < objects; i++) {
    let boxIndex: number;
    if (strategy === 'sequential') {
      boxIndex = i % boxes;
    } else if (strategy === 'custom' && customAssignments && customAssignments[i] !== undefined) {
      const assigned = customAssignments[i]!;
      if (!Number.isInteger(assigned) || assigned < 0 || assigned >= boxes) {
        throw new RangeError(`Custom assignment ${assigned} out of range [0, ${boxes - 1}]`);
      }
      boxIndex = assigned;
    } else {
      boxIndex = Math.floor(rng() * boxes);
    }

    const nextCount = (boxCounts[boxIndex] ?? 0) + 1;
    boxCounts[boxIndex] = nextCount;
    const causedCollision = nextCount === 2 && firstCollisionBox === null;
    if (causedCollision) {
      firstCollisionBox = boxIndex;
      firstCollisionStep = i + 1;
    }

    placements.push({
      objectIndex: i,
      boxIndex,
      boxCountAfter: nextCount,
      causedCollision,
    });
  }

  let maxOccupancy = 0;
  for (const c of boxCounts) {
    if (c > maxOccupancy) maxOccupancy = c;
  }

  return {
    objects,
    boxes,
    strategy,
    placements,
    boxCounts,
    firstCollisionBox,
    firstCollisionStep,
    hasCollision: firstCollisionBox !== null,
    maxOccupancy,
    averageOccupancy: objects / boxes,
  };
}
