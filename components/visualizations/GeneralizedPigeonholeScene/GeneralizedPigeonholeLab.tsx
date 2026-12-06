'use client';

import * as React from 'react';
import {
  analyzeGeneralizedPigeonhole,
  validateGeneralizedPigeonhole,
} from '@/lib/math/generalizedPigeonhole';
import { PIGEONHOLE_LIMITS } from '@/lib/math/pigeonhole';
import { buildGeneralizedPigeonholeTrace } from '@/lib/steps/generalizedPigeonholeSteps';
import { ModulePageTemplate } from '@/components/layout/ModulePageTemplate';
import { StepSolver } from '@/components/solver/StepSolver';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { Katex } from '@/components/math/Katex';
import { ProofStep } from '@/components/math/ProofStep';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { GeneralizedPigeonholeScene } from './GeneralizedPigeonholeScene';

export function GeneralizedPigeonholeLab() {
  const [formMode, setFormMode] = React.useState<'direct' | 'km'>('direct');
  const [objectsInput, setObjectsInput] = React.useState('25');
  const [boxesInput, setBoxesInput] = React.useState('6');
  const [kInput, setKInput] = React.useState('4');

  const effectiveN =
    formMode === 'km'
      ? Number(kInput) * Number(boxesInput) + 1
      : Number(objectsInput);
  const effectiveM = Number(boxesInput);
  const validation = validateGeneralizedPigeonhole(effectiveN, effectiveM);

  const analysis = React.useMemo(
    () =>
      validation.ok && validation.value
        ? analyzeGeneralizedPigeonhole(
            validation.value.objects,
            validation.value.boxes
          )
        : null,
    [validation]
  );

  const trace = React.useMemo(() => {
    if (!validation.ok || !validation.value) return [];
    return buildGeneralizedPigeonholeTrace(
      validation.value.objects,
      validation.value.boxes
    );
  }, [validation]);

  return (
    <ModulePageTemplate
      slug="generalized-pigeonhole"
      problemSection={
        <Card>
          <CardContent className="pt-5 space-y-3">
            <p className="prose-lab text-text">
              If <Katex math="n = 25" /> objects are distributed into{' '}
              <Katex math="m = 6" /> boxes, what is the minimum number of objects
              guaranteed to appear in at least one box?
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setFormMode('direct');
                  setObjectsInput('25');
                  setBoxesInput('6');
                }}
              >
                Preset: 25 objects, 6 boxes → 5
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setFormMode('direct');
                  setObjectsInput('100');
                  setBoxesInput('12');
                }}
              >
                Preset: 100 people, 12 months (formula)
              </Button>
            </div>
          </CardContent>
        </Card>
      }
      learnSection={
        <div className="space-y-3">
          <FormulaBlock
            label="3.2"
            latex="\max_i |B_i| \ge \left\lceil \frac{n}{m} \right\rceil \qquad \Longleftrightarrow \qquad \bigl(n > k\cdot m \implies \exists\, i,\; |B_i| \ge k+1\bigr)"
            caption="Even the flattest possible round-robin spread leaves n mod m boxes with an extra object."
          />
        </div>
      }
      experimentSection={
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle>Parameters & Problem Form</CardTitle>
            <div className="flex gap-1.5">
              <Button
                size="sm"
                variant={formMode === 'direct' ? 'primary' : 'outline'}
                onClick={() => setFormMode('direct')}
              >
                Standard (n, m)
              </Button>
              <Button
                size="sm"
                variant={formMode === 'km' ? 'primary' : 'outline'}
                onClick={() => setFormMode('km')}
              >
                Form n &gt; k·m
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {formMode === 'direct' ? (
                <label className="space-y-1 text-sm">
                  <span className="text-text-muted">Objects (n)</span>
                  <Input
                    type="number"
                    value={objectsInput}
                    onChange={(e) => setObjectsInput(e.target.value)}
                    aria-label="Objects n"
                  />
                </label>
              ) : (
                <label className="space-y-1 text-sm">
                  <span className="text-text-muted">
                    Threshold multiplier (k), sets n = k·m + 1
                  </span>
                  <Input
                    type="number"
                    value={kInput}
                    onChange={(e) => setKInput(e.target.value)}
                    aria-label="Multiplier k"
                  />
                </label>
              )}
              <label className="space-y-1 text-sm">
                <span className="text-text-muted">Boxes (m)</span>
                <Input
                  type="number"
                  value={boxesInput}
                  onChange={(e) => setBoxesInput(e.target.value)}
                  aria-label="Boxes m"
                />
              </label>
            </div>

            {!validation.ok ? (
              <p
                role="alert"
                className="rounded-sm border border-verdict-danger/50 bg-verdict-danger-soft px-3 py-2 text-sm text-verdict-danger"
              >
                {validation.error}
              </p>
            ) : null}

            {analysis && !analysis.canAnimate ? (
              <div className="rounded-sm border border-verdict-observed/50 bg-verdict-observed-soft px-3.5 py-2.5 text-sm text-verdict-observed">
                Too large to animate (limits: objects ≤{' '}
                {PIGEONHOLE_LIMITS.maxAnimatedObjects}, boxes ≤{' '}
                {PIGEONHOLE_LIMITS.maxAnimatedBoxes}); showing the counting
                method instead.
              </div>
            ) : null}

            {analysis ? (
              <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-3">
                <div className="rounded-sm border border-border bg-bg p-3">
                  <p className="text-xs text-text-subtle">Guaranteed minimum max</p>
                  <p className="mt-1 font-mono text-lg text-text">
                    {analysis.ceilValue}
                  </p>
                </div>
                <div className="rounded-sm border border-border bg-bg p-3">
                  <p className="text-xs text-text-subtle">
                    Boxes at ⌈n/m⌉ vs ⌊n/m⌋
                  </p>
                  <p className="mt-1 font-mono text-sm text-text">
                    {analysis.extraBoxesCount} at {analysis.ceilValue},{' '}
                    {analysis.boxes - analysis.extraBoxesCount} at{' '}
                    {analysis.floorValue}
                  </p>
                </div>
                <div className="flex items-center justify-start rounded-sm border border-border bg-bg p-3">
                  <VerdictBadge
                    verdict="guaranteed"
                    detail={`${analysis.objects} > ${analysis.kValue}·${analysis.boxes}`}
                  />
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      }
      solverSection={
        <StepSolver
          title="Round-Robin Extremal Balance Trace"
          trace={trace}
          Visualization={GeneralizedPigeonholeScene}
        />
      }
      proofSection={
        <ProofStep
          theoremTitle="Theorem 3.2 (Generalized Pigeonhole Principle)"
          statement="If n objects are placed into m boxes, then at least one box contains at least ceil(n/m) objects."
          statementLatex="\exists\, i \in \{1,\dots,m\},\; |B_i| \ge \left\lceil \frac{n}{m} \right\rceil."
          stages={[
            {
              kind: 'Given',
              text: 'Positive integers n (objects) and m (boxes).',
              highlights: ['n', 'm'],
            },
            {
              kind: 'Assumption',
              text: 'Suppose for contradiction that every box holds at most ceil(n/m) - 1 objects.',
              latex: '|B_i| \\le \\left\\lceil \\frac{n}{m} \\right\\rceil - 1 \\quad \\forall i',
              highlights: ['ceil(n/m) - 1'],
            },
            {
              kind: 'Reasoning',
              text: 'Since ceil(n/m) < n/m + 1, we have ceil(n/m) - 1 < n/m. Multiplying by m gives total objects strictly less than n.',
              latex: '\\sum_{i=1}^{m} |B_i| \\le m\\left(\\left\\lceil \\frac{n}{m} \\right\\rceil - 1\\right) < m \\cdot \\frac{n}{m} = n',
            },
            {
              kind: 'Conclusion',
              text: 'This contradicts the existence of n objects, so some box holds at least ceil(n/m) objects.',
              highlights: ['ceil(n/m)'],
            },
          ]}
        />
      }
      verificationSection={
        analysis ? (
          <Card>
            <CardContent className="pt-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base text-text">
                  Inequality & Extremal Sum Check
                </p>
                <VerdictBadge verdict="guaranteed" />
              </div>
              <FormulaBlock
                latex={`m\\left(\\left\\lceil\\frac{${analysis.objects}}{${analysis.boxes}}\\right\\rceil - 1\\right) = ${analysis.boxes}\\cdot ${analysis.ceilValue - 1} = ${analysis.boxes * (analysis.ceilValue - 1)} < ${analysis.objects}`}
                caption="Max capacity if no box reached ceil(n/m) is strictly below n."
              />
            </CardContent>
          </Card>
        ) : null
      }
    />
  );
}
