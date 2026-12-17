# DiscreteLab — Interactive Visualizer for Advanced Combinatorial Techniques

**DiscreteLab** is a zero-backend, static-export Next.js interactive learning laboratory for **Unit 3 (Advanced Combinatorial Techniques)** of Discrete Mathematics. Designed for second-year engineering students and examiners, it turns combinatorial theorems into inspectable experiments, pure step-by-step traces, structured textbook proofs, and independent verifications.

> **Core Learning Loop:** **Learn → Experiment → Visualize → Solve → Prove → Verify**

---

## Table of Contents

1. [Project Philosophy & Key Features](#1-project-philosophy--key-features)
2. [Tech Stack & Toolchain](#2-tech-stack--toolchain)
3. [Repository Architecture & Directory Map](#3-repository-architecture--directory-map)
4. [Architectural Deep Dive](#4-architectural-deep-dive)
   - [The Step-Trace Pattern (`Step<S>` & `<StepSolver>`)](#the-step-trace-pattern-steps--stepsolver)
   - [Verification Honesty Model](#verification-honesty-model)
   - [Exact `BigInt` Arithmetic & Hard Limits](#exact-bigint-arithmetic--hard-limits)
   - [State Management (UI & Session Stores)](#state-management-ui--session-stores)
   - [Web Workers for Exhaustive Computation](#web-workers-for-exhaustive-computation)
5. [Routes & Navigation](#5-routes--navigation)
6. [Complete Catalog of the 11 Unit 3 Modules](#6-complete-catalog-of-the-11-unit-3-modules)
7. [Cross-Cutting Features](#7-cross-cutting-features)
8. [Visual Design System & Accessibility](#8-visual-design-system--accessibility)
9. [Testing & Verification Suite](#9-testing--verification-suite)
10. [Development, Scripts & Deployment](#10-development-scripts--deployment)
11. [Codebase Conventions & Engineering Rules](#11-codebase-conventions--engineering-rules)
12. [Directory-Level Documentation Index](#12-directory-level-documentation-index)

---

## 1. Project Philosophy & Key Features

DiscreteLab is built as an **academic learning laboratory** rather than a black-box formula calculator:

- **Consistent 7-Section Module Structure:** Every Unit 3 module renders via `<ModulePageTemplate>` in the exact order:
  1. **Problem** (concrete prompt + one-click presets)
  2. **Learn** (numbered formula block + intuition)
  3. **Experiment & Visualize** (live parameter controls, inline validation, interactive editors/simulators)
  4. **Step-by-Step Solver** (reusable `<StepSolver>` trace player)
  5. **Proof** (structured `<ProofStep>` with `Given → Assumption → Reasoning → Conclusion ∎`)
  6. **Verification** (independent cross-check against brute force, exhaustive worker, or alternative formula)
  7. **Try Another Example** (`<TryItYourself>` parametric problem generator with 5-hint ladder)
- **Zero Hard-Coded Answers:** Every count, probability, prime, clique, subsequence, and verdict displayed in the UI is computed directly by pure TypeScript functions in `lib/math/`.
- **Strict Verification Honesty:** Simulation outcomes are never presented as mathematical proof; claims are explicitly tagged as **Guaranteed**, **Observed**, or **Verified (exhaustive)**.
- **Static Export (`output: 'export'`):** Compiles to pure HTML/CSS/JS in `out/` with no server runtime or database dependency.

---

## 2. Tech Stack & Toolchain

| Layer | Technology | Version / Configuration |
|---|---|---|
| Framework | Next.js (App Router) | `^15.3.2`, `output: 'export'`, `images: { unoptimized: true }` |
| UI Library | React & React DOM | `^19.1.0` |
| Language | TypeScript | `^5.8.3` (`strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`, `@typescript-eslint/no-explicit-any: error`) |
| Styling | Tailwind CSS + `class-variance-authority` + `clsx` + `tailwind-merge` | `^3.4.17`, class-based dark/light themes (`darkMode: 'class'`) |
| Typography | Self-hosted `@fontsource` fonts | Newsreader (serif prose), Inter (sans UI), JetBrains Mono (tables/traces) |
| Math Rendering | KaTeX (`katex`) | `^0.16.22` via custom `<Katex>` & `<FormulaBlock>` wrappers |
| Animations | Framer Motion (`framer-motion`) | `^12.12.1` with OS + global `Reduce motion` support |
| Visualization | Custom SVG + D3 (`d3`) | `^7.9.0` (D3 scales & line generators in `SieveScene.tsx`; React owns all DOM/SVG) |
| State | Zustand (`zustand`) | `^5.0.5` (`uiStore` + `sessionStore` with opt-in `localStorage`) |
| Icons | Lucide React (`lucide-react`) | `^0.511.0` |
| Unit Testing | Vitest (`vitest`) | `^3.1.4` (`node` environment, `tests/**/*.test.ts`) |
| Linting | ESLint (`eslint`, `eslint-config-next`) | `^9.27.0` |
| Browser Automation (devDep) | Playwright (`playwright`) | `^1.65.2` (available in `devDependencies`) |
| Package Manager | `pnpm` | Workspace configured (`pnpm-workspace.yaml`) |

---

## 3. Repository Architecture & Directory Map

```text
dm_anti/
├── app/                          # Next.js App Router pages & global layout/theme CSS
│   ├── layout.tsx                # RootLayout: loads Newsreader/Inter/JetBrains Mono + PageShell
│   ├── globals.css               # Tailwind layers, KaTeX CSS, dark/light CSS variables, reduce-motion rules
│   ├── page.tsx                  # Dashboard (/): hero, live theorem preview, session stats, module grid
│   ├── learn/page.tsx            # Guided Learn Mode (/learn): 7-stage progressive disclosure
│   ├── practice/page.tsx         # Parametric Practice Generator (/practice)
│   ├── about/page.tsx            # About, Verification Honesty taxonomy, Unit 3 scope, & limits table
│   ├── demo/page.tsx             # M0 Component Harness (/demo) for StepSolver, ProofStep, VerdictBadge
│   └── unit-3/<slug>/page.tsx    # 11 Unit 3 module routes (5-line wrappers mounting *Lab components)
├── components/
│   ├── animations/               # MotionPrimitives.tsx (useReducedMotionSafe, LAB_TRANSITION, variants)
│   ├── landing/                  # HeroTheoremPreview, PreviewScenes, CoreLoopStrip, ModuleExplorerGrid
│   ├── layout/                   # PageShell, Sidebar, TopBar, MobileNav, ModulePageTemplate
│   ├── math/                     # Katex, FormulaBlock, ProofStep, VerdictBadge
│   ├── solver/                   # StepSolver, PlaybackControls, StepList, HintLadder, TryItYourself, ExperimentHistoryPanel
│   ├── ui/                       # Button, Card, Badge, Input, Slider
│   └── visualizations/           # 11 module Lab + Scene pairs + shared GraphEditor & VennDiagramSvg
├── lib/
│   ├── math/                     # Pure TS algorithms (core.ts + 11 module engines; zero React imports)
│   ├── steps/                    # 11 pure step-trace builders returning Trace<S>
│   ├── problems/                 # problemGenerator.ts (11 modules × Easy/Medium/Hard + answer checker)
│   ├── store/                    # uiStore.ts (theme, motion, sidebar) & sessionStore.ts (stats, history)
│   ├── types/trace.ts            # Verdict, Step<S>, Trace<S>, ValidationResult<T>
│   ├── modules.ts                # UNIT_3_MODULES registry & getModuleBySlug()
│   ├── learnContent.ts           # LEARN_GUIDES (7 stages of copy + LaTeX for all 11 modules)
│   └── utils.ts                  # cn() Tailwind class merger
├── workers/                      # Web Workers for heavy exhaustive checks (derangements, onto, K6 Ramsey)
├── tests/                        # Vitest unit tests covering math, validation, problems, and trace invariants
├── out/                          # Generated static export output (from `pnpm build`)
├── next.config.ts                # Static export configuration
├── tailwind.config.ts            # CSS variable theme mapping & font families
├── tsconfig.json                 # Strict TS config with `@/*` path alias
├── vitest.config.ts              # Vitest test runner config with `@/*` path alias
└── eslint.config.mjs             # Next + TypeScript ESLint config (`no-explicit-any: error`)
```

---

## 4. Architectural Deep Dive

### The Step-Trace Pattern (`Step<S>` & `<StepSolver>`)

Every module's step-by-step solver is decoupled from React via a **pure step trace**:

```ts
export type Verdict = 'guaranteed' | 'observed' | 'verified-exhaustive';

export interface Step<S> {
  id: string;
  title: string;
  explanation: string;
  latex?: string;
  highlight?: string[];
  state: S;          // Immutable snapshot consumed by the Visualization component
  verdict?: Verdict; // Attached to steps asserting a mathematical verdict
}

export type Trace<S> = Step<S>[];
```

- Pure builders in `lib/steps/*.ts` accept validated inputs and return `Trace<S>`.
- `<StepSolver trace={...} Visualization={...} />` (`components/solver/StepSolver.tsx`) is the single reusable playback shell across all 11 modules.
- **Capabilities:**
  - Step counter (`Step i / N`) and clickable `<StepList>` (past steps dimmed at `opacity-65`, future steps at `opacity-45`, current step highlighted with KaTeX display math).
  - Playback controls: **Previous**, **Play / Pause**, **Next**, **Reset**, **Auto-solve** (jump to final step), and speed slider (`0.25x`, `0.5x`, `1x`, `1.5x`, `2x`, `3x`, `4x`).
  - Auto-resets to Step 1 and pauses playback whenever `trace` changes (e.g., when inputs change).
  - Keyboard shortcuts when focused on the solver container: `ArrowLeft` (prev), `ArrowRight` (next), `Space` (play/pause), `R` (reset).
  - Screen-reader support via `<div className="sr-only" aria-live="polite" aria-atomic="true">`.

### Verification Honesty Model

Defined in `lib/types/trace.ts` and rendered via `components/math/VerdictBadge.tsx`:

| Verdict Value | Badge Label | Visual Style | Mathematical Meaning |
|---|---|---|---|
| `'guaranteed'` | **Guaranteed** | Green solid border, `ShieldCheck` icon | Follows deductively from a theorem once preconditions are satisfied in code (e.g., `n > m` in Pigeonhole, `|E| > floor(n²/4)` in Mantel, `n >= 6` fully 2-colored in Ramsey). |
| `'observed'` | **Observed** | Amber dashed border, `Eye` icon | Observed in a random trial, partial simulation, or non-guaranteed configuration (e.g., collision seen when `n <= m` -> *"possible, not guaranteed"*). |
| `'verified-exhaustive'` | **Verified (exhaustive)** | Cyan double border, `CheckCheck` icon | Checked exhaustively across every finite case by the engine or a background Web Worker (e.g., all `32,768` colorings of `K_6`, sieve vs. trial division, brute-force LIS/LDS check for `n <= 16`). |

### Exact `BigInt` Arithmetic & Hard Limits

`lib/math/core.ts` provides `BigInt`-backed `factorial`, `nCr`, `bigIntPow`, `gcdBigInt`, and `formatBigInt` (comma formatting up to 28 digits, truncated `head…tail (N digits)` beyond) alongside `validateInt`, `gcd`, `gcdWithSteps`, and `primeFactorize`.

All inputs are strictly validated (`ValidationResult<T>`): non-integers, `NaN`, `Infinity`, negatives, or out-of-range inputs show an inline `role="alert"` message and **never** silently clamp. Requests exceeding visual/animation limits switch cleanly to formula/summary mode with an explicit notice:

| Module | Visual / Enumerated Limit | Beyond the Limit / Behavior |
|---|---|---|
| **Pigeonhole / Generalized** | `objects <= 60`, `boxes <= 30` | Formula-only mode up to `10^9` (`1,000,000,000`) |
| **Inclusion–Exclusion** | `2`, `3`, or `4` sets (`0..100,000` per intersection) | Monotonicity & Möbius non-negativity validation blocks inconsistent diagrams |
| **Derangements** | Enumerate permutations for `n <= 8` (`40,320` max) | Exact `BigInt` IE formula, recurrence, and `round(n!/e)` up to `n = 170` |
| **Onto Functions** | Interactive editor `n <= 7`, `m <= 6`; worker enumeration `m^n <= 50,000` | Formula mode supports `n, m <= 50` via `BigInt` |
| **Euler's Phi Function** | Interactive `1..n` coprime grid for `n <= 500` | Prime factorization product formula up to `10^12` (`1,000,000,000,000`) |
| **Prime Counting** | Animated sieve grid `n <= 400`; trial-division check `n <= 10^4` | Sieve summary & `π(n)` computation up to `10^6` (`1,000,000`) |
| **Ramsey (`R(3,3)`)** | Interactive `K_n` editor for `3 <= n <= 8`; exhaustive worker for `K_6` | Explicitly scoped to `R(3,3) = 6` only |
| **Mantel / Turán** | Interactive graph editor `2 <= n <= 12` (Mantel) / `3 <= n <= 12` (Turán) | Rejected with inline range message |
| **Erdős–Szekeres** | Sequence length `<= 40` (`r, s` in `1..20`); brute-force verify `n <= 16` | Rejected with inline range message; warns if duplicates violate strict theorem |

### State Management (UI & Session Stores)

1. **`lib/store/uiStore.ts` (`useUiStore`)** — In-memory UI preferences:
   - `theme`: `'dark'` (default) | `'light'` — toggles `dark`/`light` class on `<html>` in `PageShell`.
   - `reduceMotion`: `boolean` (default `false`) — sets `data-reduce-motion` on `<html>` and combines with OS `prefers-reduced-motion` in `useReducedMotionSafe()`.
   - `sidebarCollapsed`: `boolean` (default `false`) — collapses desktop sidebar to `w-16`.
2. **`lib/store/sessionStore.ts` (`useSessionStore`)** — Session-scoped learning telemetry:
   - Tracks `problemsSolved`, `conceptsExplored` (`ModuleSlug[]`), `experimentsRun`, `currentStreak`, `hintsUsed`, and `experimentHistory` (capped at 100 in memory, 50 if persisted).
   - **Privacy-by-default:** In-memory only unless the user checks *"Remember stats in this browser (opt-in)"* (`persistOptIn`), which stores under `localStorage` key `'discretelab-session-v1'`. Unchecking deletes the key.

### Web Workers for Exhaustive Computation

To guarantee the main thread never freezes during exhaustive combinatorial checks:
- `workers/derangements.worker.ts` — Streams lexicographic permutations of `1..n` (`n <= 8`) in batches (`batchSize` 60 or 320) so the UI renders a live progress bar, supports Pause/Resume, and filters `All` vs `Derangements only`.
- `workers/onto.worker.ts` — Exhaustively enumerates all `m^n` functions (`m^n <= 50,000`) to count surjections and verify against `m! * S(n, m)`.
- `workers/ramsey.worker.ts` — Exhaustively checks all `2^15 = 32,768` 2-colorings of `K_6` using precomputed 20-triangle bitmasks, streaming progress every 4,096 colorings and breaking down red-only, blue-only, both-color, and `0` triangle-free colorings.

---

## 5. Routes & Navigation

| Route | Component / Page | Purpose |
|---|---|---|
| `/` | `app/page.tsx` | Dashboard: Hero, `<HeroTheoremPreview>` (auto-cycling Pigeonhole, Venn IE, Sieve, Ramsey `K_5` previews), opt-in Session Laboratory Stats, `<CoreLoopStrip>`, and difficulty-filterable `<ModuleExplorerGrid>`. |
| `/learn` | `app/learn/page.tsx` | Guided Learn Mode: select any of the 11 modules and step through 7 stages (*Definition → Intuition → Worked example → Interactive experiment → Derivation → Proof → Practice problem*). |
| `/practice` | `app/practice/page.tsx` | Parametric Problem Generator: filter by topic (`All` or any module) × difficulty (`Easy` / `Medium` / `Hard`), answer checking, auto-revealed hints on wrong attempts, `<HintLadder>`, and worked solution. |
| `/about` | `app/about/page.tsx` | Project overview, Verification Honesty badge guide, Unit 3 module directory, and Limits & Honesty table. |
| `/demo` | `app/demo/page.tsx` | M0 component harness showcasing `VerdictBadge`, `FormulaBlock`, `StepSolver` (`n=4, m=3` dummy trace), and `ProofStep`. |
| `/unit-3/pigeonhole` | `PigeonholeLab` | Module 3.1 interactive lab |
| `/unit-3/generalized-pigeonhole` | `GeneralizedPigeonholeLab` | Module 3.2 interactive lab |
| `/unit-3/inclusion-exclusion` | `InclusionExclusionLab` | Module 3.3 interactive lab |
| `/unit-3/derangements` | `DerangementsLab` | Module 3.4 interactive lab |
| `/unit-3/onto-functions` | `OntoFunctionsLab` | Module 3.5 interactive lab |
| `/unit-3/euler-phi` | `EulerPhiLab` | Module 3.6 interactive lab |
| `/unit-3/prime-counting` | `PrimeCountingLab` | Module 3.7 interactive lab |
| `/unit-3/ramsey` | `RamseyLab` | Module 3.8 interactive lab |
| `/unit-3/mantel` | `MantelLab` | Module 3.9 interactive lab |
| `/unit-3/turan` | `TuranLab` | Module 3.10 interactive lab |
| `/unit-3/erdos-szekeres` | `ErdosSzekeresLab` | Module 3.11 interactive lab |

**Responsive Navigation:**
- **Desktop (`md+`):** Sticky collapsible `<Sidebar>` (`w-56` / `lg:w-64` / `xl:w-72`, collapsed `w-16`) + sticky `<TopBar>` with breadcrumb title, `Reduce motion` toggle, and `Light`/`Dark` theme toggle.
- **Mobile (`< md`):** Fixed bottom `<MobileNav>` (`Home`, `Modules` drawer sheet listing all 11 modules with difficulty, `Practice`, `Learn`, `About`).

---

## 6. Complete Catalog of the 11 Unit 3 Modules

| # | Module (`Slug`) | Difficulty | Core Formula / Theorem | Interactive Features & Verification |
|---|---|---|---|---|
| **3.1** | **Pigeonhole Principle** (`pigeonhole`) | Foundational | $n > m \implies \exists i,\; |B_i| \ge 2$ | Random / Sequential / Custom click-to-assign placement; collision detection; trial history table; exact `BigInt` reduced ratio $m!/((m-n)!m^n)$ vs. observed session collision rate. |
| **3.2** | **Generalized Pigeonhole** (`generalized-pigeonhole`) | Foundational | $\max_i |B_i| \ge \lceil n/m \rceil$ ($n > k\cdot m$) | Toggle direct `(n, m)` vs. `n > k*m` input modes; animated round-robin balance showing why even the flattest distribution forces `n mod m` boxes to reach $\lceil n/m \rceil$. |
| **3.3** | **Inclusion–Exclusion** (`inclusion-exclusion`) | Intermediate | $\left|\bigcup_{i=1}^n S_i\right| = \sum_{\emptyset \ne J} (-1)^{\|J\|-1}\left|\bigcap_{j\in J} S_j\right|$ | 2- & 3-set proportional circles and 4-set 4-ellipse SVG Venn diagrams; Möbius inversion consistency validation; clickable region inspector tracking multiplicity across partial sums; explicit universe element count check. |
| **3.4** | **Derangements** (`derangements`) | Intermediate | $D(n) = n!\sum_{k=0}^n \frac{(-1)^k}{k!}$ | Web Worker batched permutation streamer (`n <= 8`) with Pause/Resume, progress bar, fixed-point highlighting, and `All`/`Derangements only` filter; compares IE sum, recurrence $(n-1)(D(n-1)+D(n-2))$, and 360-digit `BigInt` $\text{round}(n!/e)$. |
| **3.5** | **Onto Functions** (`onto-functions`) | Intermediate | $\sum_{k=0}^m (-1)^k \binom{m}{k}(m-k)^n = m!\,S(n,m)$ | SVG bipartite mapping editor (click or drag arrows between domain $1..n$ and codomain $1..m$); live function / injective / surjective / bijective diagnostics; Web Worker enumeration check for $m^n \le 50,000$. |
| **3.6** | **Euler's Phi Function** (`euler-phi`) | Intermediate | $\varphi(n) = n\prod_{p\mid n}\left(1 - \frac{1}{p}\right)$ | Clickable `1..n` coprime grid (`n <= 500`); click any $k$ to inspect step-by-step Euclidean algorithm proving $\gcd(k, n)$; exact integer product steps (no floats); divisor-sum check $\sum_{d\mid n}\varphi(d) = n$. |
| **3.7** | **Prime Counting** (`prime-counting`) | Foundational | $\pi(n) = |\{p \le n : p \text{ prime}\}|$ | Animated Sieve of Eratosthenes grid (`n <= 400`) crossing multiples starting at $p^2$; D3-scaled SVG chart comparing $\pi(x)$ vs. $x/\ln(x)$ (explicitly labeled as an out-of-unit asymptotic note); trial-division cross-check (`n <= 10^4`). |
| **3.8** | **Ramsey Theorem (`R(3,3)`)** (`ramsey`) | Advanced | $R(3, 3) = 6$ | Shared `<GraphEditor>` on $K_n$ (`3 <= n <= 8`) cycling edges `uncolored → red → blue`; live monochromatic triangle highlighter; 1-click $K_5$ pentagon/pentagram counterexample; Web Worker verifying all `32,768` colorings of $K_6$. |
| **3.9** | **Mantel's Theorem** (`mantel`) | Advanced | $|E(G)| \le \lfloor n^2/4 \rfloor$ | Shared `<GraphEditor>` (`2 <= n <= 12`); live edge-capacity meter vs. $\lfloor n^2/4 \rfloor$; animated $K_{\lfloor n/2 \rfloor, \lceil n/2 \rceil}$ extremal builder; live triangle & degree-sum witness $d(u)+d(v) > n$ detector. |
| **3.10** | **Turán's Theorem** (`turan`) | Advanced | $|E(G)| \le |E(T(n, r-1))|$ | Shared `<GraphEditor>` (`3 <= n <= 12`, `3 <= r <= n`) with color-coded balanced $(r-1)$ partitions; exact integer part-pair edge sum vs. $(1 - 1/(r-1))n^2/2$; backtracking $K_r$ clique detector; explicit link to Mantel ($r=3$). |
| **3.11** | **Erdős–Szekeres** (`erdos-szekeres`) | Advanced | $n \ge (r-1)(s-1)+1 \implies \text{LIS}\ge r \lor \text{LDS}\ge s$ | Bar chart of sequence (`len <= 40`); step-by-step $O(n^2)$ DP computing `inc[i]` and `dec[i]`; `(inc[i], dec[i])` distinct-pair proof table; duplicate detection warning; brute-force LIS/LDS cross-check for `n <= 16`. |

---

## 7. Cross-Cutting Features

- **Guided Learn Mode (`/learn` & `lib/learnContent.ts`):** Progressive 7-stage study view for each of the 11 modules, ending in an embedded `<TryItYourself>` exercise. Opening a module or selecting it in Learn Mode records it under `conceptsExplored`.
- **Parametric Practice & `<TryItYourself>` (`lib/problems/problemGenerator.ts`):**
  - Generates fresh problems per `ModuleSlug` × `ProblemDifficulty` (`Easy`, `Medium`, `Hard`) and validates answers via the math engine before rendering.
  - Difficulty changes real mathematical structure (e.g., Generalized Pigeonhole `Hard` asks the inverse $k\cdot m + 1$ question; Inclusion–Exclusion `Easy` uses 2 sets while `Medium`/`Hard` use 3 sets; Mantel `Hard` asks minimum edges to force a triangle $\lfloor n^2/4 \rfloor + 1$; Erdős–Szekeres `Hard` asks minimum length $(r-1)(s-1)+1$).
  - On wrong attempts `1`, `2`, and `3`, hints 1–3 automatically unlock in `<HintLadder>` (up to 5 progressive hints total), and after 3 wrong attempts a *"Show solution"* button appears.
- **Session Experiment History (`<ExperimentHistoryPanel>`):** Logs parameters, outcome label, collision flag, max occupancy, and average occupancy per run, with summary cards and a `Clear` button.

---

## 8. Visual Design System & Accessibility

- **Theme Tokens (`app/globals.css` & `tailwind.config.ts`):**
  - Dark-first ink-navy palette (`--bg: #0d1117`, `--surface: #131922`, `--surface-elevated: #1a2230`, `--border: #252f3f`, `--text: #e6edf3`) plus full light theme (`--bg: #f6f7f9`, `--surface: #ffffff`, `--text: #111827`).
  - Single primary accent (`--accent: #7c83ff` dark / `#4338ca` light) and math highlight (`--math: #38bdf8` dark / `#0369a1` light); semantic verdict colors (`guaranteed` green, `observed` amber, `verified` cyan, `danger` red).
  - Textbook typography: `Newsreader` (`.prose-lab`, `max-width: 70ch`, `line-height: 1.7`) for prose and headings, `Inter` for controls, `JetBrains Mono` for numeric traces and tables, and `∎` Q.E.D. markers at proof conclusions.
- **Accessibility & Motion:**
  - Respects OS `prefers-reduced-motion: reduce` and provides a global `Reduce motion` toggle (`[data-reduce-motion='true']` collapses transitions to `0.01ms`, and Framer Motion components skip entrance/spring motion via `useReducedMotionSafe()`).
  - Verdict states pair color with distinct border styles (solid / dashed / double) and icons; Ramsey edges pair red solid vs. blue dashed lines; sieve cells pair colors with strikethrough and `aria-label`.
  - Keyboard-accessible SVGs (e.g., `<GraphEditor>` vertices and edges, Venn regions, bipartite elements) and horizontal scroll containers so diagrams remain legible on mobile (`390px`) without shrinking labels.

---

## 9. Testing & Verification Suite

All unit tests live in `tests/` and run with Vitest (`pnpm test`):

| Test File | Coverage |
|---|---|
| `tests/m0-sanity.test.ts` | Verifies all 11 modules are registered in `UNIT_3_MODULES` with unique slugs/hrefs (`3.1`–`3.11`). |
| `tests/pigeonhole.test.ts` | Exact `BigInt` rational no-collision probabilities, `n > m` vs. `n <= m` trials, Generalized Pigeonhole `ceil(25/6) = 5`. |
| `tests/counting.test.ts` | Random consistent 2/3/4-set Inclusion–Exclusion vs. direct union count; $D(0..10)$ and $D(n)$ IE = recurrence = `round(n!/e)` up to $n = 50$ + batch enumeration at $n = 6$; Surjections $S(4,3)\cdot 3! = 36$, $n<m\to 0$, $n=m\to n!$, enumeration, and mapping diagnostics. |
| `tests/numberTheory.test.ts` | Known $\varphi(n)$ values, divisor-sum identity $\sum_{d\mid n}\varphi(d) = n$, Euclidean step inspection, $\pi(100)=25$, $\pi(1000)=168$, sieve vs. trial division up to $10^4$, $p^2$ pass starts. |
| `tests/graphsAndSequences.test.ts` | $K_5$ pentagon/pentagram triangle-free check, exhaustive `32,768` $K_6$ Ramsey check (`0` triangle-free), Mantel/Turán vs. brute force ($n \le 7$), Erdős–Szekeres `[8,3,5,7,2,6,1,4]` and random sequences vs. brute force ($n \le 12$). |
| `tests/problems.test.ts` | Generates `Easy`, `Medium`, `Hard` problems for all 11 modules; verifies 5 hints, solution steps, and `checkProblemAnswer()`. |
| `tests/traces.test.ts` | Checks every module's trace builder: non-empty trace, defined final verdict, and guarantees that `verdict: 'guaranteed'` never appears when theorem preconditions fail. |
| `tests/validation.test.ts` | Verifies all validators reject `NaN`, `Infinity`, negatives, floats, over-limit values, and inconsistent Inclusion–Exclusion monotonicity/region constraints. |

---

## 10. Development, Scripts & Deployment

### Prerequisites
- Node.js (v20+ recommended; `@types/node` `^22.15.21`)
- `pnpm`

### Commands

```bash
# 1. Install dependencies
pnpm install

# 2. Start local Next.js dev server (http://localhost:3000)
pnpm dev

# 3. Full quality gate (typecheck + ESLint + Vitest + static build)
pnpm typecheck && pnpm lint && pnpm test && pnpm build

# 4. Serve the static export locally from out/
pnpm start

# 5. Watch unit tests during development
pnpm test:watch
```

Because `next.config.ts` sets `output: 'export'`, running `pnpm build` outputs a fully static site into `out/` that can be hosted on any static file host (GitHub Pages, Netlify, Vercel static, Nginx, or `npx serve out`).

---

## 11. Codebase Conventions & Engineering Rules

1. **Strict Separation of Math & UI:** Files in `lib/math/`, `lib/steps/`, and `lib/problems/` must **never** import React or components from `components/`.
2. **Type Safety:** TypeScript `strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`, and ESLint `@typescript-eslint/no-explicit-any: error`.
3. **Component Size & Reuse:** Interactive visualizations are kept modular (labs wrap `<ModulePageTemplate>`, share `<StepSolver>`, `<ProofStep>`, `<FormulaBlock>`, `<GraphEditor>`, etc.).
4. **Input Safety:** Validate every user input via `ValidationResult<T>` before running algorithms; display inline `role="alert"` errors instead of clamping or throwing unhandled exceptions.
5. **Non-Blocking Compute:** Any exhaustive enumeration exceeding ~50 ms runs inside a dedicated Web Worker (`workers/*.worker.ts`) and terminates cleanly on unmount or parameter change.

---

## 12. Directory-Level Documentation Index

For detailed file-by-file and symbol-by-symbol documentation of each layer, see:

- [`app/README.md`](app/README.md) — Next.js App Router pages, layout shell, CSS tokens, and static route map.
- [`components/README.md`](components/README.md) — UI primitives, math & solver components, landing previews, and all 11 visualization labs.
- [`lib/README.md`](lib/README.md) — Pure combinatorial math engines, step-trace builders, problem generator, module registry, and Zustand stores.
- [`workers/README.md`](workers/README.md) — Web Worker message protocols and background enumeration pipelines.
- [`tests/README.md`](tests/README.md) — Test suite structure, mathematical assertions, and trace/validation invariants.
