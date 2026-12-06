'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { UNIT_3_MODULES, getModuleBySlug, type ModuleSlug } from '@/lib/modules';
import { LEARN_GUIDES } from '@/lib/learnContent';
import { useSessionStore } from '@/lib/store/sessionStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { TryItYourself } from '@/components/solver/TryItYourself';
import { cn } from '@/lib/utils';

const STAGES = [
  'Definition',
  'Intuition',
  'Worked example',
  'Interactive experiment',
  'Derivation',
  'Proof',
  'Practice problem',
] as const;

export default function LearnPage() {
  const [selectedSlug, setSelectedSlug] = React.useState<ModuleSlug>('pigeonhole');
  const [stageIdx, setStageIdx] = React.useState(0);
  const recordConceptExplored = useSessionStore((s) => s.recordConceptExplored);

  React.useEffect(() => {
    recordConceptExplored(selectedSlug);
  }, [selectedSlug, recordConceptExplored]);

  const mod = getModuleBySlug(selectedSlug);
  const guide = LEARN_GUIDES[selectedSlug];
  const stageName = STAGES[stageIdx]!;

  const selectConcept = (slug: ModuleSlug) => {
    setSelectedSlug(slug);
    setStageIdx(0);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2 border-b border-border pb-4">
        <p className="font-mono text-xs uppercase tracking-wider text-math">
          Guided Study — Progressive Disclosure
        </p>
        <h1 className="font-serif text-3xl font-medium text-text">
          Learn Mode
        </h1>
        <p className="prose-lab text-text-muted">
          Study each Unit 3 concept one stage at a time: Definition, Intuition, Worked example, Interactive experiment, Derivation, Proof, and Practice problem.
        </p>
      </header>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Select Unit 3 concept">
        {UNIT_3_MODULES.map((m) => (
          <Button
            key={m.slug}
            size="sm"
            role="tab"
            aria-selected={selectedSlug === m.slug}
            variant={selectedSlug === m.slug ? 'primary' : 'outline'}
            onClick={() => selectConcept(m.slug)}
          >
            {m.number} {m.shortName}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-xs text-math">
              {mod.theoremLabel} — Stage {stageIdx + 1} of {STAGES.length}
            </p>
            <CardTitle className="mt-0.5">
              {mod.name}: {stageName}
            </CardTitle>
          </div>
          <Link href={mod.href}>
            <Button size="sm" variant="outline">
              <span>Open full lab</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </Link>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          {/* Stage progress pills */}
          <ol className="flex flex-wrap gap-1.5" aria-label="Concept learning stages">
            {STAGES.map((label, idx) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => setStageIdx(idx)}
                  className={cn(
                    'rounded-sm border px-2.5 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    idx === stageIdx
                      ? 'border-accent bg-accent-soft text-accent font-medium'
                      : idx < stageIdx
                        ? 'border-border bg-surface-elevated text-text-muted'
                        : 'border-border/60 bg-bg text-text-subtle'
                  )}
                >
                  {idx + 1}. {label}
                </button>
              </li>
            ))}
          </ol>

          {/* Current stage content */}
          <div className="min-h-[180px]">
            {stageIdx === 0 ? (
              <div className="space-y-3">
                <p className="prose-lab text-text">{guide.definition}</p>
                <FormulaBlock latex={guide.definitionLatex} />
              </div>
            ) : null}

            {stageIdx === 1 ? (
              <p className="prose-lab text-text">{guide.intuition}</p>
            ) : null}

            {stageIdx === 2 ? (
              <div className="space-y-3">
                <p className="prose-lab text-text">{guide.workedExample}</p>
                <FormulaBlock latex={guide.workedExampleLatex} />
              </div>
            ) : null}

            {stageIdx === 3 ? (
              <div className="space-y-3">
                <p className="prose-lab text-text">{guide.experimentPrompt}</p>
                <Link href={mod.href} className="inline-block">
                  <Button variant="primary" size="md">
                    <span>Launch {mod.shortName} Visualization</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            ) : null}

            {stageIdx === 4 ? (
              <div className="space-y-3">
                <p className="prose-lab text-text">{guide.derivation}</p>
                <FormulaBlock latex={guide.derivationLatex} />
              </div>
            ) : null}

            {stageIdx === 5 ? (
              <div className="rounded-md border border-border bg-bg p-4">
                <p className="font-mono text-xs uppercase tracking-wider text-math">
                  Proof Summary ({mod.theoremLabel})
                </p>
                <p className="prose-lab mt-2 text-text">
                  {guide.proofSummary} <span aria-label="End of proof">∎</span>
                </p>
              </div>
            ) : null}

            {stageIdx === 6 ? (
              <TryItYourself moduleSlug={selectedSlug} />
            ) : null}
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setStageIdx((i) => Math.max(0, i - 1))}
              disabled={stageIdx === 0}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous stage</span>
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => setStageIdx((i) => Math.min(STAGES.length - 1, i + 1))}
              disabled={stageIdx === STAGES.length - 1}
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
