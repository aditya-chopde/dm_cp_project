import type { Trace } from '@/lib/types/trace';
import {
  solveInclusionExclusion,
  type IntersectionInputMap,
  type SetCount,
} from '@/lib/math/inclusionExclusion';

export interface InclusionExclusionStepState {
  setCount: SetCount;
  disjointRegions: Record<number, number>;
  activeTermMask: number | null;
  activeSign: 1 | -1 | null;
  runningTotal: number;
  termIndex: number; // -1 at start
  regionMultiplicities: Record<number, number>;
}

export function buildInclusionExclusionTrace(
  setCount: SetCount,
  intersections: IntersectionInputMap
): Trace<InclusionExclusionStepState> {
  const solved = solveInclusionExclusion(setCount, intersections);
  const masks = Object.keys(solved.disjointRegions).map(Number);

  const zeroMults: Record<number, number> = {};
  for (const m of masks) zeroMults[m] = 0;

  const steps: Trace<InclusionExclusionStepState> = [
    {
      id: 'ie-init',
      title: `Validate ${setCount}-set intersection cardinalities`,
      explanation: `All ${masks.length} disjoint regions are non-negative, so the diagram represents a valid finite universe. Begin with running sum 0.`,
      latex: `\\left|\\bigcup_{i=1}^{${setCount}} S_i\\right| = \\sum_{\\emptyset \\ne J} (-1)^{|J|-1} \\left|\\bigcap_{j\\in J} S_j\\right|`,
      highlight: ['J'],
      state: {
        setCount,
        disjointRegions: solved.disjointRegions,
        activeTermMask: null,
        activeSign: null,
        runningTotal: 0,
        termIndex: -1,
        regionMultiplicities: zeroMults,
      },
    },
  ];

  solved.terms.forEach((term, idx) => {
    const mults: Record<number, number> = {};
    for (const rMask of masks) {
      mults[rMask] = solved.regionMaskCoverageInTerms[rMask]?.[idx] ?? 0;
    }

    const opWord = term.sign === 1 ? 'Add' : 'Subtract';
    const parityNote =
      term.size === 1
        ? 'Single-set term (added once).'
        : term.sign === -1
          ? `${term.size}-way overlap was overcounted; subtract it.`
          : `${term.size}-way overlap was removed too many times; add it back.`;

    steps.push({
      id: `ie-term-${idx}`,
      title: `${opWord} ${term.label} = ${term.value}`,
      explanation: `${parityNote} Running sum becomes ${term.runningTotal}.`,
      latex: `S_{\\text{running}} = ${term.runningTotal}`,
      highlight: [term.label],
      state: {
        setCount,
        disjointRegions: solved.disjointRegions,
        activeTermMask: term.mask,
        activeSign: term.sign,
        runningTotal: term.runningTotal,
        termIndex: idx,
        regionMultiplicities: mults,
      },
    });
  });

  const finalMults: Record<number, number> = {};
  for (const m of masks) finalMults[m] = 1;

  steps.push({
    id: 'ie-verdict',
    title: `Union size confirmed: ${solved.unionSize}`,
    explanation: `Every non-empty disjoint region now has multiplicity exactly 1, and direct counting of the constructed universe gives ${solved.directUniverseCount}.`,
    latex: `\\left|\\bigcup_{i=1}^{${setCount}} S_i\\right| = ${solved.unionSize}`,
    highlight: ['union'],
    state: {
      setCount,
      disjointRegions: solved.disjointRegions,
      activeTermMask: null,
      activeSign: null,
      runningTotal: solved.unionSize,
      termIndex: solved.terms.length - 1,
      regionMultiplicities: finalMults,
    },
    verdict: 'guaranteed',
  });

  return steps;
}
