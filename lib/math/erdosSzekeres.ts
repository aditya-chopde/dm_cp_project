import type { ValidationResult } from '@/lib/types/trace';
import { validateInt } from './core';

export const ERDOS_SZEKERES_LIMITS = {
  maxSequenceLength: 40,
  maxBruteForceVerifyLength: 16,
} as const;

export interface ErdosSzekeresLabelRow {
  index: number;
  value: number;
  inc: number;
  dec: number;
  pairKey: string;
}

export interface ErdosSzekeresDPStepInfo {
  i: number;
  value: number;
  incAfter: number;
  decAfter: number;
  incPrevIndex: number | null;
  decPrevIndex: number | null;
}

export interface ErdosSzekeresResult {
  sequence: number[];
  hasDuplicates: boolean;
  inc: number[];
  dec: number[];
  maxIncLength: number;
  maxDecLength: number;
  lisIndices: number[];
  lisValues: number[];
  ldsIndices: number[];
  ldsValues: number[];
  labels: ErdosSzekeresLabelRow[];
  allPairsDistinct: boolean;
  dpTraceInfo: ErdosSzekeresDPStepInfo[];
}

export interface ErdosSzekeresGuaranteeCheck {
  r: number;
  s: number;
  requiredLength: number; // (r - 1) * (s - 1) + 1
  actualLength: number;
  hasDuplicates: boolean;
  guaranteeApplies: boolean;
}

export function parseSequenceInput(raw: string): ValidationResult<number[]> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please enter at least one number.' };
  }
  const tokens = trimmed
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  if (tokens.length === 0) {
    return { ok: false, error: 'Please enter a comma-separated sequence of numbers.' };
  }
  if (tokens.length > ERDOS_SZEKERES_LIMITS.maxSequenceLength) {
    return {
      ok: false,
      error: `Sequence length ${tokens.length} exceeds the limit of ${ERDOS_SZEKERES_LIMITS.maxSequenceLength}.`,
    };
  }

  const nums: number[] = [];
  for (const tok of tokens) {
    const val = Number(tok);
    if (!Number.isFinite(val)) {
      return { ok: false, error: `Invalid number "${tok}" in sequence.` };
    }
    nums.push(val);
  }

  return { ok: true, value: nums };
}

export function validateErdosSzekeresThreshold(
  r: number,
  s: number
): ValidationResult<{ r: number; s: number }> {
  const rCheck = validateInt(r, 'r (increasing target)', 1, 20);
  if (!rCheck.ok) return { ok: false, error: rCheck.error };
  const sCheck = validateInt(s, 's (decreasing target)', 1, 20);
  if (!sCheck.ok) return { ok: false, error: sCheck.error };
  return { ok: true, value: { r, s } };
}

/**
 * Computes strictly increasing (LIS) and strictly decreasing (LDS) DP
 * in O(n^2) time, recording predecessor pointers and (inc[i], dec[i]) pairs.
 */
