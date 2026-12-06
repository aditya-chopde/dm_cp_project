'use client';

import * as React from 'react';
import type { VisualizationComponentProps } from '@/components/solver/StepSolver';
import type { DerangementsStepState } from '@/lib/steps/derangementsSteps';
import type { DerangementPermutationRecord } from '@/lib/math/derangements';
import { Button } from '@/components/ui/Button';

export function DerangementsStepScene({
  state,
}: VisualizationComponentProps<DerangementsStepState>) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-sm border border-border bg-surface p-3">
          <p className="text-[11px] text-text-subtle">Current k</p>
          <p className="font-mono text-base text-text">
            {state.currentK < 0 ? 'Start' : state.currentK}
          </p>
        </div>
        <div className="rounded-sm border border-border bg-surface p-3">
          <p className="text-[11px] text-text-subtle">Running sum</p>
          <p className="truncate font-mono text-base text-math" title={state.runningSum}>
            {state.runningSum}
          </p>
        </div>
        <div className="rounded-sm border border-border bg-surface p-3 col-span-2 sm:col-span-1">
          <p className="text-[11px] text-text-subtle">Exact D({state.n})</p>
          <p className="truncate font-mono text-base text-verdict-guaranteed" title={state.finalCount}>
            {state.finalCount}
          </p>
        </div>
      </div>
      <p className="font-serif text-xs text-text-muted">
        Rounded <span className="font-mono">{state.n}!/e</span> approximation: {state.approxCount}
      </p>
    </div>
  );
}

export interface DerangementEnumeratorPanelProps {
  n: number;
  totalPermutations: number;
  expectedDerangements: string;
  onVerificationReady: (enumeratedDerangements: number | null) => void;
}

export function DerangementEnumeratorPanel({
  n,
  totalPermutations,
  expectedDerangements,
  onVerificationReady,
}: DerangementEnumeratorPanelProps) {
  const [records, setRecords] = React.useState<DerangementPermutationRecord[]>([]);
  const [processed, setProcessed] = React.useState(0);
  const [derangementsSoFar, setDerangementsSoFar] = React.useState(0);
  const [status, setStatus] = React.useState<'idle' | 'running' | 'paused' | 'done'>('idle');
  const [filterMode, setFilterMode] = React.useState<'all' | 'derangements'>('all');

  const pendingBatchesRef = React.useRef<DerangementPermutationRecord[][]>([]);
  const workerRef = React.useRef<Worker | null>(null);
  const pausedRef = React.useRef(false);

  const stopWorker = React.useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    stopWorker();
    setRecords([]);
    setProcessed(0);
    setDerangementsSoFar(0);
    setStatus('idle');
    pendingBatchesRef.current = [];
    onVerificationReady(null);
    return () => stopWorker();
  }, [n, stopWorker, onVerificationReady]);

  // Drain queued batches cleanly without locking UI
  React.useEffect(() => {
    if (status !== 'running') return;
    const timer = window.setInterval(() => {
      if (pausedRef.current) return;
      const batch = pendingBatchesRef.current.shift();
      if (!batch) return;
      setRecords((prev) => {
        const next = prev.length >= 400 ? prev : [...prev, ...batch].slice(0, 400);
        return next;
      });
      setProcessed((prev) => {
        const nextProcessed = prev + batch.length;
        if (nextProcessed >= totalPermutations) {
          setStatus('done');
        }
        return nextProcessed;
      });
      const batchDer = batch.filter((r) => r.isDerangement).length;
      setDerangementsSoFar((prev) => {
        const nextDer = prev + batchDer;
        return nextDer;
      });
    }, 30);
    return () => window.clearInterval(timer);
  }, [status, totalPermutations]);

  React.useEffect(() => {
    if (status === 'done') {
      onVerificationReady(derangementsSoFar);
    }
  }, [status, derangementsSoFar, onVerificationReady]);

  const startEnumeration = () => {
    stopWorker();
    setRecords([]);
    setProcessed(0);
    setDerangementsSoFar(0);
    pendingBatchesRef.current = [];
    pausedRef.current = false;
    setStatus('running');

    const worker = new Worker(
      new URL('../../../workers/derangements.worker.ts', import.meta.url)
    );
    workerRef.current = worker;
    worker.onmessage = (event) => {
      const msg = event.data;
      if (msg.type === 'batch') {
        pendingBatchesRef.current.push(msg.records);
      }
    };
    worker.postMessage({ type: 'start', n, batchSize: n >= 7 ? 320 : 60 });
  };

  const togglePause = () => {
    if (status === 'running') {
      pausedRef.current = true;
      setStatus('paused');
    } else if (status === 'paused') {
      pausedRef.current = false;
      setStatus('running');
    }
  };

  const visible = (
    filterMode === 'derangements'
      ? records.filter((r) => r.isDerangement)
      : records
  ).slice(0, 120);

  const pct = totalPermutations > 0 ? Math.min(100, Math.round((processed / totalPermutations) * 100)) : 0;

  return (
    <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-text">
            Batch Permutation Enumerator (n = {n}, {totalPermutations.toLocaleString()} total)
          </p>
          <p className="text-xs text-text-subtle">
            Found {derangementsSoFar.toLocaleString()} derangements (expected {expectedDerangements}).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="primary" onClick={startEnumeration}>
            {status === 'idle' ? 'Enumerate permutations' : 'Restart'}
          </Button>
          {status === 'running' || status === 'paused' ? (
            <Button size="sm" variant="outline" onClick={togglePause}>
              {status === 'paused' ? 'Resume' : 'Pause'}
            </Button>
          ) : null}
          <Button
            size="sm"
            variant={filterMode === 'all' ? 'secondary' : 'outline'}
            onClick={() => setFilterMode('all')}
          >
            All
          </Button>
          <Button
            size="sm"
            variant={filterMode === 'derangements' ? 'secondary' : 'outline'}
            onClick={() => setFilterMode('derangements')}
          >
            Derangements only
          </Button>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between font-mono text-xs text-text-subtle">
          <span>Progress: {processed.toLocaleString()} / {totalPermutations.toLocaleString()}</span>
          <span>{pct}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-sm bg-bg border border-border">
          <div className="h-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="max-h-60 overflow-y-auto grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((rec, i) => (
            <div
              key={i}
              className="rounded-sm border border-border bg-bg px-2.5 py-1.5 font-mono text-xs flex items-center justify-between gap-2"
            >
              <span>
                [{rec.permutation.map((v, idx) => (
                  <span
                    key={idx}
                    className={
                      v === idx + 1
                        ? 'text-verdict-danger font-semibold underline'
                        : 'text-text'
                    }
                  >
                    {v}
                    {idx < rec.permutation.length - 1 ? ',' : ''}
                  </span>
                ))}]
              </span>
              <span
                className={
                  rec.isDerangement
                    ? 'text-[10px] text-verdict-guaranteed'
                    : 'text-[10px] text-verdict-danger'
                }
              >
                {rec.isDerangement
                  ? 'VALID DERANGEMENT'
                  : `INVALID (fixed @ ${rec.fixedPoints.join(',')})`}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
