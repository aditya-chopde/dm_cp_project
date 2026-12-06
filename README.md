# DiscreteLab — Interactive Visualizer for Advanced Combinatorial Techniques

An interactive learning laboratory for **Unit 3 (Advanced Combinatorial Techniques)** of Discrete Mathematics. Built with Next.js (App Router, static export), TypeScript (`strict: true`), Tailwind CSS, Framer Motion, KaTeX, D3, Zustand, and Vitest.

Core learning loop: **Learn → Experiment → Visualize → Solve → Prove → Verify.**

---

## Features

- **11 Interactive Unit 3 Modules** — Each module follows a consistent 7-section layout: *Problem → Learn → Experiment & Visualize → Step-by-Step Solver → Proof → Verification → Try Another Example*.
- **Reusable `<StepSolver>` Trace Player** — Pure step traces with Previous, Play/Pause, Next, Reset, Auto-solve, `0.25x–4x` speed control, keyboard shortcuts (`←` / `→`, `Space`, `R`), and `aria-live="polite"` announcements.
- **Verification Honesty** — Every mathematical claim is labeled with one of three badges:
  - **Guaranteed**: Follows deductively from a theorem given verified preconditions.
  - **Observed**: Seen in a simulation or random trial only (never presented as proof).
  - **Verified (exhaustive)**: Checked over every finite case by the engine or a background Web Worker.
- **Exact `BigInt` Arithmetic & Inline Validation** — Factorials, binomials, derangements, surjections, and rational no-collision probabilities use `BigInt`. Invalid inputs show inline error messages, and large inputs switch cleanly to formula/summary mode without freezing the UI.
- **Guided Learn Mode (`/learn`)** — 7-stage progressive disclosure per concept (*Definition → Intuition → Worked example → Interactive experiment → Derivation → Proof → Practice problem*).
- **Parametric Practice Generator (`/practice`)** — Topic × difficulty (`Easy` / `Medium` / `Hard`) generator validated by the math engine, with a 5-step progressive hint ladder and worked solutions.
- **Session Tracking & Accessibility** — In-memory session stats and experiment history (with opt-in browser persistence), dark and light themes, `prefers-reduced-motion` support + global Reduce Motion toggle, and keyboard-accessible diagrams.

---

## Unit 3 Modules

| # | Module | Route | Highlights & Limits |
|---|---|---|---|
| 3.1 | Pigeonhole Principle | `/unit-3/pigeonhole` | Random / sequential / user-controlled placement, trial history, exact `m!/((m-n)!·m^n)` probability; animated `n ≤ 60, m ≤ 30`, formula up to `10^9` |
| 3.2 | Generalized Pigeonhole | `/unit-3/generalized-pigeonhole` | Round-robin extremal balance animation, `(n, m)` and `n > k·m` forms |
| 3.3 | Inclusion–Exclusion | `/unit-3/inclusion-exclusion` | 2- & 3-set proportional circle Venn diagrams, 4-set 4-ellipse layout, consistency checks, partial-sum region inspector |
| 3.4 | Derangements | `/unit-3/derangements` | Web Worker batch permutation enumerator (`n ≤ 8`), alternating sum vs. recurrence vs. `round(n!/e)`, `BigInt` up to `n = 170` |
| 3.5 | Onto Functions | `/unit-3/onto-functions` | Interactive bipartite mapping editor (`n ≤ 7, m ≤ 6`), injective/surjective/bijective diagnostics, worker check for `m^n ≤ 50,000` |
| 3.6 | Euler's Phi Function | `/unit-3/euler-phi` | Interactive `1..n` coprime grid (`n ≤ 500`), Euclidean algorithm step inspector, integer product formula up to `10^{12}` |
| 3.7 | Prime Counting | `/unit-3/prime-counting` | Animated Sieve of Eratosthenes starting at `p²` (`n ≤ 400`), trial-division check (`n ≤ 10^4`), `π(x)` vs `x/ln(x)` chart, computed up to `10^6` |
| 3.8 | Ramsey Theorem (`R(3,3)`) | `/unit-3/ramsey` | `K_n` (`n ≤ 8`) 2-coloring editor, `K_5` counterexample preset, Web Worker verifying all `32,768` colorings of `K_6` |
| 3.9 | Mantel's Theorem | `/unit-3/mantel` | Graph editor (`n ≤ 12`), live `floor(n²/4)` edge meter, animated `K_{floor(n/2), ceil(n/2)}` extremal builder |
| 3.10 | Turán's Theorem | `/unit-3/turan` | Balanced `T(n, r-1)` builder (`n ≤ 12`), exact part-sum edge count vs. `(1 - 1/(r-1))·n²/2`, live `K_r` clique detector |
| 3.11 | Erdős–Szekeres | `/unit-3/erdos-szekeres` | `O(n²)` DP bar chart (`len ≤ 40`), `(r, s)` threshold checker, `(inc[i], dec[i])` proof table, brute-force check (`n ≤ 16`) |

---

## Project Structure

```text
app/                  Next.js App Router pages (/, /learn, /practice, /about, /demo, /unit-3/*)
components/
  animations/         Shared Framer Motion helpers and useReducedMotionSafe()
  layout/             Sidebar, MobileNav, TopBar, PageShell, ModulePageTemplate
  math/               Katex, FormulaBlock, ProofStep, VerdictBadge
  solver/             StepSolver, StepList, PlaybackControls, HintLadder, TryItYourself
  ui/                 Base UI primitives (Button, Card, Input, Badge, Slider)
  visualizations/     Module-specific SVG diagrams and interactive labs
lib/
  math/               Pure TypeScript combinatorial algorithms (no React imports)
  problems/           Parametric problem generator and answer checker
  steps/              Pure step-trace builders for all 11 modules
  store/              Zustand UI preferences and session-only stats/history
  types/              Core Step<S> / Trace<S> / Verdict types
workers/              Web Workers for derangements, onto functions, and K6 Ramsey verification
tests/                Vitest unit tests mirroring /lib/math and trace invariants
```

---

## Getting Started

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Run typecheck, lint, unit tests, and static export build
pnpm typecheck && pnpm lint && pnpm test && pnpm build

# Serve the static export (out/)
pnpm start
```
