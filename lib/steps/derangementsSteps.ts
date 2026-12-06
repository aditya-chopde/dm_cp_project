import type { Trace } from '@/lib/types/trace';
import { formatBigInt } from '@/lib/math/core';
import { analyzeDerangements } from '@/lib/math/derangements';

export interface DerangementsStepState {
  n: number;
  currentK: number;
  runningSum: string;
  termValue: string;
  finalCount: string;
  approxCount: string;
  canEnumerate: boolean;
}

export function buildDerangementsTrace(
  n: number
): Trace<DerangementsStepState> {
  const analysis = analyzeDerangements(n);

  const steps: Trace<DerangementsStepState> = [
    {
      id: 'der-init',
      title: `Apply Inclusion–Exclusion for D(${n})`,
      explanation: `Out of ${formatBigInt(analysis.totalPermutations)} total permutations of ${n} elements, subtract permutations fixing at least 1 position, add back those fixing at least 2, and continue with alternating signs.`,
      latex: `D(${n}) = \\sum_{k=0}^{${n}} (-1)^k \\frac{${n}!}{k!}`,
      highlight: ['n'],
      state: {
        n,
        currentK: -1,
        runningSum: '0',
        termValue: '0',
        finalCount: formatBigInt(analysis.countByIE),
        approxCount: formatBigInt(analysis.approxNearestInt),
        canEnumerate: analysis.canEnumerate,
      },
    },
  ];

  // For very large n (> 16), group middle terms into start + summary + end so the trace stays concise
  const termsToShow =
    analysis.terms.length <= 15
      ? analysis.terms
      : [
          ...analysis.terms.slice(0, 6),
          ...analysis.terms.slice(analysis.terms.length - 4),
        ];

  for (const term of termsToShow) {
    const signStr = term.sign === 1 ? '+' : '-';
    const absTerm = term.termValue < 0n ? -term.termValue : term.termValue;
    steps.push({
      id: `der-k-${term.k}`,
      title: `k = ${term.k}: ${term.sign === 1 ? 'add' : 'subtract'} C(${n},${term.k})(${n - term.k})!`,
      explanation:
        term.k === 0
          ? `Start with all ${n}! = ${formatBigInt(absTerm)} permutations.`
          : `Permutations fixing at least ${term.k} specific elements contribute ${signStr}${formatBigInt(absTerm)}. Running sum = ${formatBigInt(term.runningSum)}.`,
      latex: `(-1)^{${term.k}}\\frac{${n}!}{${term.k}!} = ${signStr}${absTerm.toString()}`,
      highlight: [`k=${term.k}`],
      state: {
        n,
        currentK: term.k,
        runningSum: formatBigInt(term.runningSum),
        termValue: `${signStr}${formatBigInt(absTerm)}`,
        finalCount: formatBigInt(analysis.countByIE),
        approxCount: formatBigInt(analysis.approxNearestInt),
        canEnumerate: analysis.canEnumerate,
      },
    });
  }

  steps.push({
    id: 'der-verdict',
    title: `D(${n}) = ${formatBigInt(analysis.countByIE)}`,
    explanation: `Both the alternating inclusion–exclusion sum and the recurrence D(n) = (n - 1)(D(n - 1) + D(n - 2)) produce ${formatBigInt(analysis.countByIE)}. Rounded n!/e gives ${formatBigInt(analysis.approxNearestInt)}.`,
    latex: `D(${n}) = ${analysis.countByIE.toString()}`,
    highlight: ['D(n)'],
    state: {
      n,
      currentK: n,
      runningSum: formatBigInt(analysis.countByIE),
      termValue: '0',
      finalCount: formatBigInt(analysis.countByIE),
      approxCount: formatBigInt(analysis.approxNearestInt),
      canEnumerate: analysis.canEnumerate,
    },
    verdict: 'guaranteed',
  });

  return steps;
}
