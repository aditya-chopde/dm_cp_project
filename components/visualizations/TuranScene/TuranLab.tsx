'use client';

import * as React from 'react';
import Link from 'next/link';
import { type UndirectedEdge } from '@/lib/math/mantel';
import {
  analyzeTuranGraph,
  buildTuranGraph,
  validateTuranParams,
} from '@/lib/math/turan';
import { buildTuranTrace, type TuranStepState } from '@/lib/steps/turanSteps';
import type { VisualizationComponentProps } from '@/components/solver/StepSolver';
import { ModulePageTemplate } from '@/components/layout/ModulePageTemplate';
import { StepSolver } from '@/components/solver/StepSolver';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { ProofStep } from '@/components/math/ProofStep';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { GraphEditor } from '@/components/visualizations/GraphEditor/GraphEditor';

function TuranStepScene({ state }: VisualizationComponentProps<TuranStepState>) {
  const turan = buildTuranGraph(state.n, state.r);
  const partitions = new Array<number>(state.n).fill(0);
  turan.parts.forEach((verts, pIdx) => {
    for (const v of verts) partitions[v] = pIdx;
  });
  return (
    <GraphEditor
      n={state.n}
      mode="simple"
      edges={turan.edges}
      vertexPartitions={partitions}
      ariaLabel={`Turan graph T(${state.n}, ${state.r - 1})`}
    />
  );
}

