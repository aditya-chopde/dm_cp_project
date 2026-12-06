import type { ValidationResult } from '@/lib/types/trace';
import { validateInt } from './core';

export const PRIME_COUNTING_LIMITS = {
  maxAnimatedSieveN: 400,
  maxTrialDivisionVerifyN: 10_000,
  maxComputedN: 1_000_000,
} as const;

export interface SievePrimePass {
  prime: number;
  startMultiple: number; // p * p
  newlyCrossed: number[];
  alreadyCrossed: number[];
  runningPi: number;
}

export interface PrimeCountingAnalysis {
  n: number;
  canAnimateSieve: boolean;
  canVerifyTrialDivision: boolean;
  piN: number;
  primes: number[];
  compositesCount: number;
  passes: SievePrimePass[];
  trialDivisionPi: number | null;
  pntApprox: number; // n / ln(n)
  pntSeries: Array<{ x: number; piX: number; approx: number }>;
}

export function validatePrimeCounting(n: number): ValidationResult<number> {
  return validateInt(n, 'n', 2, PRIME_COUNTING_LIMITS.maxComputedN);
}

export function sievePrimes(n: number): number[] {
  const valid = validatePrimeCounting(n);
  if (!valid.ok) throw new RangeError(valid.error);

  const isComposite = new Uint8Array(n + 1);
  const limit = Math.floor(Math.sqrt(n));
  for (let p = 2; p <= limit; p++) {
    if (isComposite[p] === 0) {
      for (let m = p * p; m <= n; m += p) {
        isComposite[m] = 1;
      }
    }
  }
  const primes: number[] = [];
  for (let i = 2; i <= n; i++) {
    if (isComposite[i] === 0) primes.push(i);
  }
  return primes;
}

export function isPrimeTrial(k: number): boolean {
  if (k < 2) return false;
  if (k === 2) return true;
  if (k % 2 === 0) return false;
  for (let d = 3; d * d <= k; d += 2) {
    if (k % d === 0) return false;
  }
  return true;
}

export function trialDivisionCount(n: number): number {
  const valid = validateInt(
    n,
    'n',
    2,
    PRIME_COUNTING_LIMITS.maxTrialDivisionVerifyN
  );
  if (!valid.ok) throw new RangeError(valid.error);
  let count = 0;
  for (let k = 2; k <= n; k++) {
    if (isPrimeTrial(k)) count++;
  }
  return count;
}

export function analyzePrimeCounting(n: number): PrimeCountingAnalysis {
  const valid = validatePrimeCounting(n);
  if (!valid.ok) throw new RangeError(valid.error);

  const canAnimateSieve = n <= PRIME_COUNTING_LIMITS.maxAnimatedSieveN;
  const canVerifyTrialDivision =
    n <= PRIME_COUNTING_LIMITS.maxTrialDivisionVerifyN;

  const isComposite = new Uint8Array(n + 1);
  const passes: SievePrimePass[] = [];
  const limit = Math.floor(Math.sqrt(n));

  for (let p = 2; p <= limit; p++) {
    if (isComposite[p] === 0) {
      const newlyCrossed: number[] = [];
      const alreadyCrossed: number[] = [];
      for (let m = p * p; m <= n; m += p) {
        if (isComposite[m] === 0) {
          isComposite[m] = 1;
          if (canAnimateSieve) newlyCrossed.push(m);
        } else if (canAnimateSieve) {
          alreadyCrossed.push(m);
        }
      }
      if (canAnimateSieve) {
        let runningPi = 0;
        for (let i = 2; i <= n; i++) {
          if (isComposite[i] === 0) runningPi++;
        }
        passes.push({
          prime: p,
          startMultiple: p * p,
          newlyCrossed,
          alreadyCrossed,
          runningPi,
        });
      }
    }
  }

  const primes: number[] = [];
  for (let i = 2; i <= n; i++) {
    if (isComposite[i] === 0) primes.push(i);
  }

  // Build comparison curve points for pi(x) vs x / ln(x)
  const pntSeries: Array<{ x: number; piX: number; approx: number }> = [];
  const stepCount = Math.min(20, Math.max(5, Math.floor(n / 2)));
  let primeCursor = 0;
  for (let s = 1; s <= stepCount; s++) {
    const x = Math.max(2, Math.round((s * n) / stepCount));
    while (primeCursor < primes.length && primes[primeCursor]! <= x) {
      primeCursor++;
    }
    pntSeries.push({
      x,
      piX: primeCursor,
      approx: x / Math.log(x),
    });
  }

  const trialDivisionPi = canVerifyTrialDivision
    ? trialDivisionCount(n)
    : null;

  return {
    n,
    canAnimateSieve,
    canVerifyTrialDivision,
    piN: primes.length,
    primes,
    compositesCount: n - 1 - primes.length,
    passes,
    trialDivisionPi,
    pntApprox: n / Math.log(n),
    pntSeries,
  };
}
