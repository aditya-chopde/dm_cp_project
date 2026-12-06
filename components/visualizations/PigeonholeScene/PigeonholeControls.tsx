'use client';

import * as React from 'react';
import { RefreshCw } from 'lucide-react';
import {
  PIGEONHOLE_LIMITS,
  type PigeonholeAnalysis,
  type PlacementStrategy,
} from '@/lib/math/pigeonhole';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export interface PigeonholeControlsProps {
  objectsInput: string;
  boxesInput: string;
  onObjectsChange: (val: string) => void;
  onBoxesChange: (val: string) => void;
  strategy: PlacementStrategy;
  onStrategyChange: (s: PlacementStrategy) => void;
  error?: string;
  analysis: PigeonholeAnalysis | null;
  selectedObject: number | null;
  onSelectObject: (idx: number) => void;
  customBoxes: number[];
  onAssignBox: (boxIdx: number) => void;
  onDistributeAgain: () => void;
}

export function PigeonholeControls({
  objectsInput,
  boxesInput,
  onObjectsChange,
  onBoxesChange,
  strategy,
  onStrategyChange,
  error,
  analysis,
  selectedObject,
  onSelectObject,
  customBoxes,
  onAssignBox,
  onDistributeAgain,
}: PigeonholeControlsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Parameters & Placement Strategy</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1 text-sm">
            <span className="text-text-muted">Objects (n)</span>
            <Input
              type="number"
              value={objectsInput}
              onChange={(e) => onObjectsChange(e.target.value)}
              aria-label="Objects n"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-text-muted">Boxes (m)</span>
            <Input
              type="number"
              value={boxesInput}
              onChange={(e) => onBoxesChange(e.target.value)}
              aria-label="Boxes m"
            />
          </label>
          <div className="space-y-1 text-sm">
            <span className="text-text-muted">Strategy</span>
            <div className="flex flex-wrap gap-1.5">
              {(['random', 'sequential', 'custom'] as const).map((s) => (
                <Button
                  key={s}
                  size="sm"
                  variant={strategy === s ? 'primary' : 'outline'}
                  onClick={() => onStrategyChange(s)}
                >
                  {s === 'custom'
                    ? 'User-controlled'
                    : s[0]!.toUpperCase() + s.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-sm border border-verdict-danger/50 bg-verdict-danger-soft px-3 py-2 text-sm text-verdict-danger"
          >
            {error}
          </p>
        ) : null}

        {analysis && !analysis.canAnimate ? (
          <div className="rounded-sm border border-verdict-observed/50 bg-verdict-observed-soft px-3.5 py-2.5 text-sm text-verdict-observed">
            Too large to animate (limits: objects ≤{' '}
            {PIGEONHOLE_LIMITS.maxAnimatedObjects}, boxes ≤{' '}
            {PIGEONHOLE_LIMITS.maxAnimatedBoxes}); showing the counting method
            instead.
          </div>
        ) : null}

        {analysis && analysis.canAnimate && strategy === 'custom' ? (
          <div className="rounded-md border border-border bg-bg p-3 space-y-2.5">
            <p className="text-xs text-text-muted">
              Click an object, then click a box to assign it:
            </p>
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: analysis.objects }).map((_, idx) => (
                <Button
                  key={idx}
                  size="sm"
                  variant={selectedObject === idx ? 'primary' : 'outline'}
                  onClick={() => onSelectObject(idx)}
                >
                  Obj {idx + 1} → B{(customBoxes[idx] ?? 0) + 1}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1 pt-1">
              {Array.from({ length: analysis.boxes }).map((_, bIdx) => (
                <Button
                  key={bIdx}
                  size="sm"
                  variant="secondary"
                  onClick={() => onAssignBox(bIdx)}
                >
                  Place in Box {bIdx + 1}
                </Button>
              ))}
            </div>
          </div>
        ) : null}

        {analysis ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <VerdictBadge
                verdict={
                  analysis.collisionGuaranteed ? 'guaranteed' : 'observed'
                }
                detail={
                  analysis.collisionGuaranteed
                    ? `${analysis.objects} > ${analysis.boxes}`
                    : 'Possible, not guaranteed'
                }
              />
              <span className="text-xs text-text-muted">
                {analysis.collisionGuaranteed
                  ? 'Every trial collides; simulation trials merely agree with the theorem.'
                  : 'Both collision and collision-free outcomes are possible.'}
              </span>
            </div>
            {analysis.canAnimate ? (
              <Button size="sm" variant="primary" onClick={onDistributeAgain}>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Distribute again</span>
              </Button>
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
