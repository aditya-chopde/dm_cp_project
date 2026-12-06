import type { Trace } from '@/lib/types/trace';
import { formatBigInt } from '@/lib/math/core';
import { analyzeOntoFunctions } from '@/lib/math/ontoFunctions';

export interface OntoStepState {
  n: number;
  m: number;
  currentK: number;
  runningSum: string;
  finalCount: string;
  stirlingCount: string;
}

export function buildOntoFunctionsTrace(
  n: number,
  m: number,
  interactiveMode = true
): Trace<OntoStepState> {
  const analysis = analyzeOntoFunctions(n, m, interactiveMode);

  if (n < m) {
    return [
      {
        id: 'onto-compare',
        title: 'Compare domain size n and codomain size m',
        explanation: `We map n = ${n} domain elements to m = ${m} codomain elements.`,
        latex: `n = ${n} < m = ${m}`,
        highlight: ['n', 'm'],
        state: {
          n,
          m,
          currentK: -1,
          runningSum: '0',
          finalCount: '0',
          stirlingCount: '0',
        },
      },
      {
        id: 'onto-zero-verdict',
        title: 'Zero onto functions possible',
        explanation: analysis.zeroReason ?? 'No surjection exists when n < m.',
        latex: `n < m \\implies \\text{Surjections}(${n}, ${m}) = 0`,
        highlight: ['n < m'],
        state: {
          n,
          m,
          currentK: m,
          runningSum: '0',
          finalCount: '0',
          stirlingCount: '0',
        },
        verdict: 'guaranteed',
      },
    ];
  }

  const steps: Trace<OntoStepState> = [
    {
      id: 'onto-init',
      title: `Count surjections from ${n}-set onto ${m}-set`,
      explanation: `Begin with all ${m}^${n} = ${formatBigInt(analysis.totalFunctions)} total functions, then apply Inclusion–Exclusion by avoiding subsets of k codomain elements.`,
      latex: `\\sum_{k=0}^{${m}} (-1)^k \\binom{${m}}{k} (${m} - k)^{${n}}`,
      highlight: ['n', 'm'],
      state: {
        n,
        m,
        currentK: -1,
        runningSum: '0',
        finalCount: formatBigInt(analysis.surjectionCount),
        stirlingCount: formatBigInt(analysis.stirlingSecondKind),
      },
    },
  ];

  for (const term of analysis.terms) {
    const signStr = term.sign === 1 ? '+' : '-';
    const absTerm = term.termValue < 0n ? -term.termValue : term.termValue;
    steps.push({
      id: `onto-k-${term.k}`,
      title: `k = ${term.k}: avoid ${term.k} codomain element${term.k === 1 ? '' : 's'}`,
      explanation: `${term.interpretation}. Term = ${signStr}${formatBigInt(absTerm)}, running sum = ${formatBigInt(term.runningSum)}.`,
      latex: `(-1)^{${term.k}}\\binom{${m}}{${term.k}}(${m - term.k})^{${n}} = ${signStr}${absTerm.toString()}`,
      highlight: [`k=${term.k}`],
      state: {
        n,
        m,
        currentK: term.k,
        runningSum: formatBigInt(term.runningSum),
        finalCount: formatBigInt(analysis.surjectionCount),
        stirlingCount: formatBigInt(analysis.stirlingSecondKind),
      },
    });
  }

  steps.push({
    id: 'onto-verdict',
    title: `Exact surjection count: ${formatBigInt(analysis.surjectionCount)}`,
    explanation: `The alternating sum equals ${m}! · S(${n}, ${m}) = ${formatBigInt(analysis.surjectionCount)} onto functions.`,
    latex: `${m}!\\,S(${n},${m}) = ${analysis.surjectionCount.toString()}`,
    highlight: ['S(n,m)'],
    state: {
      n,
      m,
      currentK: m,
      runningSum: formatBigInt(analysis.surjectionCount),
      finalCount: formatBigInt(analysis.surjectionCount),
      stirlingCount: formatBigInt(analysis.stirlingSecondKind),
    },
    verdict: 'guaranteed',
  });

  return steps;
}
