'use client';

import * as React from 'react';
import { Trash2 } from 'lucide-react';
import type { ModuleSlug } from '@/lib/modules';
import { useSessionStore } from '@/lib/store/sessionStore';
import { Button } from '@/components/ui/Button';

export interface ExperimentHistoryPanelProps {
  moduleSlug?: ModuleSlug;
}

export function ExperimentHistoryPanel({
  moduleSlug,
}: ExperimentHistoryPanelProps) {
  const allHistory = useSessionStore((s) => s.experimentHistory);
  const clearHistory = useSessionStore((s) => s.clearExperimentHistory);

  const records = React.useMemo(
    () =>
      moduleSlug
        ? allHistory.filter((r) => r.moduleSlug === moduleSlug)
        : allHistory,
    [allHistory, moduleSlug]
  );

  const collisions = records.filter((r) => r.hadCollision).length;
  const noCollisions = records.length - collisions;
  const avgOccupancy =
    records.length > 0
      ? records.reduce((acc, r) => acc + r.averageOccupancy, 0) / records.length
      : 0;

  return (
    <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <div>
          <h4 className="font-serif text-base font-medium text-text">
            Session Experiment History
          </h4>
          <p className="text-xs text-text-subtle">
            Recorded in memory for this session.
          </p>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={clearHistory}
          disabled={allHistory.length === 0}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Clear</span>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-sm border border-border bg-bg px-3 py-2">
          <p className="text-[11px] text-text-subtle">Experiments</p>
          <p className="font-mono text-base font-medium text-text">
            {records.length}
          </p>
        </div>
        <div className="rounded-sm border border-border bg-bg px-3 py-2">
          <p className="text-[11px] text-text-subtle">Collisions</p>
          <p className="font-mono text-base font-medium text-text">
            {collisions}
          </p>
        </div>
        <div className="rounded-sm border border-border bg-bg px-3 py-2">
          <p className="text-[11px] text-text-subtle">No collisions</p>
          <p className="font-mono text-base font-medium text-text">
            {noCollisions}
          </p>
        </div>
        <div className="rounded-sm border border-border bg-bg px-3 py-2">
          <p className="text-[11px] text-text-subtle">Avg occupancy</p>
          <p className="font-mono text-base font-medium text-text">
            {avgOccupancy.toFixed(2)}
          </p>
        </div>
      </div>

      {records.length === 0 ? (
        <p className="text-xs text-text-subtle">
          Run an experiment or click &ldquo;Distribute again&rdquo; to log trial
          results here.
        </p>
      ) : (
        <div className="max-h-52 overflow-y-auto rounded-sm border border-border">
          <table className="w-full text-left font-mono text-xs">
            <thead className="border-b border-border bg-surface-elevated text-text-subtle">
              <tr>
                <th className="px-3 py-1.5 font-medium">Attempt</th>
                <th className="px-3 py-1.5 font-medium">Parameters</th>
                <th className="px-3 py-1.5 font-medium">Outcome</th>
                <th className="px-3 py-1.5 font-medium">Max load</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {records.map((rec) => (
                <tr key={rec.id} className="bg-bg/60">
                  <td className="px-3 py-1.5 text-text-muted">
                    #{rec.attemptNumber}
                  </td>
                  <td className="px-3 py-1.5 text-text">{rec.paramsLabel}</td>
                  <td className="px-3 py-1.5 text-text">{rec.outcomeLabel}</td>
                  <td className="px-3 py-1.5 text-text">{rec.maxOccupancy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
