'use client';

import * as React from 'react';
import {
  edgeCountK,
  findMonochromaticTriangles,
  k5TriangleFreeColoring,
  validateRamseyVertices,
  type EdgeColor,
  type RamseyExhaustiveK6Result,
} from '@/lib/math/ramsey';
import { buildRamseyTrace, type RamseyStepState } from '@/lib/steps/ramseySteps';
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

function triangleEdgeSet(
  n: number,
  triangles: ReturnType<typeof findMonochromaticTriangles>
): Set<string> {
  const keys = new Set<string>();
  for (const t of triangles) {
    const [a, b, c] = t.vertices;
    keys.add(`${a}-${b}`);
    keys.add(`${a}-${c}`);
    keys.add(`${b}-${c}`);
  }
  return keys;
}

function RamseyStepScene({ state }: VisualizationComponentProps<RamseyStepState>) {
  const triKeys = triangleEdgeSet(state.n, state.triangles);
  const focusSet = state.focusVertex !== null ? new Set([state.focusVertex]) : undefined;
  return (
    <GraphEditor
      n={state.n}
      mode="ramsey"
      ramseyColors={state.colors}
      highlightedEdgeKeys={triKeys}
      highlightedVertices={focusSet}
      ariaLabel={`Ramsey step graph on K_${state.n}`}
    />
  );
}

