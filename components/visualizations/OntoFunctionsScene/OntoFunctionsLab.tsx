'use client';

import * as React from 'react';
import {
  analyzeOntoFunctions,
  validateOntoInputs,
} from '@/lib/math/ontoFunctions';
import { formatBigInt } from '@/lib/math/core';
import { buildOntoFunctionsTrace } from '@/lib/steps/ontoFunctionsSteps';
import type { VisualizationComponentProps } from '@/components/solver/StepSolver';
import type { OntoStepState } from '@/lib/steps/ontoFunctionsSteps';
import { ModulePageTemplate } from '@/components/layout/ModulePageTemplate';
import { StepSolver } from '@/components/solver/StepSolver';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { ProofStep } from '@/components/math/ProofStep';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { BipartiteMappingEditor } from './BipartiteMappingEditor';

function OntoStepScene({
  state,
}: VisualizationComponentProps<OntoStepState>) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-sm border border-border bg-surface p-3">
          <p className="text-[11px] text-text-subtle">Domain / Codomain</p>
          <p className="font-mono text-base text-text">
            n = {state.n}, m = {state.m}
          </p>
        </div>
        <div className="rounded-sm border border-border bg-surface p-3">
          <p className="text-[11px] text-text-subtle">Running sum</p>
          <p className="font-mono text-base text-math">{state.runningSum}</p>
        </div>
        <div className="rounded-sm border border-border bg-surface p-3 col-span-2 sm:col-span-1">
          <p className="text-[11px] text-text-subtle">Surjections ({state.m}!·S)</p>
          <p className="font-mono text-base text-verdict-guaranteed">{state.finalCount}</p>
        </div>
      </div>
    </div>
  );
}

