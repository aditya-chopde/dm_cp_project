'use client';

import * as React from 'react';
import {
  analyzeEulerPhi,
  EULER_PHI_LIMITS,
  inspectCoprimeEuclidean,
  validateEulerPhi,
} from '@/lib/math/eulerPhi';
import { buildEulerPhiTrace, type EulerPhiStepState } from '@/lib/steps/eulerPhiSteps';
import type { VisualizationComponentProps } from '@/components/solver/StepSolver';
import { ModulePageTemplate } from '@/components/layout/ModulePageTemplate';
import { StepSolver } from '@/components/solver/StepSolver';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { Katex } from '@/components/math/Katex';
import { ProofStep } from '@/components/math/ProofStep';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

function EulerPhiStepScene({
  state,
}: VisualizationComponentProps<EulerPhiStepState>) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-sm border border-border bg-surface p-3">
          <p className="text-[11px] text-text-subtle">Target n</p>
          <p className="font-mono text-base text-text">{state.n.toLocaleString()}</p>
        </div>
        <div className="rounded-sm border border-border bg-surface p-3">
          <p className="text-[11px] text-text-subtle">Active prime p</p>
          <p className="font-mono text-base text-math">
            {state.currentPrime ?? '—'}
          </p>
        </div>
        <div className="rounded-sm border border-border bg-surface p-3 col-span-2 sm:col-span-1">
          <p className="text-[11px] text-text-subtle">Running φ</p>
          <p className="font-mono text-base text-verdict-guaranteed">
            {state.runningPhi.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}

