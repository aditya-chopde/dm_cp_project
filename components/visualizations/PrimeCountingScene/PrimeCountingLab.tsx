'use client';

import * as React from 'react';
import {
  analyzePrimeCounting,
  PRIME_COUNTING_LIMITS,
  validatePrimeCounting,
} from '@/lib/math/primeCounting';
import { buildPrimeCountingTrace } from '@/lib/steps/primeCountingSteps';
import { ModulePageTemplate } from '@/components/layout/ModulePageTemplate';
import { StepSolver } from '@/components/solver/StepSolver';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { ProofStep } from '@/components/math/ProofStep';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { PntComparisonChart, SieveGridScene } from './SieveScene';

export function PrimeCountingLab() {
  const [nInput, setNInput] = React.useState('100');

  const validation = validatePrimeCounting(Number(nInput));
  const validN = validation.ok && validation.value ? validation.value : null;

  const analysis = React.useMemo(
    () => (validN !== null ? analyzePrimeCounting(validN) : null),
    [validN]
  );

  const trace = React.useMemo(
    () => (validN !== null ? buildPrimeCountingTrace(validN) : []),
    [validN]
  );

  return (
    <ModulePageTemplate
      slug="prime-counting"
      problemSection={
        <Card>
          <CardContent className="pt-5 space-y-3">
            <p className="prose-lab text-text">
              Find all primes up to n and compute π(n), the exact number of primes less than or equal to n.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => setNInput('30')}>n = 30 (10 primes)</Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('100')}>n = 100 (25 primes)</Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('1000')}>n = 1,000 (168 primes)</Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('10000')}>n = 10,000 (1,229 primes)</Button>
            </div>
          </CardContent>
        </Card>
      }
      learnSection={
        <FormulaBlock
          label="3.7"
          latex="m = a \cdot b \le n \implies \min(a,b) \le \sqrt{n}, \qquad \text{cross multiples of } p \text{ starting at } p^2"
          caption="Multiples k·p with k < p already have prime factor <= k < p, so they were crossed in an earlier pass."
        />
      }
      experimentSection={
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sieve Limit & Output Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <label className="block max-w-xs space-y-1 text-sm">
                <span className="text-text-muted">Upper bound n (2..10⁶)</span>
                <Input type="number" value={nInput} onChange={(e) => setNInput(e.target.value)} aria-label="Upper bound n" />
              </label>
              {!validation.ok ? (
                <p role="alert" className="rounded-sm border border-verdict-danger/50 bg-verdict-danger-soft px-3 py-2 text-sm text-verdict-danger">
                  {validation.error}
                </p>
              ) : null}

              {analysis && !analysis.canAnimateSieve ? (
                <div className="rounded-sm border border-verdict-observed/50 bg-verdict-observed-soft px-3.5 py-2.5 text-sm text-verdict-observed">
                  Too large to animate the sieve grid (limit: n ≤ {PRIME_COUNTING_LIMITS.maxAnimatedSieveN}); showing computed π(n) summary and chart instead.
                </div>
              ) : null}

              {analysis ? (
                <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-3">
                  <div className="rounded-sm border border-border bg-bg p-3">
                    <p className="text-xs text-text-subtle">Exact π({analysis.n.toLocaleString()})</p>
                    <p className="mt-1 font-mono text-lg text-verdict-guaranteed">{analysis.piN.toLocaleString()}</p>
                  </div>
                  <div className="rounded-sm border border-border bg-bg p-3">
                    <p className="text-xs text-text-subtle">Composites in 2..n</p>
                    <p className="mt-1 font-mono text-lg text-text">{analysis.compositesCount.toLocaleString()}</p>
                  </div>
                  <div className="rounded-sm border border-border bg-bg p-3">
                    <p className="text-xs text-text-subtle">n / ln(n) approx</p>
                    <p className="mt-1 font-mono text-lg text-verdict-observed">{analysis.pntApprox.toFixed(1)}</p>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          {analysis ? (
            <div className="grid gap-4 lg:grid-cols-12">
              <Card className="lg:col-span-6">
                <CardHeader>
                  <CardTitle className="text-base">
                    Primes ≤ {analysis.n.toLocaleString()} ({analysis.primes.length > 60 ? 'first 60 shown' : `${analysis.primes.length} total`})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-3">
                  <p className="font-mono text-xs leading-relaxed text-text-muted">
                    {analysis.primes.slice(0, 60).join(', ')}
                    {analysis.primes.length > 60 ? ' …' : ''}
                  </p>
                </CardContent>
              </Card>
              <Card className="lg:col-span-6">
                <CardHeader>
                  <CardTitle className="text-base">π(x) vs. x / ln(x) Context</CardTitle>
                </CardHeader>
                <CardContent className="pt-3">
                  <PntComparisonChart series={analysis.pntSeries} />
                </CardContent>
              </Card>
            </div>
          ) : null}
        </div>
      }
      solverSection={<StepSolver title="Sieve of Eratosthenes Trace" trace={trace} Visualization={SieveGridScene} />}
      proofSection={
        <ProofStep
          theoremTitle="Theorem 3.7 (Sieve Bound & Starting at p²)"
          statement="Every composite c <= n has a prime factor p <= floor(sqrt(n)), and the first uncrossed multiple of p is p²."
          statementLatex="c = a\cdot b \le n \;(a,b \ge 2) \implies \min(a,b) \le \sqrt{n}."
          stages={[
            { kind: 'Given', text: 'A composite integer c <= n written as c = a·b with 2 <= a <= b.', highlights: ['c', 'a', 'b'] },
            { kind: 'Assumption', text: 'Suppose for contradiction that a > sqrt(n).', latex: 'a > \\sqrt{n} \\implies b \\ge a > \\sqrt{n}' },
            { kind: 'Reasoning', text: 'Multiplying gives a·b > sqrt(n)·sqrt(n) = n, contradicting c <= n. Moreover, any multiple k·p with 2 <= k < p has a smaller prime factor dividing k, already sieved.', latex: 'a\\cdot b > n' },
            { kind: 'Conclusion', text: 'Sieving primes up to floor(sqrt(n)) starting at p² marks every composite <= n.', highlights: ['p^2'] },
          ]}
        />
      }
      verificationSection={
        analysis ? (
          <Card>
            <CardContent className="pt-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base text-text">Sieve vs. Trial Division Verification</p>
                <VerdictBadge
                  verdict={analysis.trialDivisionPi !== null ? 'verified-exhaustive' : 'guaranteed'}
                  detail={`π(${analysis.n}) = ${analysis.piN}`}
                />
              </div>
              <p className="text-sm text-text-muted">
                {analysis.trialDivisionPi !== null
                  ? `Independent trial division across every integer 2..${analysis.n.toLocaleString()} counted ${analysis.trialDivisionPi.toLocaleString()} primes, matching the sieve (${analysis.piN.toLocaleString()}).`
                  : `n = ${analysis.n.toLocaleString()} exceeds the 10⁴ trial-division verification cap; sieve computed ${analysis.piN.toLocaleString()} primes.`}
              </p>
            </CardContent>
          </Card>
        ) : null
      }
    />
  );
}
