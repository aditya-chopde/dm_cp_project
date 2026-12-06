'use client';

import * as React from 'react';
import { getModuleBySlug, type ModuleSlug } from '@/lib/modules';
import { useSessionStore } from '@/lib/store/sessionStore';
import { Badge } from '@/components/ui/Badge';
import { TryItYourself } from '@/components/solver/TryItYourself';

export interface ModulePageTemplateProps {
  slug: ModuleSlug;
  problemSection: React.ReactNode;
  learnSection: React.ReactNode;
  experimentSection: React.ReactNode;
  solverSection: React.ReactNode;
  proofSection: React.ReactNode;
  verificationSection: React.ReactNode;
}

export function ModulePageTemplate({
  slug,
  problemSection,
  learnSection,
  experimentSection,
  solverSection,
  proofSection,
  verificationSection,
}: ModulePageTemplateProps) {
  const mod = getModuleBySlug(slug);
  const recordConceptExplored = useSessionStore((s) => s.recordConceptExplored);

  React.useEffect(() => {
    recordConceptExplored(slug);
  }, [slug, recordConceptExplored]);

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-border pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-wider text-math">
            {mod.theoremLabel} — Module {mod.number}
          </span>
          <Badge>{mod.difficulty}</Badge>
        </div>
        <h1 className="font-serif text-3xl font-medium tracking-tight text-text">
          {mod.name}
        </h1>
        <p className="prose-lab text-text-muted">{mod.description}</p>
      </header>

      <section aria-labelledby="sec-problem" className="space-y-3">
        <h2
          id="sec-problem"
          className="font-serif text-xl font-medium text-text"
        >
          1. Problem
        </h2>
        {problemSection}
      </section>

      <section aria-labelledby="sec-learn" className="space-y-3">
        <h2 id="sec-learn" className="font-serif text-xl font-medium text-text">
          2. Learn
        </h2>
        {learnSection}
      </section>

      <section aria-labelledby="sec-experiment" className="space-y-3">
        <h2
          id="sec-experiment"
          className="font-serif text-xl font-medium text-text"
        >
          3. Experiment & Visualize
        </h2>
        {experimentSection}
      </section>

      <section aria-labelledby="sec-solver" className="space-y-3">
        <h2 id="sec-solver" className="font-serif text-xl font-medium text-text">
          4. Step-by-Step Solver
        </h2>
        {solverSection}
      </section>

      <section aria-labelledby="sec-proof" className="space-y-3">
        <h2 id="sec-proof" className="font-serif text-xl font-medium text-text">
          5. Proof
        </h2>
        {proofSection}
      </section>

      <section aria-labelledby="sec-verification" className="space-y-3">
        <h2
          id="sec-verification"
          className="font-serif text-xl font-medium text-text"
        >
          6. Verification
        </h2>
        {verificationSection}
      </section>

      <section aria-labelledby="sec-try" className="space-y-3">
        <h2 id="sec-try" className="font-serif text-xl font-medium text-text">
          7. Try Another Example
        </h2>
        <TryItYourself moduleSlug={slug} />
      </section>
    </div>
  );
}
