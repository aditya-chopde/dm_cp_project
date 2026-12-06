'use client';

import * as React from 'react';
import { ShieldCheck, Eye, CheckCheck } from 'lucide-react';
import type { Verdict } from '@/lib/types/trace';
import { cn } from '@/lib/utils';

const VERDICT_CONFIG: Record<
  Verdict,
  {
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    className: string;
  }
> = {
  guaranteed: {
    label: 'Guaranteed',
    description: 'Follows from a theorem given the inputs.',
    icon: ShieldCheck,
    className:
      'border-verdict-guaranteed/45 bg-verdict-guaranteed-soft text-verdict-guaranteed border-solid',
  },
  observed: {
    label: 'Observed',
    description: 'Observed in a trial or simulation only; not a proof.',
    icon: Eye,
    className:
      'border-verdict-observed/50 bg-verdict-observed-soft text-verdict-observed border-dashed',
  },
  'verified-exhaustive': {
    label: 'Verified (exhaustive)',
    description: 'Checked over every case by the engine.',
    icon: CheckCheck,
    className:
      'border-verdict-verified/45 bg-verdict-verified-soft text-verdict-verified border-double border-2',
  },
};

export interface VerdictBadgeProps {
  verdict: Verdict;
  detail?: string;
  className?: string;
}

export function VerdictBadge({
  verdict,
  detail,
  className,
}: VerdictBadgeProps) {
  const cfg = VERDICT_CONFIG[verdict];
  const Icon = cfg.icon;

  return (
    <span
      title={cfg.description}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-0.5 font-sans text-xs font-medium tracking-tight',
        cfg.className,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
      {detail ? (
        <span className="border-l border-current/30 pl-1.5 font-mono text-[11px] opacity-90">
          {detail}
        </span>
      ) : null}
    </span>
  );
}
