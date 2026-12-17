# `components/` — UI Primitives, Solver Shell, Math Display & Visualizations

All React UI components live here, organized by responsibility. No component directly computes raw mathematical logic; everything consumes `lib/math/*`, `lib/steps/*`, and `lib/problems/*`.

---

## Folder Breakdown

### 1. `components/layout/` — Navigation & Page Shells
- **`PageShell.tsx`**: Syncs `useUiStore` (`theme` → `.dark`/`.light` class on `<html>`, `reduceMotion` → `data-reduce-motion`) and renders `<Sidebar>`, `<TopBar>`, `<main>` (`max-w-6xl`, `pb-24 md:pb-10`), and `<MobileNav>`.
- **`Sidebar.tsx`**: Persistent collapsible desktop sidebar (`md+`, `w-16` when collapsed, `w-56`/`lg:w-64`/`xl:w-72` expanded) with `Laboratory` links (`/`, `/practice`, `/learn`, `/about`) and `Unit 3 — Combinatorics` (`3.1`–`3.11`).
- **`TopBar.tsx`**: Sticky header showing active route/module title (`Unit 3 / ...`), `Reduce motion` toggle button, and `Light`/`Dark` theme switcher.
- **`MobileNav.tsx`**: Fixed bottom nav bar (`< md`) with `Home`, `Modules` (opens a modal drawer listing all 11 Unit 3 modules + difficulty), `Practice`, `Learn`, and `About`.
- **`ModulePageTemplate.tsx`**: Shared 7-section layout enforced across all 11 Unit 3 modules:
  1. `Problem` (`problemSection`)
  2. `Learn` (`learnSection`)
  3. `Experiment & Visualize` (`experimentSection`)
  4. `Step-by-Step Solver` (`solverSection`)
  5. `Proof` (`proofSection`)
  6. `Verification` (`verificationSection`)
  7. `Try Another Example` (automatically renders `<TryItYourself moduleSlug={slug} />`)
  - Also calls `recordConceptExplored(slug)` on mount.

### 2. `components/ui/` — Base Primitives
- **`Button.tsx`**: `cva`-powered button with variants (`primary`, `secondary`, `outline`, `ghost`, `danger`) and sizes (`sm`, `md`, `lg`, `icon`).
- **`Card.tsx`**: `Card`, `CardHeader`, `CardTitle`, `CardContent`.
- **`Badge.tsx`**: Compact pill badge (`surface-elevated` + `border`).
- **`Input.tsx`**: Monospace-styled form input with focus ring.
- **`Slider.tsx`**: Accessible `<input type="range">` wrapper (`aria-label={label}`).

### 3. `components/math/` — Mathematical Typography & Proofs
- **`Katex.tsx`**: Memoized `katex.renderToString` wrapper (`display` inline vs. block mode, `throwOnError: false`, `strict: 'ignore'`, optional `ariaLabel`).
- **`FormulaBlock.tsx`**: Numbered textbook equation container (`label`, `latex`, optional `caption`).
- **`ProofStep.tsx`**: Structured theorem proof card (`theoremTitle`, `statement`, `statementLatex`, `stages: ProofStageItem[]` of kind `Given | Assumption | Reasoning | Theorem used | Conclusion`). Supports toggling *"Step through proof"* / *"Show full proof"*, variable highlight pills, and ends the final stage with `∎`.
- **`VerdictBadge.tsx`**: Enforces Verification Honesty visually and semantically:
  - `'guaranteed'` → `Guaranteed` (green solid border, `ShieldCheck`)
  - `'observed'` → `Observed` (amber dashed border, `Eye`)
  - `'verified-exhaustive'` → `Verified (exhaustive)` (cyan double border, `CheckCheck`)

### 4. `components/solver/` — Step-Trace Player & Practice Widgets
- **`StepSolver.tsx`**: Reusable step-trace player accepting `trace: Trace<S>` and `Visualization: React.ComponentType<VisualizationComponentProps<S>>`.
  - Resets to index `0` and pauses whenever `trace` changes.
  - Auto-advance timer (`baseMs = 1300`, `intervalMs = max(220, round(1300 / speed))`).
  - Keyboard shortcuts on the container (`ArrowLeft`, `ArrowRight`, `Space`, `R`).
  - `<div className="sr-only" aria-live="polite">` announcements.
- **`PlaybackControls.tsx`**: Previous, Play/Pause, Next, Reset, Auto-solve, and speed slider (`0.25x`, `0.5x`, `1x`, `1.5x`, `2x`, `3x`, `4x`).
- **`StepList.tsx`**: Scrollable clickable list of steps (`isCurrent` highlighted, `isPast` dimmed `opacity-65`, `isFuture` dimmed `opacity-45`).
- **`HintLadder.tsx`**: Reveals up to 5 progressive hints one at a time, recording `recordHintUsed()` in `useSessionStore`.
- **`TryItYourself.tsx`**: Embedded per-module practice widget (`Easy`/`Medium`/`Hard` selector, `"Try another example"` button, seeded initial PRNG for SSR/hydration safety, auto-unlocks hints 1–3 on wrong attempts 1–3, offers *"Show solution"* at `wrongAttempts >= 3`).
- **`ExperimentHistoryPanel.tsx`**: Displays session `experimentHistory` (filtered optionally by `moduleSlug`), summary counters (`Experiments`, `Collisions`, `No collisions`, `Avg occupancy`), scrollable attempt table, and `Clear` button.

