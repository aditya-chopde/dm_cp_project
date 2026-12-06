'use client';

import * as React from 'react';
import {
  analyzeDerangements,
  DERANGEMENT_LIMITS,
  validateDerangements,
} from '@/lib/math/derangements';
import { formatBigInt } from '@/lib/math/core';
import { buildDerangementsTrace } from '@/lib/steps/derangementsSteps';
import { ModulePageTemplate } from '@/components/layout/ModulePageTemplate';
import { StepSolver } from '@/components/solver/StepSolver';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { ProofStep } from '@/components/math/ProofStep';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  DerangementEnumeratorPanel,
  DerangementsStepScene,
} from './DerangementsScene';

export function DerangementsLab() {
  const [nInput, setNInput] = React.useState('5');
  const [enumeratedCount, setEnumeratedCount] = React.useState<number | null>(null);

  const validation = validateDerangements(Number(nInput));
  const validN = validation.ok && validation.value !== undefined ? validation.value : null;

  const analysis = React.useMemo(
    () => (validN !== null ? analyzeDerangements(validN) : null),
    [validN]
  );

  const trace = React.useMemo(
    () => (validN !== null ? buildDerangementsTrace(validN) : []),
    [validN]
  );

  return (
    <ModulePageTemplate
      slug="derangements"
      problemSection={
        <Card>
          <CardContent className="pt-5 space-y-3">
            <p className="prose-lab text-text">
              How many permutations of n distinct items leave no item in its original position?
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => setNInput('4')}>n = 4 (D = 9)</Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('5')}>n = 5 (D = 44)</Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('8')}>n = 8 (40,320 perms)</Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('15')}>n = 15 (formula only)</Button>
            </div>
          </CardContent>
        </Card>
      }
      learnSection={
        <div className="space-y-3">
          <FormulaBlock
            label="3.4"
            latex="D(n) = n!\sum_{k=0}^{n}\frac{(-1)^k}{k!}, \qquad D(n) = (n-1)\bigl(D(n-1)+D(n-2)\bigr)"
            caption="With D(0) = 1 and D(1) = 0; for n >= 1, D(n) equals round(n!/e)."
          />
        </div>
      }
      experimentSection={
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Input & Enumeration Limit</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              <label className="block max-w-xs space-y-1 text-sm">
                <span className="text-text-muted">Items (n, 0..170)</span>
                <Input type="number" value={nInput} onChange={(e) => setNInput(e.target.value)} aria-label="Items n" />
              </label>
              {!validation.ok ? (
                <p role="alert" className="rounded-sm border border-verdict-danger/50 bg-verdict-danger-soft px-3 py-2 text-sm text-verdict-danger">
                  {validation.error}
                </p>
              ) : null}

              {analysis && analysis.n > DERANGEMENT_LIMITS.maxEnumerateN ? (
                <div className="rounded-sm border border-verdict-observed/50 bg-verdict-observed-soft px-3.5 py-2.5 text-sm text-verdict-observed">
                  Too large to animate or enumerate: n = {analysis.n} has {formatBigInt(analysis.totalPermutations)} permutations (enumeration limit is n ≤ 8). Showing the BigInt counting formula and recurrence instead.
                </div>
              ) : null}

              {analysis ? (
                <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-3">
                  <div className="rounded-sm border border-border bg-bg p-3">
                    <p className="text-xs text-text-subtle">IE formula D({analysis.n})</p>
                    <p className="mt-1 truncate font-mono text-base text-text" title={analysis.countByIE.toString()}>
                      {formatBigInt(analysis.countByIE)}
                    </p>
                  </div>
                  <div className="rounded-sm border border-border bg-bg p-3">
                    <p className="text-xs text-text-subtle">Recurrence D({analysis.n})</p>
                    <p className="mt-1 truncate font-mono text-base text-text" title={analysis.countByRecurrence.toString()}>
                      {formatBigInt(analysis.countByRecurrence)}
                    </p>
                  </div>
                  <div className="rounded-sm border border-border bg-bg p-3">
                    <p className="text-xs text-text-subtle">Rounded n!/e</p>
                    <p className="mt-1 truncate font-mono text-base text-text" title={analysis.approxNearestInt.toString()}>
                      {formatBigInt(analysis.approxNearestInt)}
                    </p>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          {analysis && analysis.canEnumerate ? (
            <DerangementEnumeratorPanel
              n={analysis.n}
              totalPermutations={Number(analysis.totalPermutations)}
              expectedDerangements={formatBigInt(analysis.countByIE)}
              onVerificationReady={setEnumeratedCount}
            />
          ) : null}
        </div>
      }
      solverSection={<StepSolver title="Inclusion–Exclusion Derangement Trace" trace={trace} Visualization={DerangementsStepScene} />}
      proofSection={
        <ProofStep
          theoremTitle="Theorem 3.4 (Derangement Formula)"
          statement="The number of permutations of n elements with no fixed points is given by the alternating factorial sum below."
          statementLatex="D(n) = \sum_{k=0}^{n} (-1)^k \binom{n}{k}(n-k)! = n!\sum_{k=0}^{n}\frac{(-1)^k}{k!}."
          stages={[
            { kind: 'Given', text: 'Let A_i be the set of permutations of {1,...,n} that fix position i.', highlights: ['A_i'] },
            { kind: 'Reasoning', text: 'Any intersection of k sets A_{i_1} ∩ ... ∩ A_{i_k} fixes k chosen positions and permutes the remaining n - k freely, so its size is (n - k)!.', latex: '|A_{i_1}\\cap\\cdots\\cap A_{i_k}| = (n-k)!' },
            { kind: 'Theorem used', text: 'Subtract |⋃ A_i| from n! using Inclusion–Exclusion across all C(n, k) subsets of size k.', latex: 'D(n) = n! - \\sum_{k=1}^{n}(-1)^{k-1}\\binom{n}{k}(n-k)!' },
            { kind: 'Conclusion', text: 'Simplifying C(n, k)(n - k)! = n!/k! yields the alternating subfactorial sum.', highlights: ['D(n)'] },
          ]}
        />
      }
      verificationSection={
        analysis ? (
          <Card>
            <CardContent className="pt-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base text-text">
                  {analysis.canEnumerate ? 'Enumerated Count vs. Formula' : 'Formula vs. Recurrence'}
                </p>
                <VerdictBadge
                  verdict={enumeratedCount !== null ? 'verified-exhaustive' : 'guaranteed'}
                  detail={
                    enumeratedCount !== null
                      ? `${enumeratedCount} = ${analysis.countByIE.toString()}`
                      : `IE = Recurrence`
                  }
                />
              </div>
              <p className="text-sm text-text-muted">
                {analysis.canEnumerate
                  ? enumeratedCount !== null
                    ? `Exhaustive check over all ${formatBigInt(analysis.totalPermutations)} permutations found ${enumeratedCount} derangements, matching D(${analysis.n}) = ${formatBigInt(analysis.countByIE)}.`
                    : `Run the batch enumerator above to exhaustively verify D(${analysis.n}) = ${formatBigInt(analysis.countByIE)}.`
                  : `Inclusion–Exclusion (${formatBigInt(analysis.countByIE)}) matches the recurrence D(n) = (n-1)(D(n-1)+D(n-2)) (${formatBigInt(analysis.countByRecurrence)}).`}
              </p>
            </CardContent>
          </Card>
        ) : null
      }
    />
  );
}
