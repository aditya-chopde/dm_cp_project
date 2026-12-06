import type { ValidationResult } from '@/lib/types/trace';

export function validateInt(
  raw: number,
  name: string,
  min: number,
  max: number
): ValidationResult<number> {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return { ok: false, error: `${name} must be a finite number.` };
  }
  if (!Number.isInteger(raw)) {
    return { ok: false, error: `${name} must be an integer (received ${raw}).` };
  }
  if (raw < min || raw > max) {
    return {
      ok: false,
      error: `${name} must be between ${min} and ${max} (received ${raw}).`,
    };
  }
  return { ok: true, value: raw };
}

export function factorial(n: number): bigint {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError(`factorial requires a non-negative integer, got ${n}`);
  }
  let res = 1n;
  for (let i = 2n; i <= BigInt(n); i++) {
    res *= i;
  }
  return res;
}

export function nCr(n: number, k: number): bigint {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0) {
    throw new RangeError(`nCr requires integers with n >= 0, got (${n}, ${k})`);
  }
  if (k < 0 || k > n) return 0n;
  const r = Math.min(k, n - k);
  let num = 1n;
  let den = 1n;
  for (let i = 1; i <= r; i++) {
    num *= BigInt(n - r + i);
    den *= BigInt(i);
  }
  return num / den;
}

export function bigIntPow(base: bigint, exp: number): bigint {
  if (!Number.isInteger(exp) || exp < 0) {
    throw new RangeError(`bigIntPow requires non-negative integer exponent, got ${exp}`);
  }
  let result = 1n;
  let b = base;
  let e = exp;
  while (e > 0) {
    if (e % 2 === 1) result *= b;
    b *= b;
    e = Math.floor(e / 2);
  }
  return result;
}

export function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export interface EuclideanStep {
  a: number;
  b: number;
  quotient: number;
  remainder: number;
}

export function gcdWithSteps(a: number, b: number): {
  gcd: number;
  steps: EuclideanStep[];
} {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  const steps: EuclideanStep[] = [];
  while (y !== 0) {
    const quotient = Math.floor(x / y);
    const remainder = x % y;
    steps.push({ a: x, b: y, quotient, remainder });
    x = y;
    y = remainder;
  }
  return { gcd: x, steps };
}

export interface PrimeFactor {
  prime: number;
  exponent: number;
}

export function primeFactorize(n: number): PrimeFactor[] {
  if (!Number.isInteger(n) || n < 1 || n > 1_000_000_000_000) {
    throw new RangeError(`primeFactorize supports integers in [1, 1e12], got ${n}`);
  }
  if (n === 1) return [];
  const factors: PrimeFactor[] = [];
  let rem = n;

  let count2 = 0;
  while (rem % 2 === 0) {
    rem = Math.floor(rem / 2);
    count2++;
  }
  if (count2 > 0) factors.push({ prime: 2, exponent: count2 });

  let p = 3;
  while (p * p <= rem) {
    let count = 0;
    while (rem % p === 0) {
      rem = Math.floor(rem / p);
      count++;
    }
    if (count > 0) factors.push({ prime: p, exponent: count });
    p += 2;
  }
  if (rem > 1) {
    factors.push({ prime: rem, exponent: 1 });
  }
  return factors;
}

export function formatBigInt(val: bigint, maxDigits = 28): string {
  const s = val.toString();
  if (s.length <= maxDigits) {
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  const head = s.slice(0, 8);
  const tail = s.slice(-6);
  return `${head}…${tail} (${s.length} digits)`;
}
