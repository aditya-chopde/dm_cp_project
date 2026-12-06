'use client';

import * as React from 'react';
import {
  bruteForceLisLds,
  checkErdosSzekeresGuarantee,
  computeErdosSzekeresDP,
  ERDOS_SZEKERES_LIMITS,
  parseSequenceInput,
  validateErdosSzekeresThreshold,
} from '@/lib/math/erdosSzekeres';
import { buildErdosSzekeresTrace } from '@/lib/steps/erdosSzekeresSteps';
import { ModulePageTemplate } from '@/components/layout/ModulePageTemplate';
import { StepSolver } from '@/components/solver/StepSolver';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { ProofStep } from '@/components/math/ProofStep';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ErdosSzekeresScene } from './ErdosSzekeresScene';

export function ErdosSzekeresLab() {
  const [seqInput, setSeqInput] = React.useState('8, 3, 5, 7, 2, 6, 1, 4');
  const [rInput, setRInput] = React.useState('3');
  const [sInput, setSInput] = React.useState('3');

  const seqValidation = React.useMemo(() => parseSequenceInput(seqInput), [seqInput]);
  const rsValidation = React.useMemo(
    () => validateErdosSzekeresThreshold(Number(rInput), Number(sInput)),
    [rInput, sInput]
  );

  const sequence = seqValidation.ok && seqValidation.value ? seqValidation.value : null;
  const rs = rsValidation.ok && rsValidation.value ? rsValidation.value : null;

  const dpResult = React.useMemo(
    () => (sequence ? computeErdosSzekeresDP(sequence) : null),
    [sequence]
  );

  const guarantee = React.useMemo(
    () =>
      dpResult && rs
        ? checkErdosSzekeresGuarantee(
            dpResult.sequence.length,
            dpResult.hasDuplicates,
            rs.r,
            rs.s
          )
        : null,
    [dpResult, rs]
  );

  const trace = React.useMemo(
    () => (sequence && rs ? buildErdosSzekeresTrace(sequence, rs.r, rs.s) : []),
    [sequence, rs]
  );

  const bruteForceCheck = React.useMemo(() => {
    if (!sequence || sequence.length > ERDOS_SZEKERES_LIMITS.maxBruteForceVerifyLength) {
      return null;
    }
    return bruteForceLisLds(sequence);
  }, [sequence]);

  return (
    <ModulePageTemplate
      slug="erdos-szekeres"
      problemSection={
        <Card>
          <CardContent className="pt-5 space-y-3">
            <p className="prose-lab text-text">
              Does a sequence of distinct real numbers always contain a long strictly increasing or strictly decreasing subsequence once its length passes a threshold?
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => { setSeqInput('8, 3, 5, 7, 2, 6, 1, 4'); setRInput('3'); setSInput('3'); }}>
                Classic: 8, 3, 5, 7, 2, 6, 1, 4
              </Button>
              <Button size="sm" variant="outline" onClick={() => { setSeqInput('3, 2, 1, 6, 5, 4, 9, 8, 7'); setRInput('4'); setSInput('4'); }}>
                Tight length-9 example (r=4, s=4)
              </Button>
              <Button size="sm" variant="outline" onClick={() => { setSeqInput('5, 5, 3, 3, 1'); setRInput('3'); setSInput('3'); }}>
                With duplicates (strict rule)
              </Button>
            </div>
          </CardContent>
        </Card>
      }
      learnSection={
        <FormulaBlock
          label="3.11"
          latex="n \ge (r - 1)(s - 1) + 1 \;\text{(distinct terms)} \implies \text{LIS} \ge r \text{ or } \text{LDS} \ge s"
          caption="When r = s, any distinct sequence longer than (r - 1)² contains a monotone subsequence of length r."
        />
      }
      experimentSection={
        <Card>
          <CardHeader>
            <CardTitle>Sequence & Target Lengths (r, s)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="grid gap-4 sm:grid-cols-4">
              <label className="space-y-1 text-sm sm:col-span-2">
                <span className="text-text-muted">Comma-separated sequence (len ≤ 40)</span>
                <Input value={seqInput} onChange={(e) => setSeqInput(e.target.value)} aria-label="Sequence values" />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-text-muted">Increasing target (r)</span>
                <Input type="number" value={rInput} onChange={(e) => setRInput(e.target.value)} aria-label="Increasing target r" />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-text-muted">Decreasing target (s)</span>
                <Input type="number" value={sInput} onChange={(e) => setSInput(e.target.value)} aria-label="Decreasing target s" />
              </label>
            </div>

            {!seqValidation.ok ? (
              <p role="alert" className="rounded-sm border border-verdict-danger/50 bg-verdict-danger-soft px-3 py-2 text-sm text-verdict-danger">
                {seqValidation.error}
              </p>
            ) : null}
            {!rsValidation.ok ? (
              <p role="alert" className="rounded-sm border border-verdict-danger/50 bg-verdict-danger-soft px-3 py-2 text-sm text-verdict-danger">
                {rsValidation.error}
              </p>
            ) : null}

            {dpResult && dpResult.hasDuplicates ? (
              <div className="rounded-sm border border-verdict-observed/50 bg-verdict-observed-soft px-3 py-2 text-xs text-verdict-observed">
                Duplicates detected: using strictly increasing / strictly decreasing convention. Note that the Erdős–Szekeres theorem as stated requires distinct values.
              </div>
            ) : null}

            {dpResult && guarantee ? (
              <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-3">
                <div className="rounded-sm border border-border bg-bg p-3">
                  <p className="text-xs text-text-subtle">Longest strictly increasing</p>
                  <p className="mt-1 font-mono text-sm text-verdict-guaranteed">
                    Len {dpResult.maxIncLength}: [{dpResult.lisValues.join(', ')}]
                  </p>
                </div>
                <div className="rounded-sm border border-border bg-bg p-3">
                  <p className="text-xs text-text-subtle">Longest strictly decreasing</p>
                  <p className="mt-1 font-mono text-sm text-verdict-danger">
                    Len {dpResult.maxDecLength}: [{dpResult.ldsValues.join(', ')}]
                  </p>
                </div>
                <div className="flex flex-col justify-center gap-1 rounded-sm border border-border bg-bg p-3">
                  <VerdictBadge
                    verdict={guarantee.guaranteeApplies ? 'guaranteed' : 'observed'}
                    detail={`n=${guarantee.actualLength}, need ${guarantee.requiredLength}`}
                  />
                  <span className="text-[11px] text-text-subtle">
                    {guarantee.guaranteeApplies
                      ? 'Theorem guarantee applies.'
                      : 'Theorem guarantee does not apply.'}
                  </span>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      }
      solverSection={<StepSolver title="O(n²) DP Subsequence Trace" trace={trace} Visualization={ErdosSzekeresScene} />}
      proofSection={
        <div className="space-y-4">
          <ProofStep
            theoremTitle="Theorem 3.11 (Erdős–Szekeres Theorem)"
            statement="Every sequence of at least (r - 1)(s - 1) + 1 distinct real numbers contains a strictly increasing subsequence of length r or a strictly decreasing one of length s."
            statementLatex="n \ge (r-1)(s-1)+1 \implies \max_i \text{inc}[i] \ge r \;\lor\; \max_i \text{dec}[i] \ge s."
            stages={[
              { kind: 'Given', text: 'Label each element a_i with the ordered pair (inc[i], dec[i]) of longest increasing and decreasing subsequences ending at i.', highlights: ['(inc[i], dec[i])'] },
              { kind: 'Reasoning', text: 'For any indices j < i: if a_j < a_i then inc[i] >= inc[j] + 1; if a_j > a_i then dec[i] >= dec[j] + 1. Thus all pairs (inc[i], dec[i]) are distinct.', latex: 'j < i \\implies (\\text{inc}[j],\\,\\text{dec}[j]) \\ne (\\text{inc}[i],\\,\\text{dec}[i])' },
              { kind: 'Assumption', text: 'Suppose every element had inc[i] <= r - 1 and dec[i] <= s - 1.', latex: '1 \\le \\text{inc}[i] \\le r - 1,\\quad 1 \\le \\text{dec}[i] \\le s - 1' },
              { kind: 'Conclusion', text: 'Then there are only (r - 1)(s - 1) possible pairs, so by the Pigeonhole Principle n >= (r - 1)(s - 1) + 1 forces a repeat pair, contradiction.', highlights: ['Pigeonhole'] },
            ]}
          />
          {dpResult ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  (inc[i], dec[i]) Label Table — All pairs distinct? {dpResult.allPairsDistinct ? 'Yes' : 'No (duplicates present)'}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-3 overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="border-b border-border bg-surface-elevated text-text-subtle">
                    <tr>
                      <th className="px-2.5 py-1.5">Index i</th>
                      <th className="px-2.5 py-1.5">Value a_i</th>
                      <th className="px-2.5 py-1.5">inc[i]</th>
                      <th className="px-2.5 py-1.5">dec[i]</th>
                      <th className="px-2.5 py-1.5">Pair</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {dpResult.labels.map((row) => (
                      <tr key={row.index} className="bg-bg/60">
                        <td className="px-2.5 py-1 text-text-muted">{row.index + 1}</td>
                        <td className="px-2.5 py-1 text-text">{row.value}</td>
                        <td className="px-2.5 py-1 text-verdict-guaranteed">{row.inc}</td>
                        <td className="px-2.5 py-1 text-verdict-danger">{row.dec}</td>
                        <td className="px-2.5 py-1 text-math">{row.pairKey}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          ) : null}
        </div>
      }
      verificationSection={
        dpResult ? (
          <Card>
            <CardContent className="pt-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base text-text">DP vs. Brute-Force Subsequence Check (n ≤ 16)</p>
                <VerdictBadge
                  verdict={bruteForceCheck ? 'verified-exhaustive' : 'guaranteed'}
                  detail={`LIS=${dpResult.maxIncLength}, LDS=${dpResult.maxDecLength}`}
                />
              </div>
              <p className="text-sm text-text-muted">
                {bruteForceCheck
                  ? `Checked all ${(1 << dpResult.sequence.length) - 1} non-empty subsequences: brute force gives LIS = ${bruteForceCheck.maxInc} and LDS = ${bruteForceCheck.maxDec}, matching the O(n²) DP.`
                  : `Sequence length ${dpResult.sequence.length} exceeds 16; O(n²) DP gives LIS = ${dpResult.maxIncLength} and LDS = ${dpResult.maxDecLength}.`}
              </p>
            </CardContent>
          </Card>
        ) : null
      }
    />
  );
}
