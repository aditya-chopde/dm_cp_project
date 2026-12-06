import { describe, expect, it } from 'vitest';
import { buildPigeonholeTrace } from '@/lib/steps/pigeonholeSteps';
import { buildGeneralizedPigeonholeTrace } from '@/lib/steps/generalizedPigeonholeSteps';
import { buildInclusionExclusionTrace } from '@/lib/steps/inclusionExclusionSteps';
import { buildDerangementsTrace } from '@/lib/steps/derangementsSteps';
import { buildOntoFunctionsTrace } from '@/lib/steps/ontoFunctionsSteps';
import { buildEulerPhiTrace } from '@/lib/steps/eulerPhiSteps';
import { buildPrimeCountingTrace } from '@/lib/steps/primeCountingSteps';
import { buildRamseyTrace } from '@/lib/steps/ramseySteps';
import { buildMantelTrace } from '@/lib/steps/mantelSteps';
import { buildTuranTrace } from '@/lib/steps/turanSteps';
import { buildErdosSzekeresTrace } from '@/lib/steps/erdosSzekeresSteps';
import { k5TriangleFreeColoring } from '@/lib/math/ramsey';
import { buildExtremalBipartiteEdges } from '@/lib/math/mantel';
import type { Trace } from '@/lib/types/trace';

function assertTraceInvariants<S>(trace: Trace<S>, allowGuaranteed: boolean) {
  expect(trace.length).toBeGreaterThan(0);
  expect(trace[0]).toBeDefined();
  const last = trace[trace.length - 1]!;
  expect(last.verdict).toBeDefined();
  if (!allowGuaranteed) {
    for (const step of trace) {
      expect(step.verdict).not.toBe('guaranteed');
    }
  }
}

describe('Step trace invariants across all 11 modules', () => {
  it('enforces trace structure and precondition-backed guaranteed verdicts', () => {
    // Pigeonhole: n > m => guaranteed; n <= m => observed only
    assertTraceInvariants(buildPigeonholeTrace(13, 12), true);
    assertTraceInvariants(buildPigeonholeTrace(8, 10, 'random'), false);

    // Generalized Pigeonhole
    assertTraceInvariants(buildGeneralizedPigeonholeTrace(25, 6), true);

    // Inclusion-Exclusion
    assertTraceInvariants(
      buildInclusionExclusionTrace(2, { 1: 10, 2: 8, 3: 3 }),
      true
    );

    // Derangements
    assertTraceInvariants(buildDerangementsTrace(5), true);

    // Onto Functions
    assertTraceInvariants(buildOntoFunctionsTrace(4, 3), true);
    assertTraceInvariants(buildOntoFunctionsTrace(2, 4), true);

    // Euler Phi
    assertTraceInvariants(buildEulerPhiTrace(12), true);

    // Prime Counting
    assertTraceInvariants(buildPrimeCountingTrace(30), false);

    // Ramsey: K5 triangle-free -> NOT guaranteed; K6 fully colored -> guaranteed
    assertTraceInvariants(buildRamseyTrace(5, k5TriangleFreeColoring()), false);
    assertTraceInvariants(
      buildRamseyTrace(6, new Array(15).fill('red')),
      true
    );

    // Mantel: extremal bipartite -> NOT guaranteed; extra edge -> guaranteed
    const ext = buildExtremalBipartiteEdges(6).edges;
    assertTraceInvariants(buildMantelTrace(6, ext), false);
    assertTraceInvariants(
      buildMantelTrace(6, [...ext, { u: 0, v: 1 }]),
      true
    );

    // Turan
    assertTraceInvariants(buildTuranTrace(6, 3, ext), false);
    assertTraceInvariants(
      buildTuranTrace(6, 3, [...ext, { u: 0, v: 1 }]),
      true
    );

    // Erdos-Szekeres: distinct length 8 with r=3, s=3 -> guaranteed; duplicate sequence -> NOT guaranteed
    assertTraceInvariants(
      buildErdosSzekeresTrace([8, 3, 5, 7, 2, 6, 1, 4], 3, 3),
      true
    );
    assertTraceInvariants(
      buildErdosSzekeresTrace([4, 4, 2, 2, 1], 3, 3),
      false
    );
  });
});
