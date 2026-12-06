'use client';

import * as React from 'react';
import type { Trace } from '@/lib/types/trace';
import {
  StepSolver,
  type VisualizationComponentProps,
} from '@/components/solver/StepSolver';
import { FormulaBlock } from '@/components/math/FormulaBlock';
import { ProofStep } from '@/components/math/ProofStep';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

interface DemoBoxState {
  boxes: number[];
  activeBox: number | null;
  collisionBox: number | null;
}

const DUMMY_TRACE: Trace<DemoBoxState> = [
  {
    id: 'demo-1',
    title: 'Compare objects and boxes',
    explanation:
      'We have n = 4 objects to place into m = 3 boxes. Because n > m, a collision is mathematically guaranteed.',
    latex: 'n = 4 > m = 3 \\implies \\lceil 4/3 \\rceil = 2',
    highlight: ['n', 'm'],
    state: { boxes: [0, 0, 0], activeBox: null, collisionBox: null },
  },
  {
    id: 'demo-2',
    title: 'Place object 1 into Box 1',
    explanation: 'Box 1 receives the first object and now holds 1 item.',
    latex: '|B_1| = 1 \\le 1',
    highlight: ['B_1'],
    state: { boxes: [1, 0, 0], activeBox: 0, collisionBox: null },
  },
  {
    id: 'demo-3',
    title: 'Place object 2 into Box 2',
    explanation: 'Box 2 receives the second object. No collision yet.',
    latex: '|B_2| = 1 \\le 1',
    highlight: ['B_2'],
    state: { boxes: [1, 1, 0], activeBox: 1, collisionBox: null },
  },
  {
    id: 'demo-4',
    title: 'Place object 3 into Box 3',
    explanation: 'Every box now holds exactly 1 object; all boxes are occupied.',
    latex: '|B_1| = |B_2| = |B_3| = 1',
    highlight: ['B_3'],
    state: { boxes: [1, 1, 1], activeBox: 2, collisionBox: null },
  },
  {
    id: 'demo-5',
    title: 'Place object 4 — collision forced',
    explanation:
      'The fourth object must enter an already occupied box, creating a collision in Box 1.',
    latex: '|B_1| = 2 \\ge 2',
    highlight: ['B_1', 'n > m'],
    state: { boxes: [2, 1, 1], activeBox: 0, collisionBox: 0 },
    verdict: 'guaranteed',
  },
];

function DemoBoxVisualization({
  state,
}: VisualizationComponentProps<DemoBoxState>) {
  return (
    <figure className="space-y-3">
      <svg
        viewBox="0 0 360 150"
        className="w-full h-auto"
        role="img"
        aria-label={`Three boxes holding ${state.boxes.join(', ')} objects`}
      >
        {state.boxes.map((count, idx) => {
          const x = 20 + idx * 112;
          const isCollision = state.collisionBox === idx;
          const isActive = state.activeBox === idx;
          return (
            <g key={idx}>
              <rect
                x={x}
                y={22}
                width={96}
                height={96}
                rx={6}
                fill={
                  isCollision
                    ? 'rgba(52, 211, 153, 0.14)'
                    : isActive
                      ? 'rgba(124, 131, 255, 0.14)'
                      : 'rgba(255, 255, 255, 0.03)'
                }
                stroke={
                  isCollision
                    ? '#34d399'
                    : isActive
                      ? '#7c83ff'
                      : '#37455c'
                }
                strokeWidth={isCollision || isActive ? 2 : 1}
              />
              <text
                x={x + 48}
                y={136}
                textAnchor="middle"
                fill="currentColor"
                className="font-mono text-xs"
              >
                Box {idx + 1} ({count})
              </text>
              {Array.from({ length: count }).map((_, dotIdx) => (
                <circle
                  key={dotIdx}
                  cx={x + 32 + dotIdx * 32}
                  cy={70}
                  r={10}
                  fill={isCollision ? '#34d399' : '#38bdf8'}
                />
              ))}
            </g>
          );
        })}
      </svg>
      <figcaption className="font-serif text-xs text-text-muted">
        Figure 0.1 — Demonstration trace for the StepSolver shell (n = 4, m = 3).
      </figcaption>
    </figure>
  );
}

export default function DemoPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-math">
          Milestone 0 — Component Harness
        </p>
        <h1 className="font-serif text-3xl font-medium text-text">
          StepSolver & Mathematical Primitives
        </h1>
        <p className="prose-lab text-text-muted">
          Storybook-style verification harness for KaTeX rendering, verdict
          badges, structured textbook proofs, and the reusable step-trace player.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Verification Badge Taxonomy</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <VerdictBadge verdict="guaranteed" detail="n > m" />
          <VerdictBadge verdict="observed" detail="Trial 1" />
          <VerdictBadge verdict="verified-exhaustive" detail="32,768 cases" />
        </CardContent>
      </Card>

      <FormulaBlock
        label="3.1"
        latex="D(n) = n! \sum_{k=0}^{n} \frac{(-1)^k}{k!}, \qquad \left\lceil \frac{n}{m} \right\rceil \ge k + 1"
        caption="KaTeX display block verification with numbered reference label."
      />

      <StepSolver
        title="StepSolver Dummy Trace (n = 4, m = 3)"
        trace={DUMMY_TRACE}
        Visualization={DemoBoxVisualization}
      />

      <ProofStep
        theoremTitle="Theorem 0.1 (Demo Contradiction Template)"
        statement="If 4 objects are placed into 3 boxes, at least one box contains at least 2 objects."
        statementLatex="n = 4,\; m = 3 \implies \exists\, i \text{ such that } |B_i| \ge 2."
        stages={[
          {
            kind: 'Given',
            text: 'Four objects distributed across three boxes B_1, B_2, B_3.',
            highlights: ['n = 4', 'm = 3'],
          },
          {
            kind: 'Assumption',
            text: 'Suppose for contradiction that every box holds at most 1 object.',
            latex: '|B_i| \\le 1 \\quad \\forall i \\in \\{1, 2, 3\\}',
            highlights: ['|B_i|'],
          },
          {
            kind: 'Reasoning',
            text: 'Summing across all three boxes gives at most 3 objects in total, contradicting n = 4.',
            latex: '\\sum_{i=1}^{3} |B_i| \\le 3 < 4',
          },
          {
            kind: 'Conclusion',
            text: 'At least one box must contain at least 2 objects.',
            highlights: ['|B_i| >= 2'],
          },
        ]}
      />
    </div>
  );
}
