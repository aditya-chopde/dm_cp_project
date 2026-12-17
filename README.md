# DiscreteLab — Interactive Visualizer for Advanced Combinatorial Techniques

**DiscreteLab** is a zero-backend, static-export Next.js interactive learning laboratory for **Unit 3 (Advanced Combinatorial Techniques)** of Discrete Mathematics. Built for second-year engineering students and examiners, it turns combinatorial theorems into inspectable experiments, pure step-by-step traces, structured textbook proofs, and independent verifications.

> **Core Learning Loop:** **Learn → Experiment → Visualize → Solve → Prove → Verify**

---

## Table of Contents

1. [Project Philosophy & Key Features](#1-project-philosophy--key-features)
2. [Tech Stack & Toolchain](#2-tech-stack--toolchain)
3. [Complete Repository Structure](#3-complete-repository-structure)
4. [Architectural Deep Dive](#4-architectural-deep-dive)
   - [The Step-Trace Pattern (`Step<S>`, `Trace<S>`, `<StepSolver>`)](#the-step-trace-pattern-steps-traces-stepsolver)
   - [Verification Honesty Model](#verification-honesty-model)
   - [Exact `BigInt` Arithmetic & Hard Limits](#exact-bigint-arithmetic--hard-limits)
   - [State Management (`useUiStore` & `useSessionStore`)](#state-management-useuistore--usesessionstore)
5. [Routes, Layout Shell & Global Styling (`app/`)](#5-routes-layout-shell--global-styling-app)
6. [Pure Math Engine, Step Builders & Data (`lib/`)](#6-pure-math-engine-step-builders--data-lib)
   - [Core Types, Module Registry & Learn Content](#core-types-module-registry--learn-content)
   - [Pure Math Engine (`lib/math/`)](#pure-math-engine-libmath)
   - [Step-Trace Builders (`lib/steps/`)](#step-trace-builders-libsteps)
   - [Parametric Problem Generator (`lib/problems/`)](#parametric-problem-generator-libproblems)
7. [Component Architecture & Module Visualizations (`components/`)](#7-component-architecture--module-visualizations-components)
   - [Layout, UI Primitives, Math & Solver Components](#layout-ui-primitives-math--solver-components)
   - [Landing & Animation Components](#landing--animation-components)
   - [All 11 Unit 3 Interactive Labs & Shared Editors](#all-11-unit-3-interactive-labs--shared-editors)
8. [Web Workers (`workers/`)](#8-web-workers-workers)
9. [Visual Design System & Accessibility](#9-visual-design-system--accessibility)
10. [Testing & Verification Suite (`tests/`)](#10-testing--verification-suite-tests)
11. [Development, Scripts & Deployment](#11-development-scripts--deployment)
12. [Codebase Conventions & Engineering Rules](#12-codebase-conventions--engineering-rules)

---

## 1. Project Philosophy & Key Features

DiscreteLab is designed as an **academic learning laboratory** rather than a black-box formula calculator:

- **Consistent 7-Section Module Layout:** Every Unit 3 module renders through `<ModulePageTemplate>` in the exact sequence:
  1. **Problem** (concrete problem statement + one-click presets)
  2. **Learn** (numbered `<FormulaBlock>` + intuition)
  3. **Experiment & Visualize** (live parameter inputs, inline validation, interactive editors/simulators)
  4. **Step-by-Step Solver** (reusable `<StepSolver>` trace player)
  5. **Proof** (structured `<ProofStep>` from `Given → Assumption → Reasoning → Conclusion ∎`)
  6. **Verification** (independent cross-check against brute force, exhaustive Web Worker, or alternative formula)
  7. **Try Another Example** (embedded `<TryItYourself>` parametric problem generator with 5-hint ladder)
- **Zero Hard-Coded Answers:** Every count, probability, prime, clique, subsequence, and verdict displayed in the UI is computed directly by pure TypeScript functions in `lib/math/`.
- **Strict Verification Honesty:** Simulation outcomes are never presented as mathematical proof; claims carry explicit **Guaranteed**, **Observed**, or **Verified (exhaustive)** badges.
- **Static Export (`output: 'export'`):** Compiles to pure HTML/CSS/JS in `out/` with no server runtime or database dependency.

---

## 2. Tech Stack & Toolchain

| Layer | Technology | Version / Configuration |
|---|---|---|
| Framework | Next.js (App Router) | `^15.3.2`, `output: 'export'`, `images: { unoptimized: true }` (`next.config.ts`) |
| UI Library | React & React DOM | `^19.1.0` |
| Language | TypeScript | `^5.8.3` (`strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`) |
| Styling | Tailwind CSS + `class-variance-authority` + `clsx` + `tailwind-merge` | `^3.4.17`, class-based dark/light themes (`darkMode: 'class'` in `tailwind.config.ts`) |
| Typography | Self-hosted `@fontsource` fonts | Newsreader (serif prose), Inter (sans UI), JetBrains Mono (tables/traces) |
| Math Rendering | KaTeX (`katex`) | `^0.16.22` via custom `<Katex>` & `<FormulaBlock>` wrappers |
| Animations | Framer Motion (`framer-motion`) | `^12.12.1` with OS + global `Reduce motion` toggle |
| Visualization | Custom SVG + D3 (`d3`) | `^7.9.0` (D3 scales & line generators in `SieveScene.tsx`; React owns all DOM/SVG) |
| State | Zustand (`zustand`) | `^5.0.5` (`useUiStore` + `useSessionStore` with opt-in `localStorage`) |
| Icons | Lucide React (`lucide-react`) | `^0.511.0` |
| Unit Testing | Vitest (`vitest`) | `^3.1.4` (`node` environment, `tests/**/*.test.ts` in `vitest.config.ts`) |
| Linting | ESLint (`eslint`, `eslint-config-next`) | `^9.27.0` (`@typescript-eslint/no-explicit-any: error` in `eslint.config.mjs`) |
| Browser Automation (devDep) | Playwright (`playwright`) | `^1.65.2` |
| Package Manager | `pnpm` | Workspace configured (`pnpm-workspace.yaml`) |

---

## 3. Complete Repository Structure

```text
dm_anti/
├── app/
│   ├── layout.tsx                        # RootLayout: @fontsource fonts + PageShell
│   ├── globals.css                       # Tailwind layers, KaTeX CSS, dark/light CSS variables, reduce-motion
│   ├── page.tsx                          # Dashboard (/): hero, theorem preview, session stats, module grid
│   ├── learn/page.tsx                    # Guided Learn Mode (/learn): 7 stages per module
│   ├── practice/page.tsx                 # Parametric Practice Generator (/practice)
│   ├── about/page.tsx                    # About, Verification Honesty taxonomy, Unit 3 scope, limits table
│   ├── demo/page.tsx                     # M0 Component Harness (/demo)
│   └── unit-3/
│       ├── pigeonhole/page.tsx           # 3.1 Pigeonhole Principle
│       ├── generalized-pigeonhole/page.tsx # 3.2 Generalized Pigeonhole
│       ├── inclusion-exclusion/page.tsx  # 3.3 Inclusion–Exclusion
│       ├── derangements/page.tsx         # 3.4 Derangements
│       ├── onto-functions/page.tsx       # 3.5 Onto Functions
│       ├── euler-phi/page.tsx            # 3.6 Euler's Phi Function
│       ├── prime-counting/page.tsx       # 3.7 Prime Counting
│       ├── ramsey/page.tsx               # 3.8 Ramsey Theorem (R(3,3))
│       ├── mantel/page.tsx               # 3.9 Mantel's Theorem
│       ├── turan/page.tsx                # 3.10 Turán's Theorem
│       └── erdos-szekeres/page.tsx       # 3.11 Erdős–Szekeres
├── components/
│   ├── animations/MotionPrimitives.tsx   # useReducedMotionSafe(), LAB_TRANSITION, LAB_STEP_VARIANTS
│   ├── landing/
│   │   ├── CoreLoopStrip.tsx             # Interactive 6-stage Learn→Verify strip
│   │   ├── HeroTheoremPreview.tsx        # Auto-cycling 4-tab preview widget on home page
│   │   ├── ModuleExplorerGrid.tsx        # Difficulty-filterable 11-module card grid
│   │   └── PreviewScenes.tsx             # PigeonholeMini, VennMini, SieveMini, RamseyMini
│   ├── layout/
│   │   ├── MobileNav.tsx                 # Bottom mobile nav + Modules drawer sheet
│   │   ├── ModulePageTemplate.tsx        # Unified 7-section module page template
│   │   ├── PageShell.tsx                 # Theme/motion root sync + Sidebar/TopBar/main/MobileNav
│   │   ├── Sidebar.tsx                   # Collapsible desktop sidebar
│   │   └── TopBar.tsx                    # Sticky breadcrumb bar + Reduce Motion & Theme toggles
│   ├── math/
│   │   ├── FormulaBlock.tsx              # Numbered KaTeX display block with caption
│   │   ├── Katex.tsx                     # Memoized KaTeX HTML renderer
│   │   ├── ProofStep.tsx                 # Structured step-through textbook proof ending with ∎
│   │   └── VerdictBadge.tsx              # Guaranteed / Observed / Verified (exhaustive) badge
│   ├── solver/
│   │   ├── ExperimentHistoryPanel.tsx    # Session experiment counter + attempt log table
│   │   ├── HintLadder.tsx                # 5-step progressive hint disclosure
│   │   ├── PlaybackControls.tsx          # Prev / Play-Pause / Next / Reset / Auto-solve / Speed slider
│   │   ├── StepList.tsx                  # Clickable trace step list (past/current/future opacity)
│   │   ├── StepSolver.tsx                # Reusable trace playback shell + keyboard shortcuts
│   │   └── TryItYourself.tsx             # Per-module interactive exercise + auto-unlocking hints
│   ├── ui/                               # Button, Card, Badge, Input, Slider
│   └── visualizations/
│       ├── DerangementsScene/            # DerangementsLab.tsx, DerangementsScene.tsx
│       ├── ErdosSzekeresScene/           # ErdosSzekeresLab.tsx, ErdosSzekeresScene.tsx
│       ├── EulerPhiScene/                # EulerPhiLab.tsx
│       ├── GeneralizedPigeonholeScene/   # GeneralizedPigeonholeLab.tsx, GeneralizedPigeonholeScene.tsx
│       ├── GraphEditor/                  # GraphEditor.tsx (shared by Ramsey, Mantel, Turán)
│       ├── MantelScene/                  # MantelLab.tsx
│       ├── OntoFunctionsScene/           # OntoFunctionsLab.tsx, BipartiteMappingEditor.tsx
│       ├── PigeonholeScene/              # PigeonholeLab.tsx, PigeonholeControls.tsx, PigeonholeScene.tsx
│       ├── PrimeCountingScene/           # PrimeCountingLab.tsx, SieveScene.tsx
│       ├── RamseyScene/                  # RamseyLab.tsx
│       ├── TuranScene/                   # TuranLab.tsx
│       └── VennDiagram/                  # InclusionExclusionLab.tsx, VennDiagramSvg.tsx
├── lib/
│   ├── math/                             # Pure TS algorithms (core.ts + 11 module engines; zero React imports)
│   ├── problems/problemGenerator.ts      # Parametric Easy/Medium/Hard generator + checkProblemAnswer()
│   ├── steps/                            # 11 pure step-trace builders returning Trace<S>
│   ├── store/                            # uiStore.ts & sessionStore.ts (Zustand)
│   ├── types/trace.ts                    # Verdict, Step<S>, Trace<S>, ValidationResult<T>
│   ├── learnContent.ts                   # LEARN_GUIDES (7 stages for all 11 modules)
│   ├── modules.ts                        # UNIT_3_MODULES registry & getModuleBySlug()
│   └── utils.ts                          # cn() Tailwind class merger
├── workers/
│   ├── derangements.worker.ts            # Batched permutation streaming for n <= 8
│   ├── onto.worker.ts                    # Exhaustive surjection counter for m^n <= 50,000
│   └── ramsey.worker.ts                  # Exhaustive 32,768 2-coloring checker for K6
├── tests/
│   ├── m0-sanity.test.ts                 # Module registry uniqueness check
│   ├── pigeonhole.test.ts                # Pigeonhole & Generalized Pigeonhole math
│   ├── counting.test.ts                  # Inclusion–Exclusion, Derangements, Onto Functions
│   ├── numberTheory.test.ts              # Euler's Phi & Prime Counting
│   ├── graphsAndSequences.test.ts        # Ramsey, Mantel, Turán, Erdős–Szekeres
│   ├── problems.test.ts                  # Problem generator across 11 modules × 3 difficulties
│   ├── traces.test.ts                    # Trace structure & precondition-backed verdict invariants
│   └── validation.test.ts                # Strict validation & Inclusion–Exclusion consistency checks
├── out/                                  # Static export build output (from `pnpm build`)
├── discretelab-prompt-v2.md              # Original build specification (M0–M6)
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
├── vitest.config.ts
├── eslint.config.mjs
└── postcss.config.mjs
```

---

## 4. Architectural Deep Dive

### The Step-Trace Pattern (`Step<S>`, `Trace<S>`, `<StepSolver>`)

Every module's step-by-step solver is decoupled from React via a **pure step trace** defined in `lib/types/trace.ts`:

```ts
export type Verdict = 'guaranteed' | 'observed' | 'verified-exhaustive';

export interface Step<S> {
  id: string;
  title: string;
  explanation: string;
  latex?: string;
  highlight?: string[];
  state: S;          // Immutable snapshot consumed by the Visualization component
  verdict?: Verdict; // Attached to steps asserting a mathematical claim
}

export type Trace<S> = Step<S>[];

export interface ValidationResult<T> {
  ok: boolean;
  value?: T;
  error?: string;
}
```

- Pure builders in `lib/steps/*.ts` accept validated inputs and return `Trace<S>`.
- `<StepSolver trace={...} Visualization={...} />` (`components/solver/StepSolver.tsx`) is the single reusable playback shell across all 11 modules:
  - Resets `currentIndex` to `0` and pauses playback automatically whenever `trace` changes.
  - Auto-advance timer runs at `intervalMs = Math.max(220, Math.round(1300 / speed))` across speeds `[0.25, 0.5, 1, 1.5, 2, 3, 4]`.
  - Renders `<PlaybackControls>` (`Previous`, `Play`/`Pause`, `Next`, `Reset`, `Auto-solve` jumping to `trace.length - 1`, and speed `<Slider>`), the custom `Visualization` component, current step KaTeX/explanation card, and clickable `<StepList>`.
  - `<StepList>` keeps past steps visible at `opacity-65` and future steps at `opacity-45`, while highlighting the current step with its KaTeX display formula.
  - Keyboard shortcuts when focused on the solver container (skipping `INPUT`/`TEXTAREA`/`SELECT`): `ArrowLeft` (prev), `ArrowRight` (next), `Space` (play/pause), `R` (reset).
  - Announces each step to screen readers via `<div className="sr-only" aria-live="polite" aria-atomic="true">`.

### Verification Honesty Model

Defined in `lib/types/trace.ts` and rendered via `components/math/VerdictBadge.tsx`:

| `Verdict` Value | UI Label | Styling & Icon | Mathematical Meaning |
|---|---|---|---|
| `'guaranteed'` | **Guaranteed** | Solid green border, `ShieldCheck` | Follows deductively from a theorem once verified preconditions hold in code (e.g., `n > m` in Pigeonhole, `|E| > floor(n²/4)` in Mantel, `n >= 6` fully 2-colored in Ramsey, `!hasDuplicates && n >= (r-1)(s-1)+1` in Erdős–Szekeres). |
| `'observed'` | **Observed** | Dashed amber border, `Eye` | Seen in a random trial or non-guaranteed configuration only (e.g., collision seen when `n <= m` → *"possible, not guaranteed"*). Never presented as proof. |
| `'verified-exhaustive'` | **Verified (exhaustive)** | Double cyan border, `CheckCheck` | Checked exhaustively across every finite case by the math engine or a Web Worker (e.g., all `32,768` 2-colorings of `K_6`, sieve vs. trial division, `K_r` clique backtracking, `n <= 16` brute-force LIS/LDS check). |

### Exact `BigInt` Arithmetic & Hard Limits

`lib/math/core.ts` provides `BigInt`-backed `factorial`, `nCr`, `bigIntPow`, `gcdBigInt`, and `formatBigInt` (comma formatting up to 28 digits, or `head…tail (N digits)` beyond) alongside `validateInt`, `gcd`, `gcdWithSteps`, and `primeFactorize`.

All user inputs are validated via `ValidationResult<T>` before computation: non-integers, `NaN`, `Infinity`, negatives, or over-limit inputs show an inline `role="alert"` message and **never** silently clamp. Requests exceeding visual/animation limits switch cleanly to formula/summary mode with an explicit notice:

| Module | Visual / Enumerated Limit | Beyond the Limit / Behavior |
|---|---|---|
| **Pigeonhole / Generalized** | `objects <= 60`, `boxes <= 30` (`PIGEONHOLE_LIMITS`) | Formula-only mode up to `10^9` (`1,000,000,000`) |
| **Inclusion–Exclusion** | `2`, `3`, or `4` sets (`0..100,000` per intersection) | Subset monotonicity & Möbius non-negativity checks block invalid Venn diagrams |
| **Derangements** | Enumerate permutations for `n <= 8` (`40,320` max) | Exact `BigInt` IE sum, recurrence, and `round(n!/e)` up to `n = 170` |
| **Onto Functions** | Interactive editor `n <= 7`, `m <= 6`; worker enumeration `m^n <= 50,000` | Formula mode supports `n, m <= 50` via `BigInt` (`ONTO_LIMITS`) |
| **Euler's Phi Function** | Interactive `1..n` coprime grid for `n <= 500` | Prime factorization product formula up to `10^12` (`1,000,000,000,000`) |
| **Prime Counting** | Animated sieve grid `n <= 400`; trial-division check `n <= 10^4` | Sieve computation & `π(n)` summary up to `10^6` (`1,000,000`) |
| **Ramsey (`R(3,3)`)** | Interactive `K_n` editor for `3 <= n <= 8`; exhaustive `K_6` worker (`32,768`) | Explicitly scoped to `R(3,3) = 6` only |
| **Mantel / Turán** | Graph editor `2 <= n <= 12` (Mantel) / `3 <= n <= 12` (Turán) | Rejected with inline range message (`GRAPH_EDITOR_LIMITS`) |
| **Erdős–Szekeres** | Sequence length `<= 40` (`r, s` in `1..20`); brute-force verify `n <= 16` | Rejected with inline range message; warns if duplicates violate strict theorem |

### State Management (`useUiStore` & `useSessionStore`)

1. **`lib/store/uiStore.ts` (`useUiStore`)** — In-memory UI preferences:
   - `theme`: `'dark'` (default) | `'light'` (`setTheme`, `toggleTheme`)
   - `reduceMotion`: `boolean` (default `false`; `setReduceMotion`, `toggleReduceMotion`)
   - `sidebarCollapsed`: `boolean` (default `false`; `setSidebarCollapsed`, `toggleSidebarCollapsed`)
2. **`lib/store/sessionStore.ts` (`useSessionStore`)** — Session-scoped telemetry:
   - State: `problemsSolved`, `conceptsExplored` (`ModuleSlug[]`), `experimentsRun`, `currentStreak`, `hintsUsed`, `experimentHistory` (`ExperimentRecord[]`, capped at 100 in memory), `persistOptIn` (`boolean`, default `false`).
   - Actions: `recordConceptExplored`, `recordExperiment`, `clearExperimentHistory`, `recordProblemAttempt`, `recordHintUsed`, `setPersistOptIn`, `hydrateIfOptedIn`.
   - **Privacy-by-default:** In-memory only unless the user enables *"Remember stats in this browser (opt-in)"* on the dashboard, which persists JSON (truncating `experimentHistory` to 50 entries) under `localStorage` key `'discretelab-session-v1'`. Unchecking deletes the key immediately.

---

## 5. Routes, Layout Shell & Global Styling (`app/`)

- **`app/layout.tsx` (`RootLayout`)**: Loads `@fontsource/newsreader` (`400`, `500`, `600`, `400-italic`), `@fontsource/inter` (`400`, `500`, `600`, `700`), and `@fontsource/jetbrains-mono` (`400`, `500`), sets `<html lang="en" className="dark" suppressHydrationWarning>`, and wraps children in `<PageShell>`.
- **`app/globals.css`**: Imports `katex/dist/katex.min.css`, defines `:root, .dark` and `.light` CSS variables, `.prose-lab` (`Newsreader`, `1.0625rem`, `line-height: 1.7`, `max-width: 70ch`), `.katex-display` overflow scrolling, and `[data-reduce-motion='true']` / `@media (prefers-reduced-motion: reduce)` `0.01ms` transition overrides.

| Route | Source File | Purpose & Behavior |
|---|---|---|
| `/` | `app/page.tsx` | **Dashboard**: Hero section, `<HeroTheoremPreview>`, quick-start CTAs (`/unit-3/pigeonhole`, `/practice`, `/learn`), opt-in persistence checkbox + 4 Session Laboratory Stats cards, `<CoreLoopStrip>`, and `<ModuleExplorerGrid>`. |
| `/learn` | `app/learn/page.tsx` | **Guided Learn Mode**: Module tabs for all 11 topics + 7 progressive stages (*Definition → Intuition → Worked example → Interactive experiment → Derivation → Proof → Practice problem*) powered by `LEARN_GUIDES` and `<TryItYourself>`. Calls `recordConceptExplored(selectedSlug)`. |
| `/practice` | `app/practice/page.tsx` | **Practice Laboratory**: Parametric problem generator (`generateProblemForModule`) filtered by topic (`All` or any module) × difficulty (`Easy`, `Medium`, `Hard`). Starts with a deterministic PRNG (`initialDeterministicProblem`) for hydration safety. Features `Try Myself`, `Show Hint (0/5)` (`<HintLadder>`), `Step-by-Step Solution`, and auto-reveals hints 1–3 on wrong attempts. |
| `/about` | `app/about/page.tsx` | **About & Verification Honesty**: Project overview, `<VerdictBadge>` guide, Unit 3 module links, and `LIMITS_TABLE`. |
| `/demo` | `app/demo/page.tsx` | **M0 Component Harness**: Renders `VerdictBadge`, `FormulaBlock`, `StepSolver` with a 5-step dummy `n = 4, m = 3` trace (`DemoBoxVisualization`), and `ProofStep`. |
| `/unit-3/<slug>` | `app/unit-3/<slug>/page.tsx` | **11 Module Pages**: Each is a 5-line Server Component wrapper mounting its corresponding `*Lab` client component (`pigeonhole`, `generalized-pigeonhole`, `inclusion-exclusion`, `derangements`, `onto-functions`, `euler-phi`, `prime-counting`, `ramsey`, `mantel`, `turan`, `erdos-szekeres`). |

---

## 6. Pure Math Engine, Step Builders & Data (`lib/`)

> **Architectural Rule:** Files in `lib/math/`, `lib/steps/`, and `lib/problems/` never import React or `components/`.

### Core Types, Module Registry & Learn Content
- **`lib/types/trace.ts`**: `Verdict`, `Step<S>`, `Trace<S>`, `ValidationResult<T>`.
- **`lib/modules.ts`**: `ModuleSlug` union, `DifficultyLevel` (`'Foundational' | 'Intermediate' | 'Advanced'`), `ModuleDefinition`, `UNIT_3_MODULES` (`3.1`–`3.11`), and `getModuleBySlug(slug)`.
- **`lib/learnContent.ts`**: `LEARN_GUIDES` mapping every `ModuleSlug` to `definition`, `definitionLatex`, `intuition`, `workedExample`, `workedExampleLatex`, `experimentPrompt`, `derivation`, `derivationLatex`, and `proofSummary`.
- **`lib/utils.ts`**: `cn(...inputs)` combining `clsx` and `tailwind-merge`.

### Pure Math Engine (`lib/math/`)

| File | Key Exports & Limits | Mathematical Implementation |
|---|---|---|
| `core.ts` | `validateInt`, `factorial`, `nCr`, `bigIntPow`, `gcdBigInt`, `gcd`, `gcdWithSteps`, `primeFactorize`, `formatBigInt` | `BigInt` exact arithmetic; trial-division prime factorization in `[1, 1e12]`; Euclidean step recorder; `BigInt` formatting. |
| `pigeonhole.ts` | `PIGEONHOLE_LIMITS` (`60` obj, `30` box, `1e9` formula), `validatePigeonhole`, `exactNoCollisionRatio`, `analyzePigeonhole`, `runPigeonholeTrial` | Exact reduced rational `m!/((m-n)!·m^n)` via `BigInt` for `n <= 1000` (log-space fallback beyond), plus `random` / `sequential` / `custom` trial simulation tracking first collision box & step. |
| `generalizedPigeonhole.ts` | `validateGeneralizedPigeonhole`, `analyzeGeneralizedPigeonhole` | Computes `ceilValue`, `floorValue`, `extraBoxesCount`, `kValue` (`ceil(n/m) - 1`), and `roundRobinDistribution` counts. |
| `inclusionExclusion.ts` | `popcount`, `getAllNonEmptyMasks`, `maskToIntersectionLabel`, `maskToExclusiveLabel`, `computeDisjointRegions`, `validateInclusionExclusion`, `solveInclusionExclusion` | Bitmask-indexed (`1..(1<<setCount)-1`) 2/3/4-set solver (`0..100,000`). Enforces monotonicity (`I[mask] <= I[parent]`) and Möbius inversion non-negativity (`R[mask] >= 0`). Computes `directUniverseCount` and `regionMaskCoverageInTerms`. |
| `derangements.ts` | `DERANGEMENT_LIMITS` (`maxEnumerateN: 8`, `maxFormulaN: 170`), `validateDerangements`, `derangementCountIE`, `derangementCountRecurrence`, `derangementApprox`, `analyzeDerangements`, `evaluatePermutationFixedPoints`, `generatePermutationsBatched` | Exact `BigInt` IE formula $\sum (-1)^k n!/k!$, recurrence $D(n) = (n-1)(D(n-1)+D(n-2))$, independent 360-digit scaled $1/e$ calculation of `round(n!/e)`, and lexicographical generator yielding permutation batches. |
| `ontoFunctions.ts` | `ONTO_LIMITS` (`n<=7, m<=6` interactive; `n,m<=50` formula; `m^n<=50,000` enum), `validateOntoInputs`, `stirlingSecondKind`, `countOntoFunctions`, `analyzeOntoFunctions`, `analyzeMapping`, `enumerateSurjectionsCount` | Computes $\sum (-1)^k \binom{m}{k}(m-k)^n$ and cross-checks against $m!\,S(n,m)$ via `BigInt`; diagnoses function / injective / surjective / bijective properties on arbitrary relations; enumerates all $m^n$ functions when $m^n \le 50,000$. |
| `eulerPhi.ts` | `EULER_PHI_LIMITS` (`maxVisualN: 500`, `maxFactorN: 1e12`), `validateEulerPhi`, `computeEulerPhiValue`, `analyzeEulerPhi`, `inspectCoprimeEuclidean` | Integer-only product `floor(result / p) * (p - 1)` (no floating-point rounding); `gcdWithSteps(n, k)` inspector; divisor-sum check $\sum_{d\mid n}\varphi(d) = n$ for $n \le 10,000$. |
| `primeCounting.ts` | `PRIME_COUNTING_LIMITS` (`maxAnimatedSieveN: 400`, `maxTrialDivisionVerifyN: 10,000`, `maxComputedN: 1,000,000`), `validatePrimeCounting`, `sievePrimes`, `isPrimeTrial`, `trialDivisionCount`, `analyzePrimeCounting` | Sieve of Eratosthenes crossing multiples starting at $p^2$, recording per-prime `SievePrimePass` data, trial-division cross-check, and $\pi(x)$ vs. $x/\ln(x)$ `pntSeries`. |
| `ramsey.ts` | `RAMSEY_LIMITS` (`3..8`), `validateRamseyVertices`, `getEdgesK`, `edgeCountK`, `findMonochromaticTriangles`, `k5TriangleFreeColoring`, `verifyK6Exhaustive` | Detects monochromatic triangles in $K_n$, generates the $K_5$ red-pentagon/blue-pentagram counterexample, and exhaustively checks all $2^{15} = 32,768$ 2-colorings of $K_6$ using 20 precomputed triangle bitmasks. |
| `mantel.ts` | `GRAPH_EDITOR_LIMITS` (`2..12`), `validateMantelVertices`, `mantelMaxEdges`, `normalizeUndirectedEdges`, `buildExtremalBipartiteEdges`, `findTriangles`, `analyzeMantelGraph` | Computes $\lfloor n^2/4 \rfloor$, constructs $K_{\lfloor n/2 \rfloor, \lceil n/2 \rceil}$, detects triangles, and finds any degree-sum witness edge $d(u)+d(v) > n$. |
| `turan.ts` | `validateTuranParams`, `buildTuranGraph`, `findCliquesOfSize`, `analyzeTuranGraph`, `bruteForceMaxKrFreeEdges` | Builds balanced $T(n, r-1)$ partitions, sums $|V_i||V_j|$ exactly without floats, compares against $(1 - 1/(r-1))n^2/2$, detects $K_r$ cliques via backtracking, and includes an $n \le 7$ brute-force verifier. |
| `erdosSzekeres.ts` | `ERDOS_SZEKERES_LIMITS` (`maxSequenceLength: 40`, `maxBruteForceVerifyLength: 16`), `parseSequenceInput`, `validateErdosSzekeresThreshold`, `computeErdosSzekeresDP`, `checkErdosSzekeresGuarantee`, `bruteForceLisLds` | $O(n^2)$ strictly increasing/decreasing DP with path reconstruction, `(inc[i], dec[i])` pair uniqueness verification, duplicate detection, $(r-1)(s-1)+1$ guarantee check, and $2^n$ brute-force check ($n \le 16$). |

### Step-Trace Builders (`lib/steps/`)

| File | Builder & State Type | Trace Behavior |
|---|---|---|
| `pigeonholeSteps.ts` | `buildPigeonholeTrace` (`PigeonholeStepState`) | Steps through each object placement; switches to a 2-step formula trace when `n > 60` or `m > 30`. Verdict `'guaranteed'` iff `n > m`, else `'observed'`. |
| `generalizedPigeonholeSteps.ts` | `buildGeneralizedPigeonholeTrace` (`GeneralizedPigeonholeStepState`) | Animates full round-robin passes plus remainder placements (or 2-step ceiling trace beyond visual limits); ends with `'guaranteed'`. |
| `inclusionExclusionSteps.ts` | `buildInclusionExclusionTrace` (`InclusionExclusionStepState`) | Steps through all alternating terms and tracks `regionMultiplicities` converging to `1`; ends with `'guaranteed'`. |
| `derangementsSteps.ts` | `buildDerangementsTrace` (`DerangementsStepState`) | Steps through `(-1)^k n!/k!` terms (summarizing middle terms when `n > 14`); ends with `'guaranteed'`. |
| `ontoFunctionsSteps.ts` | `buildOntoFunctionsTrace` (`OntoStepState`) | Short-circuits to 2 steps when `n < m` (`0` onto functions) or steps through `k = 0..m` avoid-`k` terms; ends with `'guaranteed'`. |
| `eulerPhiSteps.ts` | `buildEulerPhiTrace` (`EulerPhiStepState`) | Handles `n = 1` base case or steps through prime factorization and each `(1 - 1/p)` reduction; ends with `'guaranteed'`. |
| `primeCountingSteps.ts` | `buildPrimeCountingTrace` (`PrimeCountingStepState`) | Steps through prime passes `p <= floor(sqrt(n))` starting at `p²` (or summary mode for `n > 400`); ends with `'verified-exhaustive'` when trial-checked (`n <= 10^4`) else `'guaranteed'`. |
| `ramseySteps.ts` | `buildRamseyTrace` (`RamseyStepState`) | Inspects $K_n$, highlights vertex 1 pigeonhole degree $\lceil(n-1)/2\rceil$, and attaches `'guaranteed'` only when `n >= 6` and all edges are colored; otherwise `'observed'`. |
| `mantelSteps.ts` | `buildMantelTrace` (`MantelStepState`) | Computes $\lfloor n^2/4 \rfloor$, compares `|E|`, highlights degree-sum witness edge if found, and marks `'guaranteed'` when `|E| > floor(n²/4)` else `'verified-exhaustive'`. |
| `turanSteps.ts` | `buildTuranTrace` (`TuranStepState`) | Shows balanced `T(n, r-1)` partition sizes, exact edge bound, and marks `'guaranteed'` if `|E| > |E(T)|` else `'verified-exhaustive'`. |
| `erdosSzekeresSteps.ts` | `buildErdosSzekeresTrace` (`ErdosSzekeresStepState`) | Steps `i = 0..n-1` updating `inc[i]` and `dec[i]`; attaches `'guaranteed'` only when `!hasDuplicates && n >= (r-1)(s-1)+1`, else `'verified-exhaustive'`. |

### Parametric Problem Generator (`lib/problems/`)

- **`problemGenerator.ts`**:
  - `generateProblemForModule(slug, difficulty, rng?)` generates valid `GeneratedProblem` instances across all 11 modules × 3 difficulties (`Easy`, `Medium`, `Hard`), validating every answer through `lib/math/*`.
  - Difficulty scales real mathematical complexity: e.g., Generalized Pigeonhole `Hard` poses the inverse $k\cdot m + 1$ question; Inclusion–Exclusion `Easy` uses 2 sets while `Medium`/`Hard` use 3 sets; Mantel `Hard` asks for the minimum edges forcing a triangle ($\lfloor n^2/4 \rfloor + 1$); Erdős–Szekeres `Hard` asks for $(r-1)(s-1)+1$.
  - Every problem ships with `hints` (tuple of 5 progressive hints), `solutionSteps`, `solutionExplanation`, and optional `latexPrompt`.
  - `checkProblemAnswer(problem, userRaw)` trims, lowercases, and strips commas before comparing against `expectedAnswer`.

---

## 7. Component Architecture & Module Visualizations (`components/`)

### Layout, UI Primitives, Math & Solver Components
- **`components/layout/`**:
  - `PageShell.tsx`: Syncs `useUiStore` (`theme` → `.dark`/`.light` class on `<html>`, `reduceMotion` → `data-reduce-motion` attribute) and renders `<Sidebar>`, `<TopBar>`, `<main>`, and `<MobileNav>`.
  - `Sidebar.tsx`: Sticky collapsible desktop sidebar (`md+`) with `Laboratory` links (`/`, `/practice`, `/learn`, `/about`) and `Unit 3 — Combinatorics` (`3.1`–`3.11`).
  - `TopBar.tsx`: Sticky header displaying active breadcrumb (`Unit 3 / ...`), `Reduce motion` toggle, and `Light`/`Dark` theme toggle.
  - `MobileNav.tsx`: Fixed bottom bar (`< md`) with `Home`, `Modules` (modal sheet listing all 11 modules + difficulty), `Practice`, `Learn`, and `About`.
  - `ModulePageTemplate.tsx`: Enforces the 7-section layout (`Problem`, `Learn`, `Experiment & Visualize`, `Step-by-Step Solver`, `Proof`, `Verification`, `Try Another Example`) and records `recordConceptExplored(slug)`.
- **`components/ui/`**:
  - `Button.tsx` (`cva` variants `primary | secondary | outline | ghost | danger`, sizes `sm | md | lg | icon`), `Card.tsx` (`Card`, `CardHeader`, `CardTitle`, `CardContent`), `Badge.tsx`, `Input.tsx`, and `Slider.tsx`.
- **`components/math/`**:
  - `Katex.tsx`: Memoized `katex.renderToString` wrapper (`display` inline/block).
  - `FormulaBlock.tsx`: Numbered equation box (`label`, `latex`, `caption`).
  - `ProofStep.tsx`: Structured theorem proof card (`Given | Assumption | Reasoning | Theorem used | Conclusion`) with *"Step through proof"* / *"Show full proof"* toggle, symbol highlight pills, and `∎` Q.E.D. marker.
  - `VerdictBadge.tsx`: Renders `Guaranteed`, `Observed`, or `Verified (exhaustive)` badges with distinct border styles and Lucide icons.
- **`components/solver/`**:
  - `StepSolver.tsx`, `PlaybackControls.tsx`, `StepList.tsx`: Complete trace playback shell.
  - `HintLadder.tsx`: Progressive 5-hint reveal component logging `recordHintUsed()`.
  - `TryItYourself.tsx`: Embedded practice widget with difficulty selector, seeded initial PRNG, auto-reveal of hints 1–3 on wrong attempts 1–3, and *"Show solution"* after 3 wrong attempts.
  - `ExperimentHistoryPanel.tsx`: Displays `experiments`, `collisions`, `no collisions`, `avg occupancy`, scrollable attempt table, and `Clear` button.

### Landing & Animation Components
- **`components/animations/MotionPrimitives.tsx`**: `useReducedMotionSafe()` (checks OS `prefers-reduced-motion` OR `useUiStore.reduceMotion`), `LAB_TRANSITION`, `LAB_STEP_VARIANTS`.
- **`components/landing/`**:
  - `HeroTheoremPreview.tsx` & `PreviewScenes.tsx`: Auto-cycling (`900ms` tick, pauses on hover/click/reduced motion) 4-tab preview widget (`PigeonholeMini`, `VennMini`, `SieveMini`, `RamseyMini`).
  - `CoreLoopStrip.tsx`: Interactive 6-stage `Learn → Verify` strip.
  - `ModuleExplorerGrid.tsx`: Filterable (`All`, `Foundational`, `Intermediate`, `Advanced`) card grid for all 11 modules.

### All 11 Unit 3 Interactive Labs & Shared Editors (`components/visualizations/`)

| Module | Files | Features & Verification Mechanics |
|---|---|---|
| **3.1 Pigeonhole** | `PigeonholeLab.tsx`, `PigeonholeControls.tsx`, `PigeonholeScene.tsx` | `random` / `sequential` / `custom` (click object then box) strategies; SVG box grid (`n <= 60, m <= 30`); collision highlighting; `<ExperimentHistoryPanel>`; compares exact `BigInt` $m!/((m-n)!m^n)$ against observed session collision fraction. |
| **3.2 Generalized Pigeonhole** | `GeneralizedPigeonholeLab.tsx`, `GeneralizedPigeonholeScene.tsx` | Toggle direct `(n, m)` vs. `n > k·m` form; round-robin balance SVG showing why `n mod m` boxes still reach $\lceil n/m \rceil$. |
| **3.3 Inclusion–Exclusion** | `InclusionExclusionLab.tsx`, `VennDiagramSvg.tsx` | 2- & 3-set proportional SVG circles and 4-set 4-ellipse diagram; live monotonicity & Möbius consistency validation; clickable region inspector showing multiplicity across partial sums; explicit universe count check. |
| **3.4 Derangements** | `DerangementsLab.tsx`, `DerangementsScene.tsx` | `DerangementEnumeratorPanel` spawning `workers/derangements.worker.ts` with 30ms batch draining, Pause/Resume, progress bar, underlined fixed points, and `All`/`Derangements only` filter; compares IE sum, recurrence, and `round(n!/e)`. |
| **3.5 Onto Functions** | `OntoFunctionsLab.tsx`, `BipartiteMappingEditor.tsx` | Interactive SVG bipartite editor (click or drag arrows between domain $1..n$ and codomain $1..m$); live function / injective / surjective / bijective diagnostics explaining failing elements; `workers/onto.worker.ts` verification button for $m^n \le 50,000$. |
| **3.6 Euler's Phi** | `EulerPhiLab.tsx` | Clickable `1..n` coprime grid (`n <= 500`); click any $k$ to inspect step-by-step Euclidean algorithm proving $\gcd(k, n)$; exact integer product steps; divisor-sum check $\sum_{d\mid n}\varphi(d) = n$. |
| **3.7 Prime Counting** | `PrimeCountingLab.tsx`, `SieveScene.tsx` | `SieveGridScene` (`2..n` animated grid for `n <= 400`, legend for current prime / crossing at $p^2$ / composite / prime) and `PntComparisonChart` (D3 `scaleLinear` + `d3.line` SVG comparing $\pi(x)$ vs. $x/\ln(x)$ as a side note); trial-division check (`n <= 10^4`). |
| **3.8 Ramsey (`R(3,3)`)** | `RamseyLab.tsx`, `GraphEditor.tsx` | Shared `<GraphEditor mode="ramsey">` on $K_n$ (`3 <= n <= 8`), click edges to cycle `uncolored → red → blue`, random/clear buttons, 1-click $K_5$ counterexample, live monochromatic triangle highlighter, and `workers/ramsey.worker.ts` exhaustive $K_6$ (`32,768`) verifier. |
| **3.9 Mantel's Theorem** | `MantelLab.tsx`, `GraphEditor.tsx` | Shared `<GraphEditor mode="simple">` (`2 <= n <= 12`), live $\lfloor n^2/4 \rfloor$ edge meter, 65ms/edge animated $K_{\lfloor n/2 \rfloor, \lceil n/2 \rceil}$ builder, live triangle & degree-sum witness $d(u)+d(v)>n$ highlighting. |
| **3.10 Turán's Theorem** | `TuranLab.tsx`, `GraphEditor.tsx` | Shared `<GraphEditor mode="simple">` with `vertexPartitions` color-coding (`PART_COLORS`) for $T(n, r-1)$ (`3 <= n <= 12`), exact part-pair sum vs. $(1 - 1/(r-1))n^2/2$, backtracking $K_r$ clique highlighting, linked to Mantel ($r=3$). |
| **3.11 Erdős–Szekeres** | `ErdosSzekeresLab.tsx`, `ErdosSzekeresScene.tsx` | Sequence (`len <= 40`) & `(r, s)` inputs, SVG bar chart (active index, LIS, LDS, intersection colors), `(inc[i], dec[i])` proof table, duplicate warning, and `n <= 16` brute-force check. |

---

## 8. Web Workers (`workers/`)

Heavy exhaustive checks run off the main thread using Next.js/Webpack `new Worker(new URL('...', import.meta.url))`:

| Worker File | Math Engine Call | Request Schema | Response Messages |
|---|---|---|---|
| `workers/derangements.worker.ts` | `generatePermutationsBatched(n, batchSize)` | `{ type: 'start'; n: number; batchSize?: number }` | `batch` (`records`, `processed`, `derangementsSoFar`), `done` (`totalProcessed`, `totalDerangements`), `error` |
| `workers/onto.worker.ts` | `enumerateSurjectionsCount(n, m)` | `{ n: number; m: number }` | `done` (`totalChecked`, `surjectiveCount`), `error` |
| `workers/ramsey.worker.ts` | `verifyK6Exhaustive(onProgress)` | `{ type: 'verify-k6' }` | `progress` (`checked`, `total` every 4,096 colorings), `done` (`totalColorings: 32768`, `triangleFreeCount: 0`, red-only / blue-only / both breakdown) |

---

## 9. Visual Design System & Accessibility

- **Theme Tokens (`app/globals.css`, `tailwind.config.ts`):**
  - Dark-first ink-navy palette (`--bg: #0d1117`, `--surface: #131922`, `--surface-elevated: #1a2230`, `--border: #252f3f`, `--text: #e6edf3`) plus full light theme (`--bg: #f6f7f9`, `--surface: #ffffff`, `--text: #111827`).
  - Single primary accent (`--accent: #7c83ff` dark / `#4338ca` light) and math highlight (`--math: #38bdf8` dark / `#0369a1` light).
  - Textbook typography: `Newsreader` for prose (`.prose-lab`, `max-width: 70ch`), `Inter` for controls, `JetBrains Mono` for tables/traces, and `∎` markers at proof endings.
- **Accessibility & Motion:**
  - Respects OS `prefers-reduced-motion` and a global `Reduce motion` toggle (`data-reduce-motion="true"` + `useReducedMotionSafe()`).
  - Never conveys information by color alone: verdict badges pair color with border style (solid/dashed/double) + icon; Ramsey edges pair red solid vs. blue dashed lines; sieve cells pair color with strikethrough + `aria-label`.
  - Keyboard-accessible SVGs and horizontal scroll containers keep visualizations legible on `390px` mobile screens without shrinking labels.

---

## 10. Testing & Verification Suite (`tests/`)

Configured in `vitest.config.ts` (`environment: 'node'`, `@/*` alias, `tests/**/*.test.ts`).

| Test File | Verified Coverage |
|---|---|
| `tests/m0-sanity.test.ts` | Verifies all 11 modules are registered in `UNIT_3_MODULES` with unique slugs/hrefs (`3.1`–`3.11`). |
| `tests/pigeonhole.test.ts` | Exact `BigInt` rational `exactNoCollisionRatio(3, 5) = 12/25`, `n > m` vs `n <= m` trials, Generalized Pigeonhole `(25, 6) → ceil = 5`. |
| `tests/counting.test.ts` | Random consistent 2/3/4-set Inclusion–Exclusion vs. direct union count; `D(0..10)` and `D(n)` IE = recurrence = `round(n!/e)` up to `n = 50` + `n = 6` batched enumeration (`265`); Surjections `S(4,3)*3! = 36`, `n<m → 0`, `n=m → n!`, enumeration, and `analyzeMapping` diagnostics. |
| `tests/numberTheory.test.ts` | Known `φ(n)` values (`1, 12, 13, 36, 97`), divisor-sum identity `Σ_{d|n} φ(d) = n`, Euclidean steps, `π(100)=25`, `π(1000)=168`, sieve vs. trial division up to `10,000` (`1,229` primes), `p²` pass starts. |
| `tests/graphsAndSequences.test.ts` | `K_5` pentagon/pentagram triangle-free check; exhaustive `32,768` `K_6` Ramsey check (`0` triangle-free); Mantel/Turán vs. brute force (`3 <= r <= n <= 7`); Erdős–Szekeres `[8,3,5,7,2,6,1,4]` (`LIS=3, LDS=4`) and random sequences (`n <= 12`) vs. brute force. |
| `tests/problems.test.ts` | Generates `Easy`, `Medium`, `Hard` problems across all 11 modules; checks 5 hints, solution steps, and `checkProblemAnswer()`. |
| `tests/traces.test.ts` | Checks every module's trace builder: non-empty trace, defined final `verdict`, and guarantees `verdict: 'guaranteed'` never appears when theorem preconditions fail. |
| `tests/validation.test.ts` | Rejects `NaN`, `Infinity`, `-1`, `2.5`, and over-limit inputs across all 11 modules, plus specific Inclusion–Exclusion inconsistency errors (`cannot exceed`, `negative`). |

---

## 11. Development, Scripts & Deployment

### Prerequisites
- Node.js (v20+ recommended)
- `pnpm`

### Commands

```bash
# Install dependencies
pnpm install

# Start Next.js development server (http://localhost:3000)
pnpm dev

# Run full verification gate (TypeScript + ESLint + Vitest + Static Export Build)
pnpm typecheck && pnpm lint && pnpm test && pnpm build

# Serve the static export locally from out/
pnpm start

# Watch unit tests during development
pnpm test:watch
```

Because `next.config.ts` sets `output: 'export'`, `pnpm build` writes a fully static bundle to `out/` ready for any static host (GitHub Pages, Vercel static, Netlify, Nginx, or `npx serve out`).

---

## 12. Codebase Conventions & Engineering Rules

1. **Strict Math/UI Separation:** Files in `lib/math/`, `lib/steps/`, and `lib/problems/` must never import React or `components/`.
2. **Strict Type Safety:** `strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`, and `@typescript-eslint/no-explicit-any: error`.
3. **Inline Validation:** Always validate via `ValidationResult<T>` and surface `role="alert"` messages; never silently clamp invalid inputs.
4. **Non-Blocking Workers:** Keep the main thread responsive by running exhaustive enumerations in `workers/*.worker.ts` and terminating workers cleanly on unmount or input change.