### 5. `components/animations/` — Motion Helpers
- **`MotionPrimitives.tsx`**: Exports `useReducedMotionSafe()` (returns `Boolean(useReducedMotion() || useUiStore.reduceMotion)`), `LAB_TRANSITION`, and `LAB_STEP_VARIANTS`.

### 6. `components/landing/` — Home Page Modules
- **`HeroTheoremPreview.tsx`**: Tabbed, auto-cycling (`900ms` tick, pauses on hover/tab click/reduced motion) mini preview card switching between `Pigeonhole`, `Venn IE`, `Sieve`, and `Ramsey K₅`.
- **`PreviewScenes.tsx`**: `PigeonholeMini`, `VennMini`, `SieveMini`, and `RamseyMini` SVG/DOM mini visualizations backed by `lib/math/*`.
- **`CoreLoopStrip.tsx`**: Interactive 6-stage strip (`01 · Learn` through `06 · Verify`) explaining how every module operates.
- **`ModuleExplorerGrid.tsx`**: Filterable grid (`All`, `Foundational`, `Intermediate`, `Advanced`) of all 11 modules with Lucide icons, difficulty badges, concept tags, and explore links.

### 7. `components/visualizations/` — Module Labs & Shared Editors

| Folder | Files | Key Components & Visualizations |
|---|---|---|
| `PigeonholeScene/` | `PigeonholeLab.tsx`, `PigeonholeControls.tsx`, `PigeonholeScene.tsx` | Strategy switcher (`random` / `sequential` / `custom` click-object-then-box), SVG box grid (`n <= 60, m <= 30`), collision banner, `<ExperimentHistoryPanel>`, and exact `BigInt` ratio vs. observed fraction. |
| `GeneralizedPigeonholeScene/` | `GeneralizedPigeonholeLab.tsx`, `GeneralizedPigeonholeScene.tsx` | Toggle between `(n, m)` and `n > k·m` forms; SVG round-robin box-load visualization highlighting boxes reaching `ceil(n/m)`. |
| `VennDiagram/` | `InclusionExclusionLab.tsx`, `VennDiagramSvg.tsx` | 2- & 3-set circles and 4-set 4-ellipse SVG diagram; live intersection validation; clickable region multiplicity inspector; direct universe count check. |
| `DerangementsScene/` | `DerangementsLab.tsx`, `DerangementsScene.tsx` | `DerangementEnumeratorPanel` spawning `workers/derangements.worker.ts` with 30ms batch draining, Pause/Resume, progress bar, fixed-point underlines, and `All`/`Derangements only` filter. |
| `OntoFunctionsScene/` | `OntoFunctionsLab.tsx`, `BipartiteMappingEditor.tsx` | Interactive SVG bipartite mapping editor (click or drag arrows between domain & codomain); live function/injective/surjective/bijective diagnostics; `workers/onto.worker.ts` verification button. |
| `EulerPhiScene/` | `EulerPhiLab.tsx` | `1..n` clickable coprime grid (`n <= 500`), live Euclidean algorithm step table for `gcd(k, n)`, integer product steps, and divisor-sum identity check. |
| `PrimeCountingScene/` | `PrimeCountingLab.tsx`, `SieveScene.tsx` | `SieveGridScene` (`2..n` animated grid for `n <= 400`, legend for current prime / crossing / composite / prime) and `PntComparisonChart` (D3 `scaleLinear` + `d3.line` SVG comparing exact `π(x)` vs. `x / ln(x)`). |
| `RamseyScene/` | `RamseyLab.tsx` | Uses `<GraphEditor mode="ramsey">` on `K_n` (`3 <= n <= 8`), cycles edges `uncolored → red → blue`, loads `K_5` counterexample, and launches `workers/ramsey.worker.ts` for exhaustive `32,768`-coloring `K_6` check. |
| `MantelScene/` | `MantelLab.tsx` | Uses `<GraphEditor mode="simple">` (`2 <= n <= 12`), live `floor(n²/4)` edge meter, 65ms/edge animated `K_{floor(n/2), ceil(n/2)}` extremal builder, triangle & `d(u)+d(v)>n` witness highlighting. |
| `TuranScene/` | `TuranLab.tsx` | Uses `<GraphEditor mode="simple">` with `vertexPartitions` color-coding for `T(n, r-1)` (`3 <= n <= 12`), exact part-pair sum vs. `(1 - 1/(r-1))n²/2`, live `K_r` clique highlighting. |
| `ErdosSzekeresScene/` | `ErdosSzekeresLab.tsx`, `ErdosSzekeresScene.tsx` | Sequence & `(r, s)` inputs, SVG bar chart highlighting active index, LIS (green), LDS (red), or intersection (cyan), `(inc[i], dec[i])` proof table, duplicate warning, and brute-force cross-check (`n <= 16`). |
| `GraphEditor/` | `GraphEditor.tsx` | Shared circular-layout SVG graph component supporting both `ramsey` mode (click edges to cycle 2-coloring) and `simple` mode (click two vertices to toggle an undirected edge), with partition coloring (`PART_COLORS`) and highlighted edges/vertices. |