export function RamseyLab() {
  const [nInput, setNInput] = React.useState('6');
  const [colors, setColors] = React.useState<EdgeColor[]>(() => {
    const count = edgeCountK(6);
    return Array.from({ length: count }, (_, i) => (i % 2 === 0 ? 'red' : 'blue'));
  });
  const [k6Result, setK6Result] = React.useState<RamseyExhaustiveK6Result | null>(null);
  const [k6Progress, setK6Progress] = React.useState<{ checked: number; total: number } | null>(null);

  const validation = validateRamseyVertices(Number(nInput));
  const validN = validation.ok && validation.value ? validation.value : null;

  React.useEffect(() => {
    if (validN === null) return;
    const needed = edgeCountK(validN);
    setColors((prev) =>
      prev.length === needed ? prev : new Array<EdgeColor>(needed).fill('uncolored')
    );
  }, [validN]);

  const triangles = React.useMemo(
    () => (validN !== null ? findMonochromaticTriangles(validN, colors) : []),
    [validN, colors]
  );

  const trace = React.useMemo(
    () => (validN !== null ? buildRamseyTrace(validN, colors) : []),
    [validN, colors]
  );

  const cycleEdge = (idx: number) => {
    setColors((prev) => {
      const next = prev.slice();
      const cur = next[idx] ?? 'uncolored';
      next[idx] = cur === 'uncolored' ? 'red' : cur === 'red' ? 'blue' : 'uncolored';
      return next;
    });
  };

  const applyRandomColoring = () => {
    if (validN === null) return;
    const count = edgeCountK(validN);
    setColors(Array.from({ length: count }, () => (Math.random() < 0.5 ? 'red' : 'blue')));
  };

  const loadK5Counterexample = () => {
    setNInput('5');
    setColors(k5TriangleFreeColoring());
  };

  const runK6Worker = () => {
    setK6Result(null);
    setK6Progress({ checked: 0, total: 32_768 });
    const worker = new Worker(new URL('../../../workers/ramsey.worker.ts', import.meta.url));
    worker.onmessage = (e) => {
      if (e.data.type === 'progress') {
        setK6Progress({ checked: e.data.checked, total: e.data.total });
      } else if (e.data.type === 'done') {
        setK6Result(e.data);
        setK6Progress(null);
        worker.terminate();
      }
    };
    worker.postMessage({ type: 'verify-k6' });
  };

  const highlightedKeys = React.useMemo(
    () => (validN !== null ? triangleEdgeSet(validN, triangles) : new Set<string>()),
    [validN, triangles]
  );

  return (
    <ModulePageTemplate
      slug="ramsey"
      problemSection={
        <Card>
          <CardContent className="pt-5 space-y-3">
            <p className="prose-lab text-text">
              In any party of 6 people where every pair are either mutual friends (red) or strangers (blue), must there exist 3 people who are all mutual friends or all mutual strangers?
            </p>
            <p className="text-xs text-text-subtle">
              Scope note: this module demonstrates R(3, 3) = 6 specifically; computing general Ramsey numbers R(s, t) is outside this laboratory.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={loadK5Counterexample}>
                K₅ triangle-free counterexample
              </Button>
              <Button size="sm" variant="outline" onClick={() => setNInput('6')}>
                K₆ (R(3,3) = 6)
              </Button>
            </div>
          </CardContent>
        </Card>
      }
      learnSection={
        <FormulaBlock
          label="3.8"
          latex="R(3,3) = 6 \quad \bigl(\text{K}_5 \text{ has a triangle-free 2-coloring; every 2-coloring of } \text{K}_6 \text{ has } K_3\bigr)"
          caption="Blue edges are dashed and red edges are solid so color is never the sole indicator."
        />
      }
      experimentSection={
        <Card>
          <CardHeader>
            <CardTitle>Complete Graph Kₙ 2-Coloring Editor (n ≤ 8)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <label className="w-40 space-y-1 text-sm">
                <span className="text-text-muted">Vertices (n, 3..8)</span>
                <Input type="number" value={nInput} onChange={(e) => setNInput(e.target.value)} aria-label="Vertices n" />
              </label>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={applyRandomColoring}>Random 2-coloring</Button>
                <Button size="sm" variant="ghost" onClick={() => validN && setColors(new Array(edgeCountK(validN)).fill('uncolored'))}>Clear</Button>
              </div>
            </div>

            {!validation.ok ? (
              <p role="alert" className="rounded-sm border border-verdict-danger/50 bg-verdict-danger-soft px-3 py-2 text-sm text-verdict-danger">
                {validation.error}
              </p>
            ) : null}

            {validN !== null ? (
              <div className="grid gap-4 lg:grid-cols-12">
                <div className="rounded-md border border-border bg-bg p-3 lg:col-span-7">
                  <GraphEditor
                    n={validN}
                    mode="ramsey"
                    ramseyColors={colors}
                    onCycleRamseyEdge={cycleEdge}
                    highlightedEdgeKeys={highlightedKeys}
                    ariaLabel={`Interactive K_${validN} edge coloring`}
                  />
                  <p className="mt-2 text-center text-xs text-text-subtle">
                    Click any edge to cycle: uncolored → red (solid) → blue (dashed).
                  </p>
                </div>
                <div className="space-y-3 rounded-md border border-border bg-bg p-4 text-sm lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-text-subtle">Live Triangle Detector</span>
                    <VerdictBadge
                      verdict={validN >= 6 && colors.every((c) => c !== 'uncolored') ? 'guaranteed' : 'observed'}
                    />
                  </div>
                  {triangles.length > 0 ? (
                    <div className="space-y-1.5">
                      <p className="font-medium text-verdict-guaranteed">
                        Monochromatic triangle found ({triangles.length} total).
                      </p>
                      <ul className="space-y-1 font-mono text-xs text-text-muted max-h-40 overflow-y-auto">
                        {triangles.slice(0, 10).map((t, i) => (
                          <li key={i}>
                            ({t.vertices.map((v) => v + 1).join(', ')}) — {t.color}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-text-muted">
                      No monochromatic triangle detected yet{validN >= 6 ? ' (finish coloring all edges to trigger the K₆ guarantee).' : '.'}
                    </p>
                  )}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      }
      solverSection={<StepSolver title="Ramsey R(3,3) Trace" trace={trace} Visualization={RamseyStepScene} />}
      proofSection={
        <ProofStep
          theoremTitle="Theorem 3.8 (R(3,3) = 6)"
          statement="Every red/blue edge-coloring of K_6 contains a monochromatic triangle, whereas K_5 does not."
          statementLatex="R(3,3) = 6."
          stages={[
            { kind: 'Given', text: 'Pick any vertex v in K_6. It has 5 incident edges, each colored red or blue.', highlights: ['v', '5 edges'] },
            { kind: 'Theorem used', text: 'By Generalized Pigeonhole, at least ceil(5/2) = 3 edges from v share one color (without loss of generality, red) to neighbors a, b, c.', latex: '\\lceil 5/2 \\rceil = 3' },
            { kind: 'Reasoning', text: 'If any edge among {a, b, c} is red, it forms a red triangle with v. Otherwise all three edges ab, bc, ac are blue, forming a blue triangle.', latex: '(v,a,b)\\text{ red} \\;\\lor\\; (a,b,c)\\text{ blue}' },
            { kind: 'Conclusion', text: 'Thus K_6 always has a monochromatic K_3, while the red pentagon / blue pentagram on K_5 avoids one.', highlights: ['R(3,3) = 6'] },
          ]}
        />
      }
      verificationSection={
        <Card>
          <CardContent className="pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-serif text-base text-text">Exhaustive Check of All 2¹⁵ = 32,768 Colorings of K₆</p>
              {k6Result ? <VerdictBadge verdict="verified-exhaustive" detail="32,768 checked" /> : null}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm" variant="primary" onClick={runK6Worker} disabled={k6Progress !== null}>
                {k6Progress ? `Checking ${k6Progress.checked.toLocaleString()} / 32,768...` : 'Verify all 32,768 colorings of K₆'}
              </Button>
              {k6Result ? (
                <span className="font-mono text-xs text-text">
                  Checked {k6Result.totalColorings.toLocaleString()} colorings → {k6Result.triangleFreeCount} triangle-free (100% contain a monochromatic K₃).
                </span>
              ) : null}
            </div>
          </CardContent>
        </Card>
      }
    />
  );
}
