import type { ValidationResult } from '@/lib/types/trace';
import { bigIntPow, factorial, nCr, validateInt } from './core';

export const ONTO_LIMITS = {
  maxInteractiveDomain: 7,
  maxInteractiveCodomain: 6,
  maxFormulaN: 50,
  maxFormulaM: 50,
  maxEnumerateTotalFunctions: 50_000,
} as const;

export interface OntoTerm {
  k: number;
  sign: 1 | -1;
  chooseK: bigint;
  remainingPow: bigint;
  termValue: bigint;
  runningSum: bigint;
  interpretation: string;
}

export interface OntoAnalysis {
  n: number;
  m: number;
  totalFunctions: bigint;
  surjectionCount: bigint;
  stirlingSecondKind: bigint;
  terms: OntoTerm[];
  canEnumerate: boolean;
  zeroReason: string | null;
}

export interface MappingDiagnostic {
  isFunction: boolean;
  isInjective: boolean;
  isSurjective: boolean;
  isBijective: boolean;
  unmappedDomainElements: number[]; // 1-based
  multiMappedDomainElements: number[]; // 1-based
  collidingCodomainElements: Array<{ codomain: number; domainSources: number[] }>;
  uncoveredCodomainElements: number[]; // 1-based
}

export function validateOntoInputs(
  n: number,
  m: number,
  interactiveMode = true
): ValidationResult<{ n: number; m: number }> {
  const nMax = interactiveMode
    ? ONTO_LIMITS.maxInteractiveDomain
    : ONTO_LIMITS.maxFormulaN;
  const mMax = interactiveMode
    ? ONTO_LIMITS.maxInteractiveCodomain
    : ONTO_LIMITS.maxFormulaM;

  const nCheck = validateInt(n, 'Domain size (n)', 1, nMax);
  if (!nCheck.ok) return { ok: false, error: nCheck.error };

  const mCheck = validateInt(m, 'Codomain size (m)', 1, mMax);
  if (!mCheck.ok) return { ok: false, error: mCheck.error };

  return { ok: true, value: { n, m } };
}

/**
 * Computes Stirling number of the second kind S(n, m) using DP with BigInt.
 */
export function stirlingSecondKind(n: number, m: number): bigint {
  if (n < 0 || m < 0) throw new RangeError('n and m must be non-negative');
  if (n === 0 && m === 0) return 1n;
  if (n === 0 || m === 0 || m > n) return 0n;
  if (m === 1 || m === n) return 1n;

  const dp = new Array<bigint>(m + 1).fill(0n);
  dp[0] = 1n;
  for (let i = 1; i <= n; i++) {
    for (let j = Math.min(i, m); j >= 1; j--) {
      dp[j] = BigInt(j) * dp[j]! + dp[j - 1]!;
    }
    dp[0] = 0n;
  }
  return dp[m]!;
}

/**
 * Exact count of onto functions (surjections) from an n-element domain to an m-element codomain:
 * sum_{k=0}^{m} (-1)^k * C(m, k) * (m - k)^n  (equals m! * S(n, m))
 */
export function countOntoFunctions(n: number, m: number): bigint {
  const valid = validateOntoInputs(n, m, false);
  if (!valid.ok) throw new RangeError(valid.error);

  if (n < m) return 0n;
  let sum = 0n;
  for (let k = 0; k <= m; k++) {
    const sign = k % 2 === 0 ? 1n : -1n;
    const choose = nCr(m, k);
    const pow = bigIntPow(BigInt(m - k), n);
    sum += sign * choose * pow;
  }
  return sum;
}

export function analyzeOntoFunctions(
  n: number,
  m: number,
  interactiveMode = true
): OntoAnalysis {
  const valid = validateOntoInputs(n, m, interactiveMode);
  if (!valid.ok) throw new RangeError(valid.error);

  const totalFunctions = bigIntPow(BigInt(m), n);
  const terms: OntoTerm[] = [];
  let runningSum = 0n;

  for (let k = 0; k <= m; k++) {
    const sign: 1 | -1 = k % 2 === 0 ? 1 : -1;
    const chooseK = nCr(m, k);
    const remainingPow = bigIntPow(BigInt(m - k), n);
    const mag = chooseK * remainingPow;
    const termValue = sign === 1 ? mag : -mag;
    runningSum += termValue;
    terms.push({
      k,
      sign,
      chooseK,
      remainingPow,
      termValue,
      runningSum,
      interpretation:
        k === 0
          ? `All ${m}^${n} functions without avoiding any codomain element`
          : `Choose ${k} codomain element${k > 1 ? 's' : ''} to avoid, map n elements to the remaining ${m - k}`,
    });
  }

  const stirling = stirlingSecondKind(n, m);
  const byStirling = factorial(m) * stirling;
  if (n >= m && byStirling !== runningSum) {
    throw new Error('Internal consistency error between IE surjection sum and m!*S(n,m)');
  }

  return {
    n,
    m,
    totalFunctions,
    surjectionCount: n < m ? 0n : runningSum,
    stirlingSecondKind: stirling,
    terms,
    canEnumerate: totalFunctions <= BigInt(ONTO_LIMITS.maxEnumerateTotalFunctions),
    zeroReason:
      n < m
        ? `Because n = ${n} < m = ${m}, at most ${n} codomain elements can receive an image, leaving at least ${m - n} uncovered.`
        : null,
  };
}