export function TuranLab() {
  const [nInput, setNInput] = React.useState('7');
  const [rInput, setRInput] = React.useState('4');
  const [edges, setEdges] = React.useState<UndirectedEdge[]>(() => buildTuranGraph(7, 4).edges);

  const validation = validateTuranParams(Number(nInput), Number(rInput));
  const validN = validation.ok && validation.value ? validation.value.n : null;
  const validR = validation.ok && validation.value ? validation.value.r : null;

  React.useEffect(() => {
    if (validN !== null && validR !== null) {
      setEdges(buildTuranGraph(validN, validR).edges);
    }
  }, [validN, validR]);

  const analysis = React.useMemo(
    () => (validN !== null && validR !== null ? analyzeTuranGraph(validN, validR, edges) : null),
    [validN, validR, edges]
  );

  const trace = React.useMemo(
    () => (validN !== null && validR !== null ? buildTuranTrace(validN, validR, edges) : []),
    [validN, validR, edges]
  );

  const toggleEdge = (u: number, v: number) => {
    const a = Math.min(u, v);
    const b = Math.max(u, v);
    setEdges((prev) => {
      const exists = prev.some((e) => e.u === a && e.v === b);
      return exists ? prev.filter((e) => !(e.u === a && e.v === b)) : [...prev, { u: a, v: b }];
    });
  };

  const partitions = React.useMemo(() => {
    if (!analysis) return [];
    const arr = new Array<number>(analysis.turan.n).fill(0);
    analysis.turan.parts.forEach((verts, pIdx) => {
      for (const v of verts) arr[v] = pIdx;
    });
    return arr;
  }, [analysis]);

  const cliqueKeys = React.useMemo(() => {
    const s = new Set<string>();
    if (!analysis) return s;
    for (const clique of analysis.cliquesFound) {
      for (let i = 0; i < clique.length; i++) {
        for (let j = i + 1; j < clique.length; j++) {
          s.add(`${clique[i]}-${clique[j]}`);
        }
      }
    }
    return s;
  }, [analysis]);

  return (
    <ModulePageTemplate
      slug="turan"
      problemSection={
        <Card>
          <CardContent className="pt-5 space-y-2">
            <p className="prose-lab text-text">
              Given n vertices and a forbidden clique size r ≥ 3, what is the maximum number of edges in a simple graph containing no Kᵣ?
            </p>
            <p className="text-xs text-text-muted">
              Note: r = 3 recovers{' '}
              <Link href="/unit-3/mantel" className="text-accent underline">
                Mantel&apos;s Theorem (Module 3.9)
              </Link>.
            </p>
          </CardContent>
        </Card>
      }
      learnSection={
        <FormulaBlock
          label="3.10"
          latex="|E(T(n, r-1))| = \sum_{1 \le i < j \le r-1} |V_i|\,|V_j| \le \left(1 - \frac{1}{r-1}\right)\frac{n^2}{2}"
          caption="Vertices are divided into r - 1 parts of sizes floor(n/(r-1)) or ceil(n/(r-1))."
        />
      }
      experimentSection={
        <Card>
          <CardHeader>
            <CardTitle>Turán Graph Builder & Clique Checker</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap gap-3">
                <label className="w-32 space-y-1 text-sm">
                  <span className="text-text-muted">Vertices (n, 3..12)</span>
                  <Input type="number" value={nInput} onChange={(e) => setNInput(e.target.value)} aria-label="Vertices n" />
                </label>
                <label className="w-36 space-y-1 text-sm">
                  <span className="text-text-muted">Clique size (r, 3..n)</span>
                  <Input type="number" value={rInput} onChange={(e) => setRInput(e.target.value)} aria-label="Forbidden clique size r" />
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                {validN !== null && validR !== null ? (
                  <Button size="sm" variant="primary" onClick={() => setEdges(buildTuranGraph(validN, validR).edges)}>
                    Load T({validN}, {validR - 1})
                  </Button>
                ) : null}
                <Button size="sm" variant="ghost" onClick={() => setEdges([])}>Clear edges</Button>
              </div>
            </div>

            {!validation.ok ? (
              <p role="alert" className="rounded-sm border border-verdict-danger/50 bg-verdict-danger-soft px-3 py-2 text-sm text-verdict-danger">
                {validation.error}
              </p>
            ) : null}

            {analysis ? (
              <div className="grid gap-4 lg:grid-cols-12">
                <div className="rounded-md border border-border bg-bg p-3 lg:col-span-7">
                  <GraphEditor
                    n={analysis.turan.n}
                    mode="simple"
                    edges={edges}
                    onToggleSimpleEdge={toggleEdge}
                    vertexPartitions={partitions}
                    highlightedEdgeKeys={cliqueKeys}
                    ariaLabel={`Turan graph editor on ${analysis.turan.n} vertices`}
                  />
                </div>
                <div className="space-y-2.5 rounded-md border border-border bg-bg p-4 text-xs lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-text-subtle">Part sizes</span>
                    <span className="font-mono text-text">[{analysis.turan.partSizes.join(', ')}]</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-text-subtle">Your edges vs. T bound</span>
                    <span className="font-mono text-text">
                      {analysis.userEdgeCount} / {analysis.turan.exactEdgeCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-text-subtle">Approx upper bound</span>
                    <span className="font-mono text-text-muted">{analysis.turan.approxUpperBound.toFixed(2)}</span>
                  </div>
                  <div className="pt-1">
                    <VerdictBadge
                      verdict={analysis.exceedsTuranBound ? 'guaranteed' : 'verified-exhaustive'}
                      detail={analysis.isKrFree ? `K_${analysis.turan.r}-free` : `${analysis.cliquesFound.length} clique(s)`}
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      }
      solverSection={<StepSolver title="Turán Partition & Bound Trace" trace={trace} Visualization={TuranStepScene} />}
      proofSection={
        <ProofStep
          theoremTitle="Theorem 3.10 (Turán's Theorem)"
          statement="Among all K_r-free simple graphs on n vertices, T(n, r-1) uniquely maximizes the edge count."
          statementLatex="|E(G)| \le |E(T(n, r-1))|."
          stages={[
            { kind: 'Given', text: 'A K_r-free graph G on n vertices with maximum possible edge count.', highlights: ['K_r-free'] },
            { kind: 'Reasoning', text: 'By Zykov symmetrization (replacing non-adjacent vertices of unequal degree with copies of the higher-degree vertex), an extremal graph must be complete multipartite with at most r - 1 parts.', latex: 'G \\cong K_{n_1, n_2, \\dots, n_{r-1}}' },
            { kind: 'Theorem used', text: 'If two parts differ by >= 2 vertices, moving one vertex from the larger to the smaller increases |V_i||V_j| strictly.', latex: '(a-1)(b+1) - ab = a - b - 1 > 0 \\quad (a \\ge b + 2)' },
            { kind: 'Conclusion', text: 'All part sizes differ by at most 1, uniquely yielding T(n, r - 1).', highlights: ['T(n, r-1)'] },
          ]}
        />
      }
      verificationSection={
        analysis ? (
          <Card>
            <CardContent className="pt-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base text-text">Exact Part-Sum vs. Clique Search</p>
                <VerdictBadge verdict="verified-exhaustive" detail={`T(${analysis.turan.n},${analysis.turan.partsCount}) = ${analysis.turan.exactEdgeCount}`} />
              </div>
              <p className="text-sm text-text-muted">
                Exact edge count summed over parts is {analysis.turan.exactEdgeCount} (actual edges in T({analysis.turan.n}, {analysis.turan.partsCount}): {analysis.turan.edges.length}); clique search over current graph found {analysis.cliquesFound.length} K_{analysis.turan.r} clique(s).
              </p>
            </CardContent>
          </Card>
        ) : null
      }
    />
  );
}
