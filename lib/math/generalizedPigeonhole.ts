import type { ValidationResult } from '@/lib/types/trace';
import { validateInt } from './core';
import { PIGEONHOLE_LIMITS } from './pigeonhole';

export interface GeneralizedPigeonholeAnalysis {
  objects: number;
  boxes: number;
  ceilValue: number;
  floorValue: number;
  extraBoxesCount: number; // n mod m boxes reach ceil(n/m); if divisible, all m boxes reach n/m
  kValue: number; // largest k such that n > k*m (equals ceil(n/m) - 1)
  canAnimate: boolean;
  roundRobinDistribution: number[]; // box counts after balanced round-robin placement
}

export function validateGeneralizedPigeonhole(
  objects: number,
  boxes: number
): ValidationResult<{ objects: number; boxes: number }> {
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

export function analyzeGeneralizedPigeonhole(
  objects: number,
  boxes: number
): GeneralizedPigeonholeAnalysis {
  const valid = validateGeneralizedPigeonhole(objects, boxes);
  if (!valid.ok) throw new RangeError(valid.error);

  const floorValue = Math.floor(objects / boxes);
  const remainder = objects % boxes;
  const ceilValue = remainder === 0 ? floorValue : floorValue + 1;
  const extraBoxesCount = remainder === 0 ? boxes : remainder;
  const kValue = ceilValue - 1;
  const canAnimate =
    objects <= PIGEONHOLE_LIMITS.maxAnimatedObjects &&
    boxes <= PIGEONHOLE_LIMITS.maxAnimatedBoxes;

  const roundRobinDistribution: number[] = [];
  if (canAnimate) {
    for (let b = 0; b < boxes; b++) {
      roundRobinDistribution.push(b < remainder ? floorValue + 1 : floorValue);
    }
  }

  return {
    objects,
    boxes,
    ceilValue,
    floorValue,
    extraBoxesCount,
    kValue,
    canAnimate,
    roundRobinDistribution,
  };
}
