import type { ValidationResult } from '@/lib/types/trace';
import { factorial, validateInt } from './core';

export const DERANGEMENT_LIMITS = {
  maxEnumerateN: 8,
  maxFormulaN: 170,
} as const;

export interface DerangementTerm {
  k: number;
  sign: 1 | -1;
  termValue: bigint; // (-1)^k * n! / k!
  runningSum: bigint;
}

export interface DerangementPermutationRecord {
  permutation: number[];
  fixedPoints: number[]; // 1-based positions where perm[i] === i + 1
  isDerangement: boolean;
}

export interface DerangementAnalysis {
  n: number;
  canEnumerate: boolean;
  totalPermutations: bigint;
  countByIE: bigint;
  countByRecurrence: bigint;
  approxNearestInt: bigint;
  terms: DerangementTerm[];
  recurrenceChain: Array<{ k: number; value: bigint }>;
}

export function validateDerangements(n: number): ValidationResult<number> {
  return validateInt(n, 'n', 0, DERANGEMENT_LIMITS.maxFormulaN);
}

/**
 * Exact D(n) via inclusion-exclusion:
 * D(n) = sum_{k=0}^{n} (-1)^k * (n! / k!)
 */
export function derangementCountIE(n: number): bigint {
  const valid = validateDerangements(n);
  if (!valid.ok) throw new RangeError(valid.error);
  if (n === 0) return 1n;
  if (n === 1) return 0n;

  const nFact = factorial(n);
  let kFact = 1n;
  let sum = nFact; // k = 0 term is +n!
  for (let k = 1; k <= n; k++) {
    kFact *= BigInt(k);
    const term = nFact / kFact;
    if (k % 2 === 1) sum -= term;
    else sum += term;
  }
  return sum;
}

/**
 * Exact D(n) via recurrence:
 * D(0) = 1, D(1) = 0, D(n) = (n - 1) * (D(n - 1) + D(n - 2))
 */
export function derangementCountRecurrence(n: number): bigint {
  const valid = validateDerangements(n);
  if (!valid.ok) throw new RangeError(valid.error);
  if (n === 0) return 1n;
  if (n === 1) return 0n;

  let prev2 = 1n;
  let prev1 = 0n;
  for (let k = 2; k <= n; k++) {
    const curr = BigInt(k - 1) * (prev1 + prev2);
    prev2 = prev1;
    prev1 = curr;
  }
  return prev1;
}

/**
 * Exact rounded n!/e using high-precision integer expansion of 1/e.
 * For n >= 1, D(n) = round(n!/e) = floor((n! + 1)/e) or nearest integer to n!/e.
 * We compute sum_{k=0}^{N} (-1)^k / k! scaled by 10^400? Better: for n >= 1,
 * |D(n) - n!/e| < 1/(n+1)! <= 1/2 (and for n >= 1, D(n) = floor(n!/e + 1/2)),
 * and in fact D(n) = round(n!/e) for all n >= 1! Wait: let's compute n!/e independently
 * using a 350-digit scaled fixed-point 1/e = sum_{k=0}^{220} (-1)^k * 10^350 / k!
 * so we NEVER just return D(n) as the approximation — we actually compute round(n!/e).
 */
const INV_E_SCALE_DIGITS = 360;
let cachedScaledInvE: bigint | null = null;

function getScaledInvE(): bigint {
  if (cachedScaledInvE !== null) return cachedScaledInvE;
  const scale = 10n ** BigInt(INV_E_SCALE_DIGITS);
  let term = scale;
  let sum = term; // k = 0
  for (let k = 1; k <= 220; k++) {
    term = term / BigInt(k);
    if (k % 2 === 1) sum -= term;
    else sum += term;
  }
  cachedScaledInvE = sum;
  return sum;
}

export function derangementApprox(n: number): bigint {
  const valid = validateDerangements(n);
  if (!valid.ok) throw new RangeError(valid.error);
  const scale = 10n ** BigInt(INV_E_SCALE_DIGITS);
  const scaledInvE = getScaledInvE();
  const nFact = factorial(n);
  const scaledProduct = nFact * scaledInvE;
  // Round half-up: (scaledProduct + scale / 2n) / scale
  return (scaledProduct + scale / 2n) / scale;
}

export function analyzeDerangements(n: number): DerangementAnalysis {
  const valid = validateDerangements(n);
  if (!valid.ok) throw new RangeError(valid.error);

  const nFact = factorial(n);
  const terms: DerangementTerm[] = [];
  let kFact = 1n;
  let runningSum = 0n;

  for (let k = 0; k <= n; k++) {
    if (k > 0) kFact *= BigInt(k);
    const sign: 1 | -1 = k % 2 === 0 ? 1 : -1;
    const termMag = nFact / kFact;
    const termValue = sign === 1 ? termMag : -termMag;
    runningSum += termValue;
    terms.push({ k, sign, termValue, runningSum });
  }

  const recurrenceChain: Array<{ k: number; value: bigint }> = [];
  let prev2 = 1n;
  let prev1 = 0n;
  recurrenceChain.push({ k: 0, value: prev2 });
  if (n >= 1) recurrenceChain.push({ k: 1, value: prev1 });
  for (let k = 2; k <= n; k++) {
    const curr = BigInt(k - 1) * (prev1 + prev2);
    recurrenceChain.push({ k, value: curr });
    prev2 = prev1;
    prev1 = curr;
  }

  return {
    n,
    canEnumerate: n >= 2 && n <= DERANGEMENT_LIMITS.maxEnumerateN,
    totalPermutations: nFact,
    countByIE: runningSum,
    countByRecurrence: n === 0 ? 1n : n === 1 ? 0n : prev1,
    approxNearestInt: derangementApprox(n),
    terms,
    recurrenceChain,
  };
}

export function evaluatePermutationFixedPoints(
  perm: number[]
): DerangementPermutationRecord {
  const fixedPoints: number[] = [];
  for (let i = 0; i < perm.length; i++) {
    if (perm[i] === i + 1) {
      fixedPoints.push(i + 1);
    }
  }
  return {
    permutation: perm.slice(),
    fixedPoints,
    isDerangement: fixedPoints.length === 0,
  };
}

/**
 * Generates permutations of [1..n] in lexicographical order, invoking `onBatch`
 * for chunks so the UI/worker can stream and pause cleanly.
 */
export function* generatePermutationsBatched(
  n: number,
  batchSize = 250
): Generator<DerangementPermutationRecord[], void, unknown> {
  const check = validateInt(n, 'n', 1, DERANGEMENT_LIMITS.maxEnumerateN);
  if (!check.ok) throw new RangeError(check.error);

  const arr = Array.from({ length: n }, (_, i) => i + 1);
  let batch: DerangementPermutationRecord[] = [];

  const nextLex = (a: number[]): boolean => {
    let i = a.length - 2;
    while (i >= 0 && a[i]! >= a[i + 1]!) i--;
    if (i < 0) return false;
    let j = a.length - 1;
    while (a[j]! <= a[i]!) j--;
    const tmp = a[i]!;
    a[i] = a[j]!;
    a[j] = tmp;
    let left = i + 1;
    let right = a.length - 1;
    while (left < right) {
      const t = a[left]!;
      a[left] = a[right]!;
      a[right] = t;
      left++;
      right--;
    }
    return true;
  };

  do {
    batch.push(evaluatePermutationFixedPoints(arr));
    if (batch.length >= batchSize) {
      yield batch;
      batch = [];
    }
  } while (nextLex(arr));

  if (batch.length > 0) {
    yield batch;
  }
}
