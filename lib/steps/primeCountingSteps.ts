import type { Trace } from '@/lib/types/trace';
import { analyzePrimeCounting } from '@/lib/math/primeCounting';

export interface PrimeCountingStepState {
  n: number;
  currentPrime: number | null;
  crossedOut: number[];
  newlyCrossed: number[];
  runningPi: number;
  canAnimateSieve: boolean;
}

export function buildPrimeCountingTrace(
  n: number
): Trace<PrimeCountingStepState> {
  const analysis = analyzePrimeCounting(n);

  if (!analysis.canAnimateSieve) {
    return [
      {
        id: 'primes-table-init',
        title: `Sieve up to n = ${n.toLocaleString()}`,
        explanation: `Input n = ${n.toLocaleString()} exceeds the animated grid limit (400), so the sieve executes directly without per-cell animation.`,
        latex: `2 \\le p \\le \\lfloor\\sqrt{${n}}\\rfloor = ${Math.floor(Math.sqrt(n))}`,
        highlight: ['sqrt(n)'],
        state: {
          n,
          currentPrime: null,
          crossedOut: [],
          newlyCrossed: [],
          runningPi: analysis.piN,
          canAnimateSieve: false,
        },
      },
      {
        id: 'primes-table-verdict',
        title: `π(${n.toLocaleString()}) = ${analysis.piN.toLocaleString()} primes`,
        explanation:
          analysis.trialDivisionPi !== null
            ? `Sieve found ${analysis.piN} primes, matching independent trial division (${analysis.trialDivisionPi}).`
            : `Sieve found ${analysis.piN.toLocaleString()} primes in 2..${n.toLocaleString()}.`,
        latex: `\\pi(${n}) = ${analysis.piN}`,
        highlight: ['pi(n)'],
        state: {
          n,
          currentPrime: null,
          crossedOut: [],
          newlyCrossed: [],
          runningPi: analysis.piN,
          canAnimateSieve: false,
        },
        verdict:
          analysis.trialDivisionPi !== null
            ? 'verified-exhaustive'
            : 'guaranteed',
      },
    ];
  }

  const steps: Trace<PrimeCountingStepState> = [
    {
      id: 'primes-init',
      title: `Initialize grid 2..${n}`,
      explanation: `Start with all integers from 2 to ${n} unmarked. We only need to sieve multiples of primes p ≤ floor(sqrt(${n})) = ${Math.floor(Math.sqrt(n))}.`,
      latex: `\\lfloor \\sqrt{${n}} \\rfloor = ${Math.floor(Math.sqrt(n))}`,
      highlight: ['sqrt(n)'],
      state: {
        n,
        currentPrime: null,
        crossedOut: [],
        newlyCrossed: [],
        runningPi: n - 1,
        canAnimateSieve: true,
      },
    },
  ];

  const crossedSet = new Set<number>();
  for (const pass of analysis.passes) {
    for (const m of pass.newlyCrossed) crossedSet.add(m);
    steps.push({
      id: `primes-p-${pass.prime}`,
      title: `Sieve multiples of p = ${pass.prime} starting at ${pass.startMultiple}`,
      explanation: `Every composite multiple smaller than ${pass.prime}² = ${pass.startMultiple} already has a prime factor < ${pass.prime}, so crossing starts at ${pass.startMultiple}. Crossed ${pass.newlyCrossed.length} new composite${pass.newlyCrossed.length === 1 ? '' : 's'}; remaining unmarked = ${pass.runningPi}.`,
      latex: `p = ${pass.prime},\\; p^2 = ${pass.startMultiple},\\; \\pi_{\\text{rem}} = ${pass.runningPi}`,
      highlight: [`p=${pass.prime}`, 'p^2'],
      state: {
        n,
        currentPrime: pass.prime,
        crossedOut: Array.from(crossedSet),
        newlyCrossed: pass.newlyCrossed,
        runningPi: pass.runningPi,
        canAnimateSieve: true,
      },
    });
  }

  steps.push({
    id: 'primes-verdict',
    title: `Verified π(${n}) = ${analysis.piN}`,
    explanation: `All remaining ${analysis.piN} unmarked numbers are prime. Independent trial division over 2..${n} confirms ${analysis.trialDivisionPi} primes.`,
    latex: `\\pi(${n}) = ${analysis.piN} \\quad (\\text{trial division} = ${analysis.trialDivisionPi})`,
    highlight: ['pi(n)'],
    state: {
      n,
      currentPrime: null,
      crossedOut: Array.from(crossedSet),
      newlyCrossed: [],
      runningPi: analysis.piN,
      canAnimateSieve: true,
    },
    verdict: 'verified-exhaustive',
  });

  return steps;
}
