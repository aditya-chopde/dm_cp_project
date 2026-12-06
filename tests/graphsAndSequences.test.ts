import { describe, expect, it } from 'vitest';
import {
  findMonochromaticTriangles,
  k5TriangleFreeColoring,
  verifyK6Exhaustive,
} from '@/lib/math/ramsey';
import {
  analyzeMantelGraph,
  buildExtremalBipartiteEdges,
  mantelMaxEdges,
} from '@/lib/math/mantel';
import {
  analyzeTuranGraph,
  bruteForceMaxKrFreeEdges,
  buildTuranGraph,
  findCliquesOfSize,
} from '@/lib/math/turan';
import {
  bruteForceLisLds,
  checkErdosSzekeresGuarantee,
  computeErdosSzekeresDP,
} from '@/lib/math/erdosSzekeres';

describe('Ramsey, Mantel, Turan, and Erdos-Szekeres', () => {
  it('verifies K5 pentagon/pentagram coloring is triangle-free and all 32,768 K6 colorings fail', () => {
    const k5Colors = k5TriangleFreeColoring();
    expect(findMonochromaticTriangles(5, k5Colors)).toHaveLength(0);

    const k6 = verifyK6Exhaustive();
    expect(k6.totalColorings).toBe(32_768);
    expect(k6.triangleFreeCount).toBe(0);
  });

  it('verifies Mantel extremal bipartite graph and Turan edge counts against brute force (n <= 7)', () => {
    for (let n = 3; n <= 7; n++) {
      const extremal = buildExtremalBipartiteEdges(n);
      expect(extremal.edges.length).toBe(mantelMaxEdges(n));
      const mantelRes = analyzeMantelGraph(n, extremal.edges);
      expect(mantelRes.isTriangleFree).toBe(true);

      for (let r = 3; r <= n; r++) {
        const turan = buildTuranGraph(n, r);
        expect(findCliquesOfSize(n, turan.edges, r)).toHaveLength(0);
        const bruteMax = bruteForceMaxKrFreeEdges(n, r);
        expect(turan.exactEdgeCount).toBe(bruteMax);
        const tAnalysis = analyzeTuranGraph(n, r, turan.edges);
        expect(tAnalysis.isKrFree).toBe(true);
      }
    }
  });

  it('computes Erdos-Szekeres LIS/LDS on 8,3,5,7,2,6,1,4 and matches brute force', () => {
    const seq = [8, 3, 5, 7, 2, 6, 1, 4];
    const dp = computeErdosSzekeresDP(seq);
    expect(dp.maxIncLength).toBe(3);
    expect(dp.maxDecLength).toBe(4);
    expect(dp.allPairsDistinct).toBe(true);
    expect(dp.hasDuplicates).toBe(false);

    const check33 = checkErdosSzekeresGuarantee(seq.length, dp.hasDuplicates, 3, 3);
    expect(check33.requiredLength).toBe(5);
    expect(check33.guaranteeApplies).toBe(true);

    // Random sequences n <= 12 vs brute force
    for (let trial = 0; trial < 8; trial++) {
      const len = 6 + (trial % 6);
      const randSeq = Array.from({ length: len }, (_, i) => ((i * 17 + trial * 31) % 23) - 5);
      const res = computeErdosSzekeresDP(randSeq);
      const bf = bruteForceLisLds(randSeq);
      expect(res.maxIncLength).toBe(bf.maxInc);
      expect(res.maxDecLength).toBe(bf.maxDec);
    }
  });
});
