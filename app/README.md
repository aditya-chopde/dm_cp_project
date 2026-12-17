# `app/` — Next.js App Router Pages, Layout & Global Styling

This directory defines all HTTP routes, the global document shell, font loading, and CSS theme tokens for **DiscreteLab**. Because `next.config.ts` sets `output: 'export'`, every route compiles to static HTML/JS in `out/`.

---

## Global Shell & Design Tokens

- **`app/layout.tsx`** (`RootLayout`):
  - Imports self-hosted `@fontsource` weights for **Newsreader** (`400`, `500`, `600`, `400-italic`), **Inter** (`400`, `500`, `600`, `700`), and **JetBrains Mono** (`400`, `500`).
  - Sets `<html lang="en" className="dark" suppressHydrationWarning>` and wraps all routes in `<PageShell>`.
  - Sets page metadata (`title`, `description`).
- **`app/globals.css`**:
  - Imports `katex/dist/katex.min.css` and Tailwind CSS layers (`@tailwind base/components/utilities`).
  - Defines CSS custom properties for `:root, .dark` (ink-navy `#0d1117` background, `#131922` surface, `#1a2230` elevated surface, `#7c83ff` accent, `#38bdf8` math cyan) and `.light` (`#f6f7f9` background, `#ffffff` surface, `#4338ca` accent, `#0369a1` math).
  - Semantic verdict variables: `--verdict-guaranteed`, `--verdict-observed`, `--verdict-verified`, `--verdict-danger` (plus `-soft` backgrounds).
  - `.prose-lab`: serif `Newsreader`, `1.0625rem`, `line-height: 1.7`, `max-width: 70ch`.
  - `[data-reduce-motion='true']` and `@media (prefers-reduced-motion: reduce)` rules collapsing animations/transitions to `0.01ms`.

---

## Top-Level Routes

| File | Route | Type | Description |
|---|---|---|---|
| `app/page.tsx` | `/` | Client | **Dashboard**: Hero section with `<HeroTheoremPreview>`, quick-start CTAs (`/unit-3/pigeonhole`, `/practice`, `/learn`), opt-in browser persistence toggle (`hydrateIfOptedIn` / `setPersistOptIn`) and 4 session stat cards (`problemsSolved`, `conceptsExplored`, `experimentsRun`, `currentStreak`), `<CoreLoopStrip>`, and `<ModuleExplorerGrid>`. |
| `app/learn/page.tsx` | `/learn` | Client | **Guided Learn Mode**: Module selector tabs for all 11 modules (`UNIT_3_MODULES`) and 7 progressive disclosure stages (`Definition → Intuition → Worked example → Interactive experiment → Derivation → Proof → Practice problem`) powered by `LEARN_GUIDES` and `<TryItYourself>`. Automatically calls `recordConceptExplored(selectedSlug)`. |
| `app/practice/page.tsx` | `/practice` | Client | **Practice Laboratory**: Parametric problem generator (`generateProblemForModule`) filtered by topic (`All` or any `ModuleSlug`) and difficulty (`Easy`, `Medium`, `Hard`). Initial render uses deterministic PRNG (`initialDeterministicProblem`) to avoid hydration mismatches. Includes `Try Myself`, `Show Hint (0/5)` (`<HintLadder>`), `Step-by-Step Solution`, and auto-reveals hints 1–3 on successive wrong answers. |
| `app/about/page.tsx` | `/about` | Server/Static | **About & Verification Honesty**: Explains project purpose, renders all three `<VerdictBadge>` tiers (`guaranteed`, `observed`, `verified-exhaustive`), lists all 11 Unit 3 module links, and displays the full `LIMITS_TABLE` explaining visual/enumerated caps and beyond-limit fallbacks. |
| `app/demo/page.tsx` | `/demo` | Client | **M0 Component Harness**: Storybook-style verification page rendering `<VerdictBadge>`, `<FormulaBlock>`, `<StepSolver>` with a 5-step dummy `n = 4, m = 3` trace (`DemoBoxVisualization`), and `<ProofStep>`. |

---

## Unit 3 Module Routes (`app/unit-3/*/page.tsx`)

Each module route is a thin 5-line Server Component wrapper that mounts its corresponding `*Lab` client component from `components/visualizations/`:

| Route | Page File | Mounted Component |
|---|---|---|
| `/unit-3/pigeonhole` | `app/unit-3/pigeonhole/page.tsx` | `PigeonholeLab` |
| `/unit-3/generalized-pigeonhole` | `app/unit-3/generalized-pigeonhole/page.tsx` | `GeneralizedPigeonholeLab` |
| `/unit-3/inclusion-exclusion` | `app/unit-3/inclusion-exclusion/page.tsx` | `InclusionExclusionLab` |
| `/unit-3/derangements` | `app/unit-3/derangements/page.tsx` | `DerangementsLab` |
| `/unit-3/onto-functions` | `app/unit-3/onto-functions/page.tsx` | `OntoFunctionsLab` |
| `/unit-3/euler-phi` | `app/unit-3/euler-phi/page.tsx` | `EulerPhiLab` |
| `/unit-3/prime-counting` | `app/unit-3/prime-counting/page.tsx` | `PrimeCountingLab` |
| `/unit-3/ramsey` | `app/unit-3/ramsey/page.tsx` | `RamseyLab` |
| `/unit-3/mantel` | `app/unit-3/mantel/page.tsx` | `MantelLab` |
| `/unit-3/turan` | `app/unit-3/turan/page.tsx` | `TuranLab` |
| `/unit-3/erdos-szekeres` | `app/unit-3/erdos-szekeres/page.tsx` | `ErdosSzekeresLab` |
