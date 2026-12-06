'use client';

import * as React from 'react';
import {
  analyzePigeonhole,
  PIGEONHOLE_LIMITS,
  runPigeonholeTrial,
  validatePigeonhole,
  type PigeonholeTrialResult,
  type PlacementStrategy,
} from '@/lib/math/pigeonhole';
import { formatBigInt } from '@/lib/math/core';
import { buildPigeonholeTrace } from '@/lib/steps/pigeonholeSteps';
import { useSessionStore } from '@/lib/store/sessionStore';
import { ModulePageTemplate } from '@/components/layout/ModulePageTemplate';
import { StepSolver } from '@/components/solver/StepSolver';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { Katex } from '@/components/math/Katex';
import { ProofStep } from '@/components/math/ProofStep';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { ExperimentHistoryPanel } from '@/components/solver/ExperimentHistoryPanel';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { PigeonholeScene } from './PigeonholeScene';
import { PigeonholeControls } from './PigeonholeControls';

function deterministicInitialRng(): () => number {
  let s = 1337;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function PigeonholeLab() {
  const [objectsInput, setObjectsInput] = React.useState('13');
  const [boxesInput, setBoxesInput] = React.useState('12');
  const [strategy, setStrategy] = React.useState<PlacementStrategy>('random');
  const [trial, setTrial] = React.useState<PigeonholeTrialResult>(() =>
    runPigeonholeTrial(13, 12, 'random', undefined, deterministicInitialRng())
  );
  const [selectedObject, setSelectedObject] = React.useState<number | null>(0);
  const [customBoxes, setCustomBoxes] = React.useState<number[]>([]);

  const recordExperiment = useSessionStore((s) => s.recordExperiment);
  const history = useSessionStore((s) => s.experimentHistory);

  const validation = validatePigeonhole(Number(objectsInput), Number(boxesInput));
  const valObjects = validation.ok && validation.value ? validation.value.objects : null;
  const valBoxes = validation.ok && validation.value ? validation.value.boxes : null;

  const analysis = React.useMemo(
    () => (valObjects !== null && valBoxes !== null ? analyzePigeonhole(valObjects, valBoxes) : null),
    [valObjects, valBoxes]
  );

  React.useEffect(() => {
    if (valObjects === null || valBoxes === null) return;
    if (valObjects <= PIGEONHOLE_LIMITS.maxAnimatedObjects && valBoxes <= PIGEONHOLE_LIMITS.maxAnimatedBoxes) {
      const defaults = Array.from({ length: valObjects }, (_, i) => i % valBoxes);
      setCustomBoxes(defaults);
      setSelectedObject(0);
      setTrial(runPigeonholeTrial(valObjects, valBoxes, strategy, strategy === 'custom' ? defaults : undefined));
    }
  }, [valObjects, valBoxes, strategy]);

  const runNewTrial = React.useCallback(
    (strat: PlacementStrategy, overrideCustom?: number[]) => {
      if (valObjects === null || valBoxes === null) return;
      if (valObjects > PIGEONHOLE_LIMITS.maxAnimatedObjects || valBoxes > PIGEONHOLE_LIMITS.maxAnimatedBoxes) return;
      const nextTrial = runPigeonholeTrial(valObjects, valBoxes, strat, strat === 'custom' ? overrideCustom ?? customBoxes : undefined);
      setTrial(nextTrial);
      recordExperiment({
        moduleSlug: 'pigeonhole',
        paramsLabel: `n=${valObjects}, m=${valBoxes} (${strat})`,
        outcomeLabel: nextTrial.hasCollision ? `Collision (Box ${nextTrial.firstCollisionBox! + 1})` : 'No collision',
        hadCollision: nextTrial.hasCollision,
        maxOccupancy: nextTrial.maxOccupancy,
        averageOccupancy: nextTrial.averageOccupancy,
      });
    },
    [valObjects, valBoxes, customBoxes, recordExperiment]
  );

  const trace = React.useMemo(
    () => (valObjects !== null && valBoxes !== null ? buildPigeonholeTrace(valObjects, valBoxes, strategy, trial) : []),
    [valObjects, valBoxes, strategy, trial]
  );

  const moduleTrials = history.filter((h) => h.moduleSlug === 'pigeonhole');
  const observedCollisions = moduleTrials.filter((h) => h.hadCollision).length;

  const handleAssignBox = (boxIdx: number) => {
    if (selectedObject === null || valObjects === null) return;
    const next = customBoxes.slice();
    next[selectedObject] = boxIdx;
    setCustomBoxes(next);
    setSelectedObject(selectedObject + 1 < valObjects ? selectedObject + 1 : 0);
    runNewTrial('custom', next);
  };

  return (
    <ModulePageTemplate
      slug="pigeonhole"
      problemSection={
        <Card>
          <CardContent className="pt-5 space-y-3">
            <p className="prose-lab text-text">
              Suppose <Katex math="n = 13" /> students are in a room and there are{' '}
              <Katex math="m = 12" /> birth months. Can every student have a distinct birth month?
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => { setObjectsInput('13'); setBoxesInput('12'); }}>
                Preset: 13 students, 12 months
              </Button>
              <Button size="sm" variant="outline" onClick={() => { setObjectsInput('8'); setBoxesInput('10'); }}>
                Preset: 8 objects, 10 boxes (n ≤ m)
              </Button>
              <Button size="sm" variant="outline" onClick={() => { setObjectsInput('1000'); setBoxesInput('365'); }}>
                Preset: 1000 objects, 365 boxes (formula mode)
              </Button>
            </div>
          </CardContent>
        </Card>
      }
      learnSection={
        <div className="space-y-3">
          <FormulaBlock
            label="3.1"
            latex="n > m \implies \text{at least one box contains } \ge 2 \text{ objects}"
            caption="Dirichlet's Pigeonhole Principle: a function from an n-set to an m-set with n > m cannot be injective."
          />
          <p className="prose-lab text-text-muted">
            When <Katex math="n \le m" />, a collision may still happen in random trials, but it is{' '}
            <strong>possible, not guaranteed</strong>.
          </p>
        </div>
      }
      experimentSection={
        <div className="space-y-4">
          <PigeonholeControls
            objectsInput={objectsInput}
            boxesInput={boxesInput}
            onObjectsChange={setObjectsInput}
            onBoxesChange={setBoxesInput}
            strategy={strategy}
            onStrategyChange={setStrategy}
            error={validation.ok ? undefined : validation.error}
            analysis={analysis}
            selectedObject={selectedObject}
            onSelectObject={setSelectedObject}
            customBoxes={customBoxes}
            onAssignBox={handleAssignBox}
            onDistributeAgain={() => runNewTrial(strategy)}
          />
          <ExperimentHistoryPanel moduleSlug="pigeonhole" />
        </div>
      }
      solverSection={<StepSolver title="Pigeonhole Trace" trace={trace} Visualization={PigeonholeScene} />}
      proofSection={
        <ProofStep
          theoremTitle="Theorem 3.1 (Pigeonhole Principle)"
          statement="If n > m objects are placed into m boxes, then at least one box contains at least 2 objects."
          statementLatex="n > m \implies \exists\, i \in \{1,\dots,m\},\; |B_i| \ge 2."
          stages={[
            { kind: 'Given', text: 'A distribution of n objects into m boxes B_1, ..., B_m with n > m.', highlights: ['n', 'm'] },
            { kind: 'Assumption', text: 'Suppose for contradiction that every box contains at most 1 object.', latex: '|B_i| \\le 1 \\quad \\forall i', highlights: ['|B_i|'] },
            { kind: 'Reasoning', text: 'Summing capacities across all m boxes bounds the total at most m < n.', latex: '\\sum_{i=1}^{m} |B_i| \\le m < n' },
            { kind: 'Conclusion', text: 'Contradiction; at least one box holds at least 2 objects.', highlights: ['|B_i| >= 2'] },
          ]}
        />
      }
      verificationSection={
        analysis ? (
          <Card>
            <CardContent className="pt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base text-text">Exact No-Collision Probability vs. Observed Trials</p>
                <VerdictBadge verdict={analysis.collisionGuaranteed ? 'guaranteed' : 'observed'} />
              </div>
              <FormulaBlock
                latex={
                  analysis.collisionGuaranteed
                    ? `P(\\text{no collision}) = 0 \\quad (n = ${analysis.objects} > m = ${analysis.boxes})`
                    : `P(\\text{no collision}) = \\frac{${formatBigInt(analysis.noCollisionNum)}}{${formatBigInt(analysis.noCollisionDen)}} \\approx ${analysis.noCollisionProbability.toFixed(6)}`
                }
              />
              <div className="grid gap-3 sm:grid-cols-2 text-sm">
                <div className="rounded-sm border border-border bg-bg p-3">
                  <p className="text-xs text-text-subtle">Theoretical collision probability</p>
                  <p className="mt-1 font-mono text-base text-text">{(analysis.collisionProbability * 100).toFixed(2)}%</p>
                </div>
                <div className="rounded-sm border border-border bg-bg p-3">
                  <p className="text-xs text-text-subtle">Observed collision fraction (this session)</p>
                  <p className="mt-1 font-mono text-base text-text">
                    {moduleTrials.length > 0
                      ? `${observedCollisions}/${moduleTrials.length} (${((observedCollisions / moduleTrials.length) * 100).toFixed(1)}%)`
                      : 'No trials recorded yet'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : null
      }
    />
  );
}
