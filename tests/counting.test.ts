import { describe, expect, it } from 'vitest';
import {
  solveInclusionExclusion,
  type SetCount,
} from '@/lib/math/inclusionExclusion';
import {
  analyzeDerangements,
  derangementApprox,
  derangementCountIE,
  derangementCountRecurrence,
  generatePermutationsBatched,
} from '@/lib/math/derangements';
import {
  analyzeMapping,
  analyzeOntoFunctions,
  countOntoFunctions,
  enumerateSurjectionsCount,
  stirlingSecondKind,
} from '@/lib/math/ontoFunctions';
import { factorial } from '@/lib/math/core';

function buildConsistentIntersections(
  setCount: SetCount,
  disjointCounts: Record<number, number>
): Record<number, number> {
  const maxMask = (1 << setCount) - 1;
  const intersections: Record<number, number> = {};
  for (let mask = 1; mask <= maxMask; mask++) {
    let sum = 0;
    for (let r = 1; r <= maxMask; r++) {
      if ((r & mask) === mask) {
        sum += disjointCounts[r] ?? 0;
      }
    }
    intersections[mask] = sum;
  }
  return intersections;
}

describe('Inclusion-Exclusion, Derangements, and Onto Functions', () => {
  it('matches direct union count for random consistent 2, 3, and 4 set universes', () => {
    for (const setCount of [2, 3, 4] as const) {
      const maxMask = (1 << setCount) - 1;
      for (let trial = 0; trial < 10; trial++) {
        const disjoint: Record<number, number> = {};
        let expectedUnion = 0;
        for (let m = 1; m <= maxMask; m++) {
          const val = (m * 7 + trial * 13) % 11;
          disjoint[m] = val;
          expectedUnion += val;
        }
        const intersections = buildConsistentIntersections(setCount, disjoint);
        const res = solveInclusionExclusion(setCount, intersections);
        expect(res.unionSize).toBe(expectedUnion);
        expect(res.directUniverseCount).toBe(expectedUnion);
      }
    }
  });

  it('computes exact D(0..10), matches recurrence up to n = 50, and enumerates n <= 6', () => {
    const expected = [
      1n,
      0n,
      1n,
      2n,
      9n,
      44n,
      265n,
      1854n,
      14833n,
      133496n,
      1334961n,
    ];
    for (let n = 0; n <= 10; n++) {
      expect(derangementCountIE(n)).toBe(expected[n]);
      expect(derangementCountRecurrence(n)).toBe(expected[n]);
    }
    for (let n = 0; n <= 50; n++) {
      expect(derangementCountIE(n)).toBe(derangementCountRecurrence(n));
      if (n >= 1) {
        expect(derangementApprox(n)).toBe(derangementCountIE(n));
      }
    }

    // Enumerate n = 6 (720 permutations)
    let count6 = 0;
    for (const batch of generatePermutationsBatched(6, 100)) {
      for (const rec of batch) {
        if (rec.isDerangement) count6++;
      }
    }
    expect(BigInt(count6)).toBe(265n);
    expect(analyzeDerangements(12).countByIE).toBe(176214841n);
  });

  it('computes surjections S(4,3)*3! = 36, n < m -> 0, n = m -> n!, and enumerates small cases', () => {
    expect(stirlingSecondKind(4, 3) * factorial(3)).toBe(36n);
    expect(countOntoFunctions(4, 3)).toBe(36n);
    expect(countOntoFunctions(3, 5)).toBe(0n);
    expect(countOntoFunctions(5, 5)).toBe(factorial(5));

    const ontoCheck = enumerateSurjectionsCount(4, 3);
    expect(ontoCheck.totalChecked).toBe(81);
    expect(BigInt(ontoCheck.surjectiveCount)).toBe(countOntoFunctions(4, 3));
    expect(analyzeOntoFunctions(3, 4).zeroReason).toBeTruthy();

    const diag = analyzeMapping(3, 2, [
      [1, 1],
      [2, 2],
      [3, 1],
    ]);
    expect(diag.isFunction).toBe(true);
    expect(diag.isSurjective).toBe(true);
    expect(diag.isInjective).toBe(false);
    expect(diag.isBijective).toBe(false);
  });
});
