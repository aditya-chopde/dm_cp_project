import * as React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { UNIT_3_MODULES } from '@/lib/modules';

const LIMITS_TABLE = [
  { module: 'Pigeonhole / Generalized', animated: 'Objects ≤ 60, Boxes ≤ 30', beyond: 'Formula-only mode up to 10⁹' },
  { module: 'Inclusion–Exclusion', animated: '2, 3, or 4 sets', beyond: 'Consistency errors block invalid Venn diagrams' },
  { module: 'Derangements', animated: 'Enumerate permutations for n ≤ 8 (up to 40,320)', beyond: 'Exact BigInt formula & recurrence up to n = 170' },
  { module: 'Onto Functions', animated: 'Interactive editor n ≤ 7, m ≤ 6; enumerate m^n ≤ 50,000', beyond: 'BigInt Inclusion–Exclusion / Stirling count' },
  { module: "Euler's Phi Function", animated: '1..n interactive grid for n ≤ 500', beyond: 'Prime factorization view up to 10¹²' },
  { module: 'Prime Counting', animated: 'Animated sieve grid for n ≤ 400; trial verify n ≤ 10⁴', beyond: 'Computed π(n) summary up to 10⁶' },
  { module: 'Ramsey Theorem', animated: 'K_n editor for n ≤ 8; exhaustive K₆ (32,768 colorings)', beyond: 'Explicitly scoped to R(3,3) = 6 only' },
  { module: "Mantel / Turán", animated: 'Interactive graph editor n ≤ 12', beyond: 'Rejected with inline range message' },
  { module: 'Erdős–Szekeres', animated: 'Sequence length ≤ 40; brute-force verify n ≤ 16', beyond: 'Rejected with inline range message' },
] as const;

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-math">
          About DiscreteLab
        </p>
        <h1 className="font-serif text-3xl font-medium text-text">
          Interactive Visualizer for Advanced Combinatorial Techniques
        </h1>
        <p className="prose-lab text-text-muted">
          DiscreteLab is an academic learning laboratory built for second-year
          engineering students and examiners studying Unit 3 of Discrete
          Mathematics. Every number displayed is computed directly by the
          TypeScript math engine using exact BigInt integer arithmetic for
          combinatorial counts.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Verification Honesty</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <p className="prose-lab text-sm text-text-muted">
            Simulation trials are never presented as deductive proof. Every claim
            carries one of three explicit badges:
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-border bg-bg p-3.5 space-y-2">
              <VerdictBadge verdict="guaranteed" />
              <p className="font-serif text-sm text-text-muted">
                Follows deductively from a theorem once the stated preconditions
                are verified in code.
              </p>
            </div>
            <div className="rounded-md border border-border bg-bg p-3.5 space-y-2">
              <VerdictBadge verdict="observed" />
              <p className="font-serif text-sm text-text-muted">
                Seen in a random trial or user experiment only; consistent with
                theory, not a proof.
              </p>
            </div>
            <div className="rounded-md border border-border bg-bg p-3.5 space-y-2">
              <VerdictBadge verdict="verified-exhaustive" />
              <p className="font-serif text-sm text-text-muted">
                Checked exhaustively across every finite case by the engine or
                background Web Worker.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Unit 3 Scope</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <ul className="grid gap-2 sm:grid-cols-2">
            {UNIT_3_MODULES.map((m) => (
              <li key={m.slug}>
                <Link
                  href={m.href}
                  className="flex items-baseline gap-2 rounded-sm border border-border bg-bg px-3 py-2 text-sm hover:border-border-strong"
                >
                  <span className="font-mono text-xs text-math">{m.number}</span>
                  <span className="font-medium text-text">{m.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Limits & Honesty</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-4">
          <p className="prose-lab text-sm text-text-muted">
            All inputs are validated strictly before computation. Rather than
            silently clamping or freezing the browser, requests beyond animation
            caps display an explicit notice and switch to exact counting mode.
          </p>
          <div className="overflow-x-auto rounded-sm border border-border">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-elevated font-mono text-text-subtle">
                <tr>
                  <th className="px-3 py-2">Module</th>
                  <th className="px-3 py-2">Visual / Enumerated Limit</th>
                  <th className="px-3 py-2">Beyond the Limit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {LIMITS_TABLE.map((row) => (
                  <tr key={row.module} className="bg-bg/60">
                    <td className="px-3 py-2 font-medium text-text">{row.module}</td>
                    <td className="px-3 py-2 font-mono text-text-muted">{row.animated}</td>
                    <td className="px-3 py-2 text-text-muted">{row.beyond}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