/**
 * Analyzes an arbitrary bipartite relation `edges` (pairs of 1-based [domainIdx, codomainIdx]).
 */
export function analyzeMapping(
  n: number,
  m: number,
  edges: ReadonlyArray<readonly [number, number]>
): MappingDiagnostic {
  const domainImages = new Map<number, number[]>();
  const codomainSources = new Map<number, number[]>();

  for (let d = 1; d <= n; d++) domainImages.set(d, []);
  for (let c = 1; c <= m; c++) codomainSources.set(c, []);

  for (const [d, c] of edges) {
    const dList = domainImages.get(d);
    if (dList && !dList.includes(c)) dList.push(c);
    const cList = codomainSources.get(c);
    if (cList && !cList.includes(d)) cList.push(d);
  }

  const unmappedDomainElements: number[] = [];
  const multiMappedDomainElements: number[] = [];
  for (let d = 1; d <= n; d++) {
    const imgs = domainImages.get(d) ?? [];
    if (imgs.length === 0) unmappedDomainElements.push(d);
    else if (imgs.length > 1) multiMappedDomainElements.push(d);
  }

  const isFunction =
    unmappedDomainElements.length === 0 &&
    multiMappedDomainElements.length === 0;

  const collidingCodomainElements: Array<{
    codomain: number;
    domainSources: number[];
  }> = [];
  const uncoveredCodomainElements: number[] = [];

  for (let c = 1; c <= m; c++) {
    const srcs = codomainSources.get(c) ?? [];
    if (srcs.length === 0) uncoveredCodomainElements.push(c);
    else if (srcs.length > 1) {
      collidingCodomainElements.push({ codomain: c, domainSources: srcs });
    }
  }

  const isInjective = isFunction && collidingCodomainElements.length === 0;
  const isSurjective = isFunction && uncoveredCodomainElements.length === 0;
  const isBijective = isInjective && isSurjective;

  return {
    isFunction,
    isInjective,
    isSurjective,
    isBijective,
    unmappedDomainElements,
    multiMappedDomainElements,
    collidingCodomainElements,
    uncoveredCodomainElements,
  };
}

/**
 * Exhaustively enumerates all m^n functions when m^n <= 50,000 and counts surjections.
 */
export function enumerateSurjectionsCount(
  n: number,
  m: number
): { totalChecked: number; surjectiveCount: number } {
  const valid = validateOntoInputs(n, m, false);
  if (!valid.ok) throw new RangeError(valid.error);
  const total = bigIntPow(BigInt(m), n);
  if (total > BigInt(ONTO_LIMITS.maxEnumerateTotalFunctions)) {
    throw new RangeError(
      `Total functions ${total.toString()} exceeds enumeration limit ${ONTO_LIMITS.maxEnumerateTotalFunctions}.`
    );
  }

  const totalNum = Number(total);
  const mapping = new Array<number>(n).fill(0);
  const seen = new Uint8Array(m);
  let surjectiveCount = 0;

  for (let idx = 0; idx < totalNum; idx++) {
    seen.fill(0);
    let distinct = 0;
    for (let i = 0; i < n; i++) {
      const target = mapping[i]!;
      if (seen[target] === 0) {
        seen[target] = 1;
        distinct++;
      }
    }
    if (distinct === m) surjectiveCount++;

    // Increment base-m counter
    for (let pos = n - 1; pos >= 0; pos--) {
      if (mapping[pos]! + 1 < m) {
        mapping[pos] = mapping[pos]! + 1;
        break;
      }
      mapping[pos] = 0;
    }
  }

  return { totalChecked: totalNum, surjectiveCount };
}
