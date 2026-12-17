# `lib/` — Pure Math Engine, Step Traces, Problem Generator & Stores

All domain logic, combinatorial computation, trace generation, and state management reside here.

> **Architectural Rule:** Files in `lib/math/`, `lib/steps/`, and `lib/problems/` must **never** import from `components/` or depend on React.

---

## 1. Core Types & Registries

- **`lib/types/trace.ts`**:
  - `Verdict = 'guaranteed' | 'observed' | 'verified-exhaustive'`
  - `Step<S>` (`id`, `title`, `explanation`, `latex?`, `highlight?`, `state: S`, `verdict?`)
  - `Trace<S> = Step<S>[]`
  - `ValidationResult<T>` (`{ ok: boolean; value?: T; error?: string }`)
- **`lib/modules.ts`**:
  - `ModuleSlug` union of all 11 slugs (`'pigeonhole'` … `'erdos-szekeres'`).
  - `UNIT_3_MODULES`: readonly metadata array (`slug`, `number` `3.1`–`3.11`, `name`, `shortName`, `href`, `description`, `difficulty`, `concepts`, `theoremLabel`).
  - `getModuleBySlug(slug)`: lookup helper throwing on unknown slug.
- **`lib/learnContent.ts`**:
  - `LEARN_GUIDES: Record<ModuleSlug, LearnConceptGuide>` containing `definition`, `definitionLatex`, `intuition`, `workedExample`, `workedExampleLatex`, `experimentPrompt`, `derivation`, `derivationLatex`, and `proofSummary` for `/learn`.
- **`lib/utils.ts`**:
  - `cn(...inputs)`: combines `clsx` and `tailwind-merge`.

---

## 2. Pure Math Engine (`lib/math/`)

| File | Exported Limits & Key Functions | Exact Mathematical Behavior |
|---|---|---|
| `core.ts` | `validateInt`, `factorial`, `nCr`, `bigIntPow`, `gcdBigInt`, `gcd`, `gcdWithSteps`, `primeFactorize`, `formatBigInt` | `BigInt` exact combinatorics; integer trial-division prime factorization up to `10^12`; comma-formatted or truncated `head…tail (N digits)` `BigInt` display. |
| `pigeonhole.ts` | `PIGEONHOLE_LIMITS` (`60` obj, `30` boxes, `10^9` formula), `validatePigeonhole`, `exactNoCollisionRatio`, `analyzePigeonhole`, `runPigeonholeTrial` | Computes exact reduced rational `m!/((m-n)!·m^n)` via `BigInt` for `n <= 1000` (log-space fallback for huge `n <= m`), plus `random`/`sequential`/`custom` placement simulation. |
| `generalizedPigeonhole.ts` | `validateGeneralizedPigeonhole`, `analyzeGeneralizedPigeonhole` | Computes `ceil(n/m)`, `floor(n/m)`, `extraBoxesCount` (`n mod m` or `m`), `kValue` (`ceil(n/m) - 1`), and round-robin box counts. |
| `inclusionExclusion.ts` | `popcount`, `getAllNonEmptyMasks`, `maskToIntersectionLabel`, `maskToExclusiveLabel`, `computeDisjointRegions`, `validateInclusionExclusion`, `solveInclusionExclusion` | Bitmask-indexed (`1..(1<<setCount)-1`) 2/3/4-set solver. Enforces subset monotonicity and Möbius inversion non-negativity (`R[mask] >= 0`). Computes `directUniverseCount` and `regionMaskCoverageInTerms`. |
| `derangements.ts` | `DERANGEMENT_LIMITS` (`maxEnumerateN: 8`, `maxFormulaN: 170`), `validateDerangements`, `derangementCountIE`, `derangementCountRecurrence`, `derangementApprox`, `analyzeDerangements`, `evaluatePermutationFixedPoints`, `generatePermutationsBatched` | Exact `BigInt` IE sum, recurrence `D(n) = (n-1)(D(n-1)+D(n-2))`, independent 360-digit scaled `1/e` calculation of `round(n!/e)`, and lexicographical batched permutation generator. |
| `ontoFunctions.ts` | `ONTO_LIMITS` (`n<=7, m<=6` interactive; `n,m<=50` formula; `m^n<=50,000` enum), `validateOntoInputs`, `stirlingSecondKind`, `countOntoFunctions`, `analyzeOntoFunctions`, `analyzeMapping`, `enumerateSurjectionsCount` | Computes `Σ (-1)^k C(m,k) (m-k)^n` and cross-checks against `m! * S(n,m)` via `BigInt`; diagnoses function / injective / surjective / bijective properties on arbitrary relations. |
| `eulerPhi.ts` | `EULER_PHI_LIMITS` (`maxVisualN: 500`, `maxFactorN: 10^12`), `validateEulerPhi`, `computeEulerPhiValue`, `analyzeEulerPhi`, `inspectCoprimeEuclidean` | Integer-only product `result = floor(result / p) * (p - 1)` (no float rounding); Euclidean steps for `(n, k)`; divisor-sum check `Σ_{d|n} φ(d) = n` for `n <= 10,000`. |
| `primeCounting.ts` | `PRIME_COUNTING_LIMITS` (`maxAnimatedSieveN: 400`, `maxTrialDivisionVerifyN: 10,000`, `maxComputedN: 1,000,000`), `validatePrimeCounting`, `sievePrimes`, `isPrimeTrial`, `trialDivisionCount`, `analyzePrimeCounting` | Sieve of Eratosthenes starting at `p²`, recording per-prime passes, trial-division verification count, and `π(x)` vs. `x / ln(x)` series points. |
| `ramsey.ts` | `RAMSEY_LIMITS` (`3..8`), `validateRamseyVertices`, `getEdgesK`, `edgeCountK`, `findMonochromaticTriangles`, `k5TriangleFreeColoring`, `verifyK6Exhaustive` | Detects monochromatic triangles in `K_n`, generates the standard `K_5` red-pentagon/blue-pentagram coloring, and exhaustively checks all `32,768` 2-colorings of `K_6` via triangle bitmasks. |
| `mantel.ts` | `GRAPH_EDITOR_LIMITS` (`2..12`), `validateMantelVertices`, `mantelMaxEdges`, `normalizeUndirectedEdges`, `buildExtremalBipartiteEdges`, `findTriangles`, `analyzeMantelGraph` | Computes `floor(n²/4)`, builds `K_{floor(n/2), ceil(n/2)}`, detects triangles, and finds any degree-sum witness edge `d(u) + d(v) > n`. |
| `turan.ts` | `validateTuranParams`, `buildTuranGraph`, `findCliquesOfSize`, `analyzeTuranGraph`, `bruteForceMaxKrFreeEdges` | Builds balanced `T(n, r-1)` partitions, sums `|V_i|·|V_j|` exactly without floats, compares against `(1 - 1/(r-1))·n²/2`, runs backtracking `K_r` search, and includes `n <= 7` brute-force verifier. |
| `erdosSzekeres.ts` | `ERDOS_SZEKERES_LIMITS` (`maxSequenceLength: 40`, `maxBruteForceVerifyLength: 16`), `parseSequenceInput`, `validateErdosSzekeresThreshold`, `computeErdosSzekeresDP`, `checkErdosSzekeresGuarantee`, `bruteForceLisLds` | `O(n²)` strictly increasing/decreasing DP with path reconstruction, `(inc[i], dec[i])` pair uniqueness tracking, duplicate detection, `(r-1)(s-1)+1` guarantee check, and `2^n` brute-force check (`n <= 16`). |