export function EulerPhiLab() {
  const [nInput, setNInput] = React.useState('12');
  const [selectedK, setSelectedK] = React.useState<number>(5);

  const validation = validateEulerPhi(Number(nInput));
  const validN = validation.ok && validation.value ? validation.value : null;

  const analysis = React.useMemo(
    () => (validN !== null ? analyzeEulerPhi(validN) : null),
    [validN]
  );

  const trace = React.useMemo(
    () => (validN !== null ? buildEulerPhiTrace(validN) : []),
    [validN]
  );

  React.useEffect(() => {
    if (validN !== null && selectedK > validN) {
      setSelectedK(Math.max(1, validN - 1));
    }
  }, [validN, selectedK]);

  const euclidInfo = React.useMemo(
    () =>
      validN !== null && validN <= EULER_PHI_LIMITS.maxVisualN
        ? inspectCoprimeEuclidean(selectedK, validN)
        : null,
    [validN, selectedK]
  );

  const factorLatex = analysis
    ? analysis.factors.length === 0
      ? '1'
      : analysis.factors
          .map((f) => (f.exponent === 1 ? `${f.prime}` : `${f.prime}^{${f.exponent}}`))
          .join(' \\cdot ')
    : '';

  return (
    <ModulePageTemplate
      slug="euler-phi"
      problemSection={
        <Card>
          <CardContent className="pt-5 space-y-3">
            <p className="prose-lab text-text">
              How many positive integers <Katex math="k \le n" /> share no common factor larger than 1 with <Katex math="n" />?
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => setNInput('1')}>n = 1 (base case)</Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('12')}>n = 12 (φ = 4)</Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('13')}>n = 13 (prime)</Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('27')}>n = 27 (prime power 3³)</Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('36')}>n = 36 (φ = 12)</Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('1000000')}>n = 1,000,000 (factorization)</Button>
            </div>
          </CardContent>
        </Card>
      }
      learnSection={
        <div className="space-y-3">
          <FormulaBlock
            label="3.6"
            latex="\varphi(n) = n \prod_{p \mid n}\left(1 - \frac{1}{p}\right), \qquad \varphi(1)=1,\quad \varphi(p)=p-1,\quad \varphi(p^k)=p^k - p^{k-1}"
            caption="Evaluated in integer arithmetic by dividing by p before multiplying by (p - 1)."
          />
        </div>
      }
      experimentSection={
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Input & Prime Factorization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <label className="block max-w-xs space-y-1 text-sm">
                <span className="text-text-muted">Integer n (1..10¹²)</span>
                <Input type="number" value={nInput} onChange={(e) => setNInput(e.target.value)} aria-label="Integer n" />
              </label>
              {!validation.ok ? (
                <p role="alert" className="rounded-sm border border-verdict-danger/50 bg-verdict-danger-soft px-3 py-2 text-sm text-verdict-danger">
                  {validation.error}
                </p>
              ) : null}

              {analysis && !analysis.canVisualizeGrid ? (
                <div className="rounded-sm border border-verdict-observed/50 bg-verdict-observed-soft px-3.5 py-2.5 text-sm text-verdict-observed">
                  Too large to animate or render the 1..n grid (limit: n ≤ 500); showing prime factorization view instead.
                </div>
              ) : null}

              {analysis ? (
                <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-3">
                  <div className="rounded-sm border border-border bg-bg p-3">
                    <p className="text-xs text-text-subtle">Prime factorization</p>
                    <div className="mt-1">
                      <Katex math={`${analysis.n} = ${factorLatex}`} />
                    </div>
                  </div>
                  <div className="rounded-sm border border-border bg-bg p-3">
                    <p className="text-xs text-text-subtle">Special case</p>
                    <p className="mt-1 font-mono text-sm text-text capitalize">{analysis.specialCase.replace('-', ' ')}</p>
                  </div>
                  <div className="rounded-sm border border-border bg-bg p-3">
                    <p className="text-xs text-text-subtle">Totient φ({analysis.n.toLocaleString()})</p>
                    <p className="mt-1 font-mono text-lg text-verdict-guaranteed">{analysis.phi.toLocaleString()}</p>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          {analysis && analysis.canVisualizeGrid ? (
            <div className="grid gap-4 lg:grid-cols-12">
              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle className="text-base">Integers 1..{analysis.n} (click k to test gcd(k, {analysis.n}))</CardTitle>
                </CardHeader>
                <CardContent className="pt-3">
                  <div className="flex flex-wrap gap-1.5 max-h-72 overflow-y-auto">
                    {Array.from({ length: analysis.n }, (_, i) => i + 1).map((k) => {
                      const coprime = analysis.coprimeNumbers?.includes(k) ?? false;
                      const active = selectedK === k;
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setSelectedK(k)}
                          aria-pressed={active}
                          aria-label={`${k}, ${coprime ? 'coprime' : 'shares factor'}`}
                          className={cn(
                            'h-8 min-w-9 rounded-sm border px-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                            coprime
                              ? 'border-verdict-guaranteed/50 bg-verdict-guaranteed-soft text-verdict-guaranteed'
                              : 'border-border bg-bg text-text-subtle',
                            active && 'ring-2 ring-accent font-semibold'
                          )}
                        >
                          {k}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle className="text-base">Why are these coprime?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5 pt-3 text-xs">
                  {euclidInfo ? (
                    <>
                      <p className="text-text-muted">
                        Euclidean algorithm on <span className="font-mono text-text">({euclidInfo.n}, {euclidInfo.k})</span>:
                      </p>
                      <ol className="space-y-1 font-mono text-text">
                        {euclidInfo.steps.map((s, idx) => (
                          <li key={idx} className="rounded-sm border border-border bg-bg px-2.5 py-1">
                            {s.a} = {s.quotient} · {s.b} + {s.remainder}
                          </li>
                        ))}
                      </ol>
                      <p className={euclidInfo.coprime ? 'font-medium text-verdict-guaranteed' : 'font-medium text-verdict-observed'}>
                        gcd({euclidInfo.k}, {euclidInfo.n}) = {euclidInfo.gcd} → {euclidInfo.coprime ? 'Coprime (counted in φ)' : 'Shares a factor > 1 (excluded)'}
                      </p>
                    </>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          ) : null}
        </div>
      }
      solverSection={<StepSolver title="Multiplicative Product Formula Trace" trace={trace} Visualization={EulerPhiStepScene} />}
      proofSection={
        <ProofStep
          theoremTitle="Theorem 3.6 (Euler's Totient Formula)"
          statement="For n = p_1^{a_1} ... p_r^{a_r}, φ(n) equals n times the product of (1 - 1/p_i) over distinct prime factors."
          statementLatex="\varphi(n) = n\prod_{i=1}^{r}\left(1 - \frac{1}{p_i}\right)."
          stages={[
            { kind: 'Given', text: 'Let A_i be the subset of {1,...,n} consisting of multiples of prime factor p_i.', highlights: ['p_i', 'A_i'] },
            { kind: 'Reasoning', text: 'The size of any intersection A_{i_1} ∩ ... ∩ A_{i_k} is n / (p_{i_1} ... p_{i_k}) because the primes are distinct.', latex: '|A_{i_1}\\cap\\cdots\\cap A_{i_k}| = \\frac{n}{p_{i_1}\\cdots p_{i_k}}' },
            { kind: 'Theorem used', text: 'Inclusion–Exclusion on {1,...,n} \\ ⋃ A_i factors cleanly into a product over the primes.', latex: 'n\\sum_{J\\subseteq\\{1,\\dots,r\\}}\\frac{(-1)^{|J|}}{\\prod_{j\\in J}p_j} = n\\prod_{i=1}^{r}\\left(1 - \\frac{1}{p_i}\\right)' },
            { kind: 'Conclusion', text: 'Each factor (p_i - 1)/p_i removes exactly 1/p_i of the remaining candidates.', highlights: ['phi(n)'] },
          ]}
        />
      }
      verificationSection={
        analysis ? (
          <Card>
            <CardContent className="pt-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base text-text">Direct GCD Count & Divisor-Sum Identity</p>
                <VerdictBadge
                  verdict={analysis.coprimeNumbers ? 'verified-exhaustive' : 'guaranteed'}
                  detail={`φ(${analysis.n}) = ${analysis.phi}`}
                />
              </div>
              <p className="text-sm text-text-muted">
                {analysis.coprimeNumbers
                  ? `Direct gcd(k, ${analysis.n}) = 1 scan over 1..${analysis.n} found ${analysis.coprimeNumbers.length} coprime integers, matching the product formula (${analysis.phi}).`
                  : `Prime factorization yields φ(${analysis.n.toLocaleString()}) = ${analysis.phi.toLocaleString()}.`}
                {analysis.divisorSumCheck !== null
                  ? ` Also verified Σ_{d|n} φ(d) = ${analysis.divisorSumCheck} = n.`
                  : ''}
              </p>
            </CardContent>
          </Card>
        ) : null
      }
    />
  );
}