export function computeErdosSzekeresDP(
  sequence: ReadonlyArray<number>
): ErdosSzekeresResult {
  if (
    sequence.length === 0 ||
    sequence.length > ERDOS_SZEKERES_LIMITS.maxSequenceLength
  ) {
    throw new RangeError(
      `Sequence length must be in [1, ${ERDOS_SZEKERES_LIMITS.maxSequenceLength}].`
    );
  }
  for (const v of sequence) {
    if (!Number.isFinite(v)) {
      throw new RangeError('Sequence values must be finite numbers.');
    }
  }

  const n = sequence.length;
  const seenVals = new Set<number>();
  let hasDuplicates = false;
  for (const v of sequence) {
    if (seenVals.has(v)) hasDuplicates = true;
    seenVals.add(v);
  }

  const inc = new Array<number>(n).fill(1);
  const dec = new Array<number>(n).fill(1);
  const incPrev = new Array<number | null>(n).fill(null);
  const decPrev = new Array<number | null>(n).fill(null);
  const dpTraceInfo: ErdosSzekeresDPStepInfo[] = [];

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (sequence[j]! < sequence[i]! && inc[j]! + 1 > inc[i]!) {
        inc[i] = inc[j]! + 1;
        incPrev[i] = j;
      }
      if (sequence[j]! > sequence[i]! && dec[j]! + 1 > dec[i]!) {
        dec[i] = dec[j]! + 1;
        decPrev[i] = j;
      }
    }
    dpTraceInfo.push({
      i,
      value: sequence[i]!,
      incAfter: inc[i]!,
      decAfter: dec[i]!,
      incPrevIndex: incPrev[i]!,
      decPrevIndex: decPrev[i]!,
    });
  }

  let bestIncEnd = 0;
  let bestDecEnd = 0;
  for (let i = 1; i < n; i++) {
    if (inc[i]! > inc[bestIncEnd]!) bestIncEnd = i;
    if (dec[i]! > dec[bestDecEnd]!) bestDecEnd = i;
  }

  const lisIndices: number[] = [];
  let curInc: number | null = bestIncEnd;
  while (curInc !== null) {
    lisIndices.push(curInc);
    curInc = incPrev[curInc]!;
  }
  lisIndices.reverse();

  const ldsIndices: number[] = [];
  let curDec: number | null = bestDecEnd;
  while (curDec !== null) {
    ldsIndices.push(curDec);
    curDec = decPrev[curDec]!;
  }
  ldsIndices.reverse();

  const labels: ErdosSzekeresLabelRow[] = sequence.map((value, index) => ({
    index,
    value,
    inc: inc[index]!,
    dec: dec[index]!,
    pairKey: `(${inc[index]!}, ${dec[index]!})`,
  }));

  const pairSet = new Set(labels.map((l) => l.pairKey));

  return {
    sequence: sequence.slice(),
    hasDuplicates,
    inc,
    dec,
    maxIncLength: inc[bestIncEnd]!,
    maxDecLength: dec[bestDecEnd]!,
    lisIndices,
    lisValues: lisIndices.map((idx) => sequence[idx]!),
    ldsIndices,
    ldsValues: ldsIndices.map((idx) => sequence[idx]!),
    labels,
    allPairsDistinct: pairSet.size === n,
    dpTraceInfo,
  };
}

export function checkErdosSzekeresGuarantee(
  actualLength: number,
  hasDuplicates: boolean,
  r: number,
  s: number
): ErdosSzekeresGuaranteeCheck {
  const valid = validateErdosSzekeresThreshold(r, s);
  if (!valid.ok) throw new RangeError(valid.error);

  const requiredLength = (r - 1) * (s - 1) + 1;
  return {
    r,
    s,
    requiredLength,
    actualLength,
    hasDuplicates,
    guaranteeApplies: !hasDuplicates && actualLength >= requiredLength,
  };
}

/**
 * Brute-force verification of strictly increasing and strictly decreasing longest subsequences (n <= 16).
 */
export function bruteForceLisLds(
  sequence: ReadonlyArray<number>
): { maxInc: number; maxDec: number } {
  const n = sequence.length;
  if (n > ERDOS_SZEKERES_LIMITS.maxBruteForceVerifyLength) {
    throw new RangeError(
      `Brute-force check supports n <= ${ERDOS_SZEKERES_LIMITS.maxBruteForceVerifyLength}.`
    );
  }
  let maxInc = 0;
  let maxDec = 0;
  const total = 1 << n;
  for (let mask = 1; mask < total; mask++) {
    const sub: number[] = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) sub.push(sequence[i]!);
    }
    let isInc = true;
    let isDec = true;
    for (let k = 1; k < sub.length; k++) {
      if (sub[k]! <= sub[k - 1]!) isInc = false;
      if (sub[k]! >= sub[k - 1]!) isDec = false;
    }
    if (isInc && sub.length > maxInc) maxInc = sub.length;
    if (isDec && sub.length > maxDec) maxDec = sub.length;
  }
  return { maxInc, maxDec };
}
