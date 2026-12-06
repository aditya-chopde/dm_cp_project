import { describe, expect, it } from 'vitest';
import {
  analyzeEulerPhi,
  computeEulerPhiValue,
  inspectCoprimeEuclidean,
} from '@/lib/math/eulerPhi';
import {
  analyzePrimeCounting,
  sievePrimes,
  trialDivisionCount,
} from '@/lib/math/primeCounting';

describe("Euler's Phi Function and Prime Counting", () => {
  it('computes known phi values and verifies divisor-sum identity sum_{d|n} phi(d) = n', () => {
    expect(computeEulerPhiValue(1)).toBe(1);
    expect(computeEulerPhiValue(12)).toBe(4);
    expect(computeEulerPhiValue(13)).toBe(12);
    expect(computeEulerPhiValue(36)).toBe(12);
    expect(computeEulerPhiValue(97)).toBe(96);

    for (const n of [1, 6, 12, 36, 60, 105, 360]) {
      const a = analyzeEulerPhi(n);
      expect(a.divisorSumCheck).toBe(n);
      if (a.coprimeNumbers) {
        expect(a.coprimeNumbers.length).toBe(a.phi);
      }
    }

    const euclid = inspectCoprimeEuclidean(5, 12);
    expect(euclid.coprime).toBe(true);
    expect(euclid.gcd).toBe(1);
    expect(euclid.steps.length).toBeGreaterThan(0);
  });

  it('computes pi(100) = 25, pi(1000) = 168, and matches trial division up to 10^4', () => {
    expect(sievePrimes(100).length).toBe(25);
    expect(sievePrimes(1000).length).toBe(168);

    const a10k = analyzePrimeCounting(10_000);
    expect(a10k.piN).toBe(1229);
    expect(a10k.trialDivisionPi).toBe(1229);
    expect(trialDivisionCount(100)).toBe(25);

    const a30 = analyzePrimeCounting(30);
    expect(a30.passes[0]!.startMultiple).toBe(4);
    expect(a30.passes[1]!.startMultiple).toBe(9);
    expect(a30.passes[2]!.startMultiple).toBe(25);
  });
});
