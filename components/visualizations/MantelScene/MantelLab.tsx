'use client';

import * as React from 'react';
import {
  analyzeMantelGraph,
  buildExtremalBipartiteEdges,
  GRAPH_EDITOR_LIMITS,
  validateMantelVertices,
  type UndirectedEdge,
} from '@/lib/math/mantel';
import { buildMantelTrace, type MantelStepState } from '@/lib/steps/mantelSteps';
import type { VisualizationComponentProps } from '@/components/solver/StepSolver';
import { ModulePageTemplate } from '@/components/layout/ModulePageTemplate';
import { StepSolver } from '@/components/solver/StepSolver';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { ProofStep } from '@/components/math/ProofStep';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { GraphEditor } from '@/components/visualizations/GraphEditor/GraphEditor';

function MantelStepScene({ state }: VisualizationComponentProps<MantelStepState>) {
  const keys = new Set<string>();
  for (const [a, b, c] of state.triangles) {
    keys.add(`${a}-${b}`);
    keys.add(`${a}-${c}`);
    keys.add(`${b}-${c}`);
  }
  if (state.witnessEdge) {
    const [u, v] = state.witnessEdge;
    keys.add(`${Math.min(u, v)}-${Math.max(u, v)}`);
  }
  return <GraphEditor n={state.n} mode="simple" edges={state.edges} highlightedEdgeKeys={keys} />;
}

