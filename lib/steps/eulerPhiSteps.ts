import type { Trace } from '@/lib/types/trace';
import { analyzeEulerPhi } from '@/lib/math/eulerPhi';

export interface EulerPhiStepState {
  n: number;
  currentPrime: number | null;
  runningPhi: number;
  finalPhi: number;
  coprimeHighlight: number[];
}

export function buildEulerPhiTrace(n: number): Trace<EulerPhiStepState> {
  const analysis = analyzeEulerPhi(n);
  const coprimeHighlight = analysis.coprimeNumbers ?? [];

  if (n === 1) {
    return [
      {
        id: 'phi-one',
        title: 'Base case n = 1',
        explanation: 'By definition, gcd(1, 1) = 1, so φ(1) = 1.',
        latex: '\\varphi(1) = 1',
        highlight: ['n = 1'],
        state: {
          n: 1,
          currentPrime: null,
          runningPhi: 1,
          finalPhi: 1,
          coprimeHighlight: [1],
        },
        verdict: 'guaranteed',
      },
    ];
  }

  const factorStr = analysis.factors
    .map((f) => (f.exponent === 1 ? `${f.prime}` : `${f.prime}^{${f.exponent}}`))
    .join(' \\cdot ');

  const steps: Trace<EulerPhiStepState> = [
    {
      id: 'phi-factor',
      title: `Prime factorize n = ${n}`,
      explanation: `Write ${n} as a product of prime powers so we can apply Euler's multiplicative product formula without floating-point rounding.`,
      latex: `${n} = ${factorStr}`,
      highlight: analysis.factors.map((f) => `p=${f.prime}`),
      state: {
        n,
        currentPrime: null,
        runningPhi: n,
        finalPhi: analysis.phi,
        coprimeHighlight,
      },
    },
  ];

  for (const step of analysis.productSteps) {
    steps.push({
      id: `phi-prime-${step.prime}`,
      title: `Apply prime factor p = ${step.prime}`,
      explanation: `Divide ${step.valueBefore} by ${step.prime} and multiply by (${step.prime} - 1) = ${step.prime - 1}, removing multiples of ${step.prime}. Running φ = ${step.valueAfter}.`,
      latex: `${step.valueBefore} \\cdot \\left(1 - \\frac{1}{${step.prime}}\\right) = \\frac{${step.valueBefore}}{${step.prime}} \\cdot ${step.prime - 1} = ${step.valueAfter}`,
      highlight: [`p=${step.prime}`],
      state: {
        n,
        currentPrime: step.prime,
        runningPhi: step.valueAfter,
        finalPhi: analysis.phi,
        coprimeHighlight,
      },
    });
  }

  steps.push({
    id: 'phi-verdict',
    title: `φ(${n}) = ${analysis.phi}`,
    explanation:
      analysis.coprimeNumbers !== null
        ? `Product formula gives φ(${n}) = ${analysis.phi}, matching the direct count of ${analysis.coprimeNumbers.length} integers in 1..${n} with gcd(k, ${n}) = 1.`
        : `Exact integer arithmetic yields φ(${n}) = ${analysis.phi}.`,
    latex: `\\varphi(${n}) = ${analysis.phi}`,
    highlight: ['phi(n)'],
    state: {
      n,
      currentPrime: null,
      runningPhi: analysis.phi,
      finalPhi: analysis.phi,
      coprimeHighlight,
    },
    verdict: 'guaranteed',
  });

  return steps;
}