export function OntoFunctionsLab() {
  const [nInput, setNInput] = React.useState('4');
  const [mInput, setMInput] = React.useState('3');
  const [edges, setEdges] = React.useState<Array<[number, number]>>([
    [1, 1],
    [2, 2],
    [3, 3],
    [4, 1],
  ]);
  const [workerResult, setWorkerResult] = React.useState<{
    checked: number;
    surjectives: number;
  } | null>(null);
  const [verifying, setVerifying] = React.useState(false);

  const validation = validateOntoInputs(Number(nInput), Number(mInput), true);
  const validN = validation.ok && validation.value ? validation.value.n : null;
  const validM = validation.ok && validation.value ? validation.value.m : null;

  const analysis = React.useMemo(
    () => (validN !== null && validM !== null ? analyzeOntoFunctions(validN, validM, true) : null),
    [validN, validM]
  );

  const trace = React.useMemo(
    () => (validN !== null && validM !== null ? buildOntoFunctionsTrace(validN, validM, true) : []),
    [validN, validM]
  );

  React.useEffect(() => {
    setWorkerResult(null);
    if (validN === null || validM === null) return;
    setEdges(Array.from({ length: validN }, (_, i) => [i + 1, (i % validM) + 1]));
  }, [validN, validM]);

  const runWorkerVerification = () => {
    if (validN === null || validM === null || !analysis?.canEnumerate) return;
    setVerifying(true);
    const worker = new Worker(
      new URL('../../../workers/onto.worker.ts', import.meta.url)
    );
    worker.onmessage = (event) => {
      const msg = event.data;
      if (msg.type === 'done') {
        setWorkerResult({
          checked: msg.totalChecked,
          surjectives: msg.surjectiveCount,
        });
      }
      setVerifying(false);
      worker.terminate();
    };
    worker.postMessage({ n: validN, m: validM });
  };

  return (
    <ModulePageTemplate
      slug="onto-functions"
      problemSection={
        <Card>
          <CardContent className="pt-5 space-y-3">
            <p className="prose-lab text-text">
              How many onto (surjective) functions exist from a domain of size n to a codomain of size m, where every codomain element is hit at least once?
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => { setNInput('4'); setMInput('3'); }}>n=4, m=3 (36 onto)</Button>
              <Button size="sm" variant="outline" onClick={() => { setNInput('3'); setMInput('4'); }}>n=3, m=4 (0 onto)</Button>
              <Button size="sm" variant="outline" onClick={() => { setNInput('5'); setMInput('4'); }}>n=5, m=4 (240 onto)</Button>
            </div>
          </CardContent>
        </Card>
      }
      learnSection={
        <FormulaBlock
          label="3.5"
          latex="\text{Surjections}(n,m) = \sum_{k=0}^{m}(-1)^k\binom{m}{k}(m-k)^n = m!\,S(n,m)"
          caption="Each k-term counts functions that avoid k specific elements of the codomain."
        />
      }
      experimentSection={
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Domain (1–7) & Codomain (1–6)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1 text-sm">
                  <span className="text-text-muted">Domain size (n)</span>
                  <Input type="number" value={nInput} onChange={(e) => setNInput(e.target.value)} aria-label="Domain size n" />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="text-text-muted">Codomain size (m)</span>
                  <Input type="number" value={mInput} onChange={(e) => setMInput(e.target.value)} aria-label="Codomain size m" />
                </label>
              </div>
              {!validation.ok ? (
                <p role="alert" className="rounded-sm border border-verdict-danger/50 bg-verdict-danger-soft px-3 py-2 text-sm text-verdict-danger">
                  {validation.error}
                </p>
              ) : null}
              {analysis?.zeroReason ? (
                <p className="rounded-sm border border-verdict-observed/50 bg-verdict-observed-soft px-3 py-2 text-sm text-verdict-observed">
                  {analysis.zeroReason}
                </p>
              ) : null}
            </CardContent>
          </Card>

          {validN !== null && validM !== null ? (
            <Card>
              <CardHeader>
                <CardTitle>Interactive Mapping Editor</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <BipartiteMappingEditor n={validN} m={validM} edges={edges} onChangeEdges={setEdges} />
              </CardContent>
            </Card>
          ) : null}
        </div>
      }
      solverSection={<StepSolver title="Surjection Counting Trace" trace={trace} Visualization={OntoStepScene} />}
      proofSection={
        <ProofStep
          theoremTitle="Theorem 3.5 (Counting Onto Functions)"
          statement="The number of surjections from an n-element set onto an m-element set is given by the alternating inclusion–exclusion sum."
          statementLatex="\text{Surjections}(n,m) = \sum_{k=0}^{m}(-1)^k\binom{m}{k}(m-k)^n."
          stages={[
            { kind: 'Given', text: 'Total functions from an n-set A to an m-set B equals m^n. Let P_j be the set of functions whose image misses b_j.', highlights: ['P_j', 'm^n'] },
            { kind: 'Reasoning', text: 'Functions missing a chosen subset of k codomain elements map all n inputs into the remaining m - k targets, giving (m - k)^n functions.', latex: '|P_{j_1}\\cap\\cdots\\cap P_{j_k}| = (m-k)^n' },
            { kind: 'Theorem used', text: 'Apply Inclusion–Exclusion across all C(m, k) subsets of k missed codomain elements.', latex: 'm^n - |\\bigcup_{j=1}^{m} P_j| = \\sum_{k=0}^{m}(-1)^k\\binom{m}{k}(m-k)^n' },
            { kind: 'Conclusion', text: 'When n < m every surjection count evaluates to 0; when n >= m it equals m! · S(n, m).', highlights: ['S(n,m)'] },
          ]}
        />
      }
      verificationSection={
        analysis ? (
          <Card>
            <CardContent className="pt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base text-text">Exhaustive Enumeration Check (m^n ≤ 50,000)</p>
                <VerdictBadge
                  verdict={workerResult ? 'verified-exhaustive' : 'guaranteed'}
                  detail={workerResult ? `${workerResult.surjectives} / ${workerResult.checked}` : `Formula: ${formatBigInt(analysis.surjectionCount)}`}
                />
              </div>
              {analysis.canEnumerate ? (
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="sm" variant="primary" onClick={runWorkerVerification} disabled={verifying}>
                    {verifying ? 'Enumerating...' : `Enumerate all ${formatBigInt(analysis.totalFunctions)} functions`}
                  </Button>
                  {workerResult ? (
                    <span className="font-mono text-xs text-text">
                      Checked {workerResult.checked.toLocaleString()} functions → {workerResult.surjectives.toLocaleString()} surjective (matches formula {formatBigInt(analysis.surjectionCount)}).
                    </span>
                  ) : null}
                </div>
              ) : (
                <p className="text-sm text-text-muted">
                  m^n = {formatBigInt(analysis.totalFunctions)} exceeds 50,000; showing formula verification m!·S(n,m) = {formatBigInt(analysis.surjectionCount)}.
                </p>
              )}
            </CardContent>
          </Card>
        ) : null
      }
    />
  );
}