export function MantelLab() {
  const [n, setN] = React.useState(6);
  const [edges, setEdges] = React.useState<UndirectedEdge[]>(() => buildExtremalBipartiteEdges(6).edges);
  const animTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (animTimerRef.current !== null) window.clearInterval(animTimerRef.current);
    };
  }, []);

  const valid = validateMantelVertices(n);
  const analysis = React.useMemo(
    () => (valid.ok ? analyzeMantelGraph(n, edges) : null),
    [n, edges, valid.ok]
  );

  const trace = React.useMemo(
    () => (valid.ok ? buildMantelTrace(n, edges) : []),
    [n, edges, valid.ok]
  );

  const changeVertexCount = (nextN: number) => {
    if (nextN < GRAPH_EDITOR_LIMITS.minVertices || nextN > GRAPH_EDITOR_LIMITS.maxVertices) return;
    if (animTimerRef.current !== null) window.clearInterval(animTimerRef.current);
    setN(nextN);
    setEdges((prev) => prev.filter((e) => e.u < nextN && e.v < nextN));
  };

  const toggleEdge = (u: number, v: number) => {
    const a = Math.min(u, v);
    const b = Math.max(u, v);
    setEdges((prev) => {
      const exists = prev.some((e) => e.u === a && e.v === b);
      return exists ? prev.filter((e) => !(e.u === a && e.v === b)) : [...prev, { u: a, v: b }];
    });
  };

  const animateExtremal = () => {
    if (animTimerRef.current !== null) window.clearInterval(animTimerRef.current);
    const extremal = buildExtremalBipartiteEdges(n).edges;
    setEdges([]);
    let idx = 0;
    animTimerRef.current = window.setInterval(() => {
      idx++;
      setEdges(extremal.slice(0, idx));
      if (idx >= extremal.length && animTimerRef.current !== null) {
        window.clearInterval(animTimerRef.current);
        animTimerRef.current = null;
      }
    }, 65);
  };

  const triKeys = React.useMemo(() => {
    const s = new Set<string>();
    if (!analysis) return s;
    for (const [a, b, c] of analysis.triangles) {
      s.add(`${a}-${b}`);
      s.add(`${a}-${c}`);
      s.add(`${b}-${c}`);
    }
    return s;
  }, [analysis]);

  const meterPct = analysis
    ? Math.min(100, Math.round((analysis.edgeCount / Math.max(1, analysis.maxTriangleFreeEdges + 2)) * 100))
    : 0;

  return (
    <ModulePageTemplate
      slug="mantel"
      problemSection={
        <Card>
          <CardContent className="pt-5 space-y-2">
            <p className="prose-lab text-text">
              What is the largest number of edges a simple graph on n vertices can have without containing any triangle (K₃)?
            </p>
          </CardContent>
        </Card>
      }
      learnSection={
        <FormulaBlock
          label="3.9"
          latex="|E(G)| > \left\lfloor \frac{n^2}{4} \right\rfloor \implies G \text{ contains a triangle } K_3"
          caption="Equality holds for the balanced complete bipartite graph K_{floor(n/2), ceil(n/2)}."
        />
      }
      experimentSection={
        <Card>
          <CardHeader>
            <CardTitle>Interactive Graph Editor (n ≤ 12)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-text-muted">Vertices: {n}</span>
                <Button size="sm" variant="outline" onClick={() => changeVertexCount(n - 1)} disabled={n <= 2}>- Vertex</Button>
                <Button size="sm" variant="outline" onClick={() => changeVertexCount(n + 1)} disabled={n >= 12}>+ Vertex</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="primary" onClick={animateExtremal}>
                  Build extremal graph K(⌊n/2⌋, ⌈n/2⌉)
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEdges([])}>Clear edges</Button>
              </div>
            </div>

            {analysis ? (
              <div className="grid gap-4 lg:grid-cols-12">
                <div className="rounded-md border border-border bg-bg p-3 lg:col-span-7">
                  <GraphEditor
                    n={n}
                    mode="simple"
                    edges={edges}
                    onToggleSimpleEdge={toggleEdge}
                    highlightedEdgeKeys={triKeys}
                    ariaLabel={`Mantel graph editor with ${n} vertices and ${analysis.edgeCount} edges`}
                  />
                  <p className="mt-2 text-center text-xs text-text-subtle">
                    Click two vertices to add or remove an edge; click an existing edge to remove it.
                  </p>
                </div>

                <div className="space-y-3 rounded-md border border-border bg-bg p-4 text-sm lg:col-span-5">
                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-xs">
                      <span>Edges: {analysis.edgeCount}</span>
                      <span>Bound ⌊n²/4⌋ = {analysis.maxTriangleFreeEdges}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-sm border border-border bg-surface">
                      <div
                        className={analysis.exceedsBound ? 'h-full bg-verdict-danger' : 'h-full bg-accent'}
                        style={{ width: `${meterPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-text-muted">Triangles: {analysis.triangles.length}</span>
                    <VerdictBadge
                      verdict={analysis.exceedsBound ? 'guaranteed' : 'verified-exhaustive'}
                      detail={analysis.isTriangleFree ? 'Triangle-free' : `${analysis.triangles.length} found`}
                    />
                  </div>

                  {analysis.exceedsBound ? (
                    <p className="rounded-sm border border-verdict-guaranteed/45 bg-verdict-guaranteed-soft p-2.5 text-xs text-verdict-guaranteed">
                      |E| = {analysis.edgeCount} &gt; {analysis.maxTriangleFreeEdges}: a triangle must exist (e.g. vertices {analysis.triangles[0]!.map((v) => v + 1).join(', ')}).
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      }
      solverSection={<StepSolver title="Mantel Bound Trace" trace={trace} Visualization={MantelStepScene} />}
      proofSection={
        <ProofStep
          theoremTitle="Theorem 3.9 (Mantel's Theorem)"
          statement="Every triangle-free simple graph on n vertices has at most floor(n² / 4) edges."
          statementLatex="|E(G)| \le \left\lfloor \frac{n^2}{4} \right\rfloor."
          stages={[
            { kind: 'Given', text: 'A triangle-free graph G = (V, E) on n vertices.', highlights: ['G', 'triangle-free'] },
            { kind: 'Reasoning', text: 'For any edge uv in E, u and v share no common neighbor, so d(u) + d(v) <= n. Summing over all edges gives sum d(v)² <= n|E|.', latex: 'd(u) + d(v) \\le n \\implies \\sum_{v\\in V} d(v)^2 \\le n|E|' },
            { kind: 'Theorem used', text: 'Apply Cauchy–Schwarz: (sum d(v))² <= n · sum d(v)².', latex: '4|E|^2 = \\left(\\sum_{v\\in V} d(v)\\right)^2 \\le n\\sum_{v\\in V} d(v)^2 \\le n^2|E|' },
            { kind: 'Conclusion', text: 'Dividing by 4|E| yields |E| <= n² / 4, hence |E| <= floor(n² / 4).', highlights: ['floor(n^2/4)'] },
          ]}
        />
      }
      verificationSection={
        analysis ? (
          <Card>
            <CardContent className="pt-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base text-text">Exhaustive Triangle Search & Degree-Sum Check</p>
                <VerdictBadge verdict={analysis.exceedsBound ? 'guaranteed' : 'verified-exhaustive'} />
              </div>
              <p className="text-sm text-text-muted">
                Checked all C({n}, 3) = {(n * (n - 1) * (n - 2)) / 6} vertex triples: found {analysis.triangles.length} triangle(s).
                {analysis.degreeSumWitness
                  ? ` Edge (${analysis.degreeSumWitness.u + 1}, ${analysis.degreeSumWitness.v + 1}) has d(u)+d(v) = ${analysis.degreeSumWitness.sum} > ${n}, guaranteeing a shared neighbor.`
                  : ''}
              </p>
            </CardContent>
          </Card>
        ) : null
      }
    />
  );
}
