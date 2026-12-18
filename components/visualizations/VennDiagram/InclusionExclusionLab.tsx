'use client';

import * as React from 'react';
import {
  getAllNonEmptyMasks,
  maskToExclusiveLabel,
  maskToIntersectionLabel,
  solveInclusionExclusion,
  validateInclusionExclusion,
  type IntersectionInputMap,
  type SetCount,
} from '@/lib/math/inclusionExclusion';
import { buildInclusionExclusionTrace } from '@/lib/steps/inclusionExclusionSteps';
import type { VisualizationComponentProps } from '@/components/solver/StepSolver';
import type { InclusionExclusionStepState } from '@/lib/steps/inclusionExclusionSteps';
import { ModulePageTemplate } from '@/components/layout/ModulePageTemplate';
import { StepSolver } from '@/components/solver/StepSolver';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { ProofStep } from '@/components/math/ProofStep';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { VennDiagramSvg } from './VennDiagramSvg';

const PRESETS: Record<SetCount, IntersectionInputMap> = {
  2: { 1: 18, 2: 14, 3: 6 },
  3: { 1: 20, 2: 18, 4: 15, 3: 7, 5: 6, 6: 5, 7: 2 },
  4: {
    1: 24, 2: 22, 4: 20, 8: 18,
    3: 9, 5: 8, 9: 7, 6: 8, 10: 7, 12: 6,
    7: 3, 11: 3, 13: 2, 14: 2,
    15: 1,
  },
};

function IeStepVisualization({
  state,
}: VisualizationComponentProps<InclusionExclusionStepState>) {
  return (
    <VennDiagramSvg
      setCount={state.setCount}
      disjointRegions={state.disjointRegions}
      activeTermMask={state.activeTermMask}
      activeSign={state.activeSign}
      regionMultiplicities={state.regionMultiplicities}
    />
  );
}

