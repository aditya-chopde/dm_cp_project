import { describe, expect, it } from 'vitest';
import { validatePigeonhole } from '@/lib/math/pigeonhole';
import { validateGeneralizedPigeonhole } from '@/lib/math/generalizedPigeonhole';
import { validateInclusionExclusion } from '@/lib/math/inclusionExclusion';
import { validateDerangements } from '@/lib/math/derangements';
import { validateOntoInputs } from '@/lib/math/ontoFunctions';
import { validateEulerPhi } from '@/lib/math/eulerPhi';
import { validatePrimeCounting } from '@/lib/math/primeCounting';
import { validateRamseyVertices } from '@/lib/math/ramsey';
import { validateMantelVertices } from '@/lib/math/mantel';
import { validateTuranParams } from '@/lib/math/turan';
import {
  parseSequenceInput,
  validateErdosSzekeresThreshold,
} from '@/lib/math/erdosSzekeres';

describe('Input validation across all modules', () => {
  it('rejects NaN, Infinity, negatives, floats, and over-limit inputs', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, -1, 2.5]) {
      expect(validatePigeonhole(bad, 5).ok).toBe(false);
      expect(validateGeneralizedPigeonhole(5, bad).ok).toBe(false);
      expect(validateDerangements(bad).ok).toBe(false);
      expect(validateOntoInputs(bad, 3).ok).toBe(false);
      expect(validateEulerPhi(bad).ok).toBe(false);
      expect(validatePrimeCounting(bad).ok).toBe(false);
      expect(validateRamseyVertices(bad).ok).toBe(false);
      expect(validateMantelVertices(bad).ok).toBe(false);
      expect(validateTuranParams(6, bad).ok).toBe(false);
      expect(validateErdosSzekeresThreshold(bad, 3).ok).toBe(false);
    }

    expect(validatePigeonhole(1_000_000_001, 2).ok).toBe(false);
    expect(validateDerangements(171).ok).toBe(false);
    expect(validateOntoInputs(8, 3, true).ok).toBe(false);
    expect(validateEulerPhi(1_000_000_000_001).ok).toBe(false);
    expect(validatePrimeCounting(1_000_001).ok).toBe(false);
    expect(validateRamseyVertices(9).ok).toBe(false);
    expect(validateMantelVertices(13).ok).toBe(false);
    expect(validateTuranParams(5, 6).ok).toBe(false);
    expect(
      parseSequenceInput(Array.from({ length: 41 }, (_, i) => i + 1).join(','))
        .ok
    ).toBe(false);
    expect(parseSequenceInput('1, abc, 3').ok).toBe(false);
  });

  it('rejects inconsistent Inclusion-Exclusion intersection constraints with specific message', () => {
    // |A ∩ B| > |A|
    const r1 = validateInclusionExclusion(2, { 1: 4, 2: 5, 3: 6 });
    expect(r1.ok).toBe(false);
    expect(r1.error).toMatch(/cannot exceed/);

    // Negative disjoint region: |A|=5, |B|=5, |C|=5, pairwise 4, triple 0 -> region A∩B∩C' = 4, wait:
    // A = 3, B = 3, C = 3, AB = 2, AC = 2, BC = 2, ABC = 0 -> A_only = 3 - 2 - 2 + 0 = -1
    const r2 = validateInclusionExclusion(3, {
      1: 3,
      2: 3,
      4: 3,
      3: 2,
      5: 2,
      6: 2,
      7: 0,
    });
    expect(r2.ok).toBe(false);
    expect(r2.error).toMatch(/negative/);
  });
});
