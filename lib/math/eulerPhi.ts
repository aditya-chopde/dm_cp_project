import type { ValidationResult } from '@/lib/types/trace';
import {
  gcd,
  gcdWithSteps,
  primeFactorize,
  validateInt,
  type EuclideanStep,
  type PrimeFactor,
} from './core';

export const EULER_PHI_LIMITS = {
  maxVisualN: 500,
  maxFactorN: 1_000_000_000_000,
} as const;

export interface PhiProductStep {
  prime: number;
  exponent: number;
  valueBefore: number;
  valueAfter: number; // valueBefore / prime * (prime - 1)
  primePowerContribution: number; // p^k - p^(k-1)
}

export interface EulerPhiAnalysis {
  n: number;
  canVisualizeGrid: boolean;
  phi: number;
  factors: PrimeFactor[];
  productSteps: PhiProductStep[];
  specialCase: 'one' | 'prime' | 'prime-power' | 'composite';
  coprimeNumbers: number[] | null;
  divisorSumCheck: number | null; // sum_{d|n} phi(d) verified for moderate n
}

export function validateEulerPhi(n: number): ValidationResult<number> {
  return validateInt(n, 'n', 1, EULER_PHI_LIMITS.maxFactorN);
}

/**
 * Computes phi(n) via prime factorization using exact integer division/multiplication.
 * Avoids floating-point rounding completely.
 */
export function computeEulerPhiValue(n: number): number {
  const valid = validateEulerPhi(n);
  if (!valid.ok) throw new RangeError(valid.error);
  if (n === 1) return 1;

  const factors = primeFactorize(n);
  let result = n;
  for (const { prime } of factors) {
    result = Math.floor(result / prime) * (prime - 1);
  }
  return result;
}

export function analyzeEulerPhi(n: number): EulerPhiAnalysis {
  const valid = validateEulerPhi(n);
  if (!valid.ok) throw new RangeError(valid.error);

  const canVisualizeGrid = n <= EULER_PHI_LIMITS.maxVisualN;
  const factors = primeFactorize(n);
  const productSteps: PhiProductStep[] = [];

  let running = n;
  for (const { prime, exponent } of factors) {
    const before = running;
    const after = Math.floor(before / prime) * (prime - 1);
    const pkMinus1 = Math.pow(prime, exponent - 1);
    const primePowerContribution = pkMinus1 * (prime - 1);
    productSteps.push({
      prime,
      exponent,
      valueBefore: before,
      valueAfter: after,
      primePowerContribution,
    });
    running = after;
  }

  let specialCase: EulerPhiAnalysis['specialCase'] = 'composite';
  if (n === 1) specialCase = 'one';
  else if (factors.length === 1 && factors[0]!.exponent === 1) specialCase = 'prime';
  else if (factors.length === 1) specialCase = 'prime-power';

  let coprimeNumbers: number[] | null = null;
  if (canVisualizeGrid) {
    coprimeNumbers = [];
    for (let k = 1; k <= n; k++) {
      if (gcd(k, n) === 1) coprimeNumbers.push(k);
    }
  }

  let divisorSumCheck: number | null = null;
  if (n <= 10_000) {
    let sum = 0;
    for (let d = 1; d * d <= n; d++) {
      if (n % d === 0) {
        sum += computeEulerPhiValue(d);
        const other = Math.floor(n / d);
        if (other !== d) sum += computeEulerPhiValue(other);
      }
    }
    divisorSumCheck = sum;
  }

  return {
    n,
    canVisualizeGrid,
    phi: running,
    factors,
    productSteps,
    specialCase,
    coprimeNumbers,
    divisorSumCheck,
  };
}

export function inspectCoprimeEuclidean(
  k: number,
  n: number
): { k: number; n: number; gcd: number; coprime: boolean; steps: EuclideanStep[] } {
  const res = gcdWithSteps(n, k);
  return {
    k,
    n,
    gcd: res.gcd,
    coprime: res.gcd === 1,
    steps: res.steps,
  };
}