export function InclusionExclusionLab() {
  const [setCount, setSetCount] = React.useState<SetCount>(3);
  const [inputs, setInputs] = React.useState<Record<number, string>>(() => {
    const init: Record<number, string> = {};
    for (const [k, v] of Object.entries(PRESETS[3])) init[Number(k)] = String(v);
    return init;
  });
  const [selectedRegion, setSelectedRegion] = React.useState<number>(3);

  const switchSetCount = (count: SetCount) => {
    setSetCount(count);
    const next: Record<number, string> = {};
    for (const [k, v] of Object.entries(PRESETS[count])) next[Number(k)] = String(v);
    setInputs(next);
    setSelectedRegion(3);
  };

  const orderedMasks = React.useMemo(() => getAllNonEmptyMasks(setCount), [setCount]);

  const numericMap: IntersectionInputMap = React.useMemo(() => {
    const out: IntersectionInputMap = {};
    for (const m of orderedMasks) out[m] = Number(inputs[m] ?? '');
    return out;
  }, [orderedMasks, inputs]);

  const validation = React.useMemo(
    () => validateInclusionExclusion(setCount, numericMap),
    [setCount, numericMap]
  );

  const solved = React.useMemo(
    () =>
      validation.ok && validation.value
        ? solveInclusionExclusion(setCount, validation.value)
        : null,
    [setCount, validation]
  );

  const trace = React.useMemo(
    () =>
      validation.ok && validation.value
        ? buildInclusionExclusionTrace(setCount, validation.value)
        : [],
    [setCount, validation]
  );

  const unionFormula = {
    2: String.raw`|A \cup B| = |A| + |B| - |A \cap B|`,
    3: String.raw`|A \cup B \cup C| = |A| + |B| + |C| - |A \cap B| - |B \cap C| - |C \cap A| + |A \cap B \cap C|`,
    4: String.raw`\begin{aligned}|A \cup B \cup C \cup D| ={}& |A| + |B| + |C| + |D| \\
      &- |A \cap B| - |A \cap C| - |A \cap D| - |B \cap C| - |B \cap D| - |C \cap D| \\
      &+ |A \cap B \cap C| + |A \cap B \cap D| + |A \cap C \cap D| + |B \cap C \cap D| \\
      &- |A \cap B \cap C \cap D|\end{aligned}`,
  }[setCount];

  return (
    <ModulePageTemplate
      slug="inclusion-exclusion"
      problemSection={
        <Card>
          <CardContent className="pt-5 space-y-3">
            <p className="prose-lab text-text">
              Given the sizes of finite sets and their intersections, compute the exact union size without double-counting overlapping elements.
            </p>
            <div className="flex flex-wrap gap-2">
              {([2, 3, 4] as const).map((c) => (
                <Button key={c} size="sm" variant={setCount === c ? 'primary' : 'outline'} onClick={() => switchSetCount(c)}>
                  {c} Sets ({c === 4 ? '4-ellipse layout' : 'circle Venn'})
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      }
      learnSection={
        <FormulaBlock
          label="3.3"
          latex={unionFormula}
          caption="Add the individual set sizes, subtract pairwise intersections, add triple intersections, and alternate signs for larger intersections."
        />
      }
      experimentSection={
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Intersection Cardinalities ({orderedMasks.length} inputs)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {orderedMasks.map((mask) => {
                  const lbl = maskToIntersectionLabel(mask, setCount);
                  return (
                    <label key={mask} className="space-y-1 text-xs">
                      <span className="font-mono text-text-muted">|{lbl}|</span>
                      <Input
                        type="number"
                        value={inputs[mask] ?? ''}
                        onChange={(e) => setInputs((prev) => ({ ...prev, [mask]: e.target.value }))}
                        aria-label={`Cardinality of ${lbl}`}
                      />
                    </label>
                  );
                })}
              </div>

              {!validation.ok ? (
                <p role="alert" className="rounded-sm border border-verdict-danger/50 bg-verdict-danger-soft px-3 py-2 text-sm text-verdict-danger">
                  {validation.error}
                </p>
              ) : null}
            </CardContent>
          </Card>

          {solved ? (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="rounded-lg border border-border bg-surface p-4 lg:col-span-7">
                <VennDiagramSvg
                  setCount={setCount}
                  disjointRegions={solved.disjointRegions}
                  selectedRegionMask={selectedRegion}
                  onSelectRegion={setSelectedRegion}
                />
              </div>
              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle className="text-base">Why subtract the intersection?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5 pt-3 text-xs">
                  <p className="text-text-muted">
                    Selected region:{' '}
                    <span className="font-mono text-math">
                      {maskToExclusiveLabel(selectedRegion, setCount)}
                    </span>{' '}
                    (size {solved.disjointRegions[selectedRegion] ?? 0})
                  </p>
                  <div className="max-h-60 overflow-y-auto rounded-sm border border-border">
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead className="border-b border-border bg-surface-elevated text-text-subtle">
                        <tr>
                          <th className="px-2.5 py-1.5">Term</th>
                          <th className="px-2.5 py-1.5">Mult</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/70">
                        {solved.terms.map((t, idx) => (
                          <tr key={t.mask} className="bg-bg/60">
                            <td className="px-2.5 py-1 text-text">
                              {t.sign === 1 ? '+' : '-'} {t.label}
                            </td>
                            <td className="px-2.5 py-1 text-math">
                              ×{solved.regionMaskCoverageInTerms[selectedRegion]?.[idx] ?? 0}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : null}
        </div>
      }
      solverSection={<StepSolver title="Alternating Term Trace" trace={trace} Visualization={IeStepVisualization} />}
      proofSection={
        <ProofStep
          theoremTitle="Theorem 3.3 (Principle of Inclusion–Exclusion)"
          statement="Every element belonging to exactly k sets (k >= 1) contributes net multiplicity 1 to the alternating sum."
          statementLatex="\sum_{j=1}^{k} (-1)^{j-1} \binom{k}{j} = 1 - (1 - 1)^k = 1."
          stages={[
            { kind: 'Given', text: 'An element x belonging to exactly k of the n sets, with k >= 1.', highlights: ['k >= 1'] },
            { kind: 'Reasoning', text: 'For each size j from 1 to k, x lies in C(k, j) intersections of j sets, each weighted by (-1)^(j-1).', latex: '\\sum_{j=1}^{k} (-1)^{j-1}\\binom{k}{j}' },
            { kind: 'Theorem used', text: 'Expand (1 - 1)^k = 0 using the Binomial Theorem and rearrange.', latex: '1 - (1 - 1)^k = 1 - 0 = 1' },
            { kind: 'Conclusion', text: 'Each union element is counted exactly once, and outside elements 0 times.', highlights: ['1'] },
          ]}
        />
      }
      verificationSection={
        solved ? (
          <Card>
            <CardContent className="pt-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base text-text">Explicit Labeled Universe Verification</p>
                <VerdictBadge verdict="guaranteed" detail={`Union = ${solved.unionSize}`} />
              </div>
              <p className="text-sm text-text-muted">
                Constructed {solved.directUniverseCount} distinct labeled elements across the {orderedMasks.length} disjoint Venn regions. Direct element count ({solved.directUniverseCount}) equals Inclusion–Exclusion alternating sum ({solved.unionSize}).
              </p>
            </CardContent>
          </Card>
        ) : null
      }
    />
  );
}