---

## 3. Step-Trace Builders (`lib/steps/`)

Each file exports a typed step state interface and a pure `build*Trace(...) => Trace<S>` function consumed by `<StepSolver>`:

- `pigeonholeSteps.ts` (`buildPigeonholeTrace`) — switches cleanly to a 2-step formula trace when `n > 60` or `m > 30`.
- `generalizedPigeonholeSteps.ts` (`buildGeneralizedPigeonholeTrace`) — animates full round-robin passes plus remainder steps, or 2-step ceiling trace beyond visual limits.
- `inclusionExclusionSteps.ts` (`buildInclusionExclusionTrace`) — steps through alternating terms and tracks `regionMultiplicities` converging to `1`.
- `derangementsSteps.ts` (`buildDerangementsTrace`) — steps through alternating `(-1)^k n!/k!` terms (summarizing middle terms when `n > 14`).
- `ontoFunctionsSteps.ts` (`buildOntoFunctionsTrace`) — handles `n < m` short-circuit (`0` onto functions) or steps through `k = 0..m` avoid-`k` terms.
- `eulerPhiSteps.ts` (`buildEulerPhiTrace`) — handles `n = 1` base case or steps through prime factorization and each `(1 - 1/p)` reduction.
- `primeCountingSteps.ts` (`buildPrimeCountingTrace`) — steps through each prime pass `p <= floor(sqrt(n))` starting at `p²`, or summary mode for `n > 400`.
- `ramseySteps.ts` (`buildRamseyTrace`) — inspects `K_n`, highlights vertex 1 pigeonhole degree `ceil((n-1)/2)`, and attaches `'guaranteed'` only if `n >= 6` and all edges are colored.
- `mantelSteps.ts` (`buildMantelTrace`) — computes `floor(n²/4)`, compares `|E|`, highlights degree-sum witness if present, and marks `'guaranteed'` when `|E| > floor(n²/4)` else `'verified-exhaustive'`.
- `turanSteps.ts` (`buildTuranTrace`) — builds `T(n, r-1)` partition sizes, computes exact edge bound, and reports `'guaranteed'` if `|E| > |E(T)|` else `'verified-exhaustive'`.
- `erdosSzekeresSteps.ts` (`buildErdosSzekeresTrace`) — steps `i = 0..n-1` updating `inc[i]` and `dec[i]`, then attaches `'guaranteed'` only when `!hasDuplicates && n >= (r-1)(s-1)+1`.

---

## 4. Parametric Problem Generator (`lib/problems/problemGenerator.ts`)

- `generateProblemForModule(slug, difficulty, rng?)`: Returns a `GeneratedProblem` (`id`, `moduleSlug`, `difficulty`, `prompt`, `latexPrompt?`, `expectedAnswer`, `hints` [exactly 5 strings], `solutionSteps`, `solutionExplanation`).
- Every generated problem is computed and validated by `lib/math/*` before returning.
- `checkProblemAnswer(problem, userRaw)`: Case-insensitive, comma-stripping comparison against `problem.expectedAnswer`.

---

## 5. Zustand Stores (`lib/store/`)

- **`uiStore.ts` (`useUiStore`)**: In-memory UI preferences (`theme: 'dark' | 'light'`, `reduceMotion: boolean`, `sidebarCollapsed: boolean`).
- **`sessionStore.ts` (`useSessionStore`)**: Session telemetry (`problemsSolved`, `conceptsExplored`, `experimentsRun`, `currentStreak`, `hintsUsed`, `experimentHistory` up to 100 entries) with opt-in `localStorage` persistence (`discretelab-session-v1`, saving up to 50 history entries) controlled by `setPersistOptIn` and `hydrateIfOptedIn`.
