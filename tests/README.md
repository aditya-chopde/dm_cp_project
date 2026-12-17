# `tests/` — Vitest Unit & Invariant Test Suite

Configured in `vitest.config.ts` (`environment: 'node'`, `@/*` path alias, matching `tests/**/*.test.ts`). Run with `pnpm test` (single run) or `pnpm test:watch`.

---

## Test Files & Verified Invariants

| File | Scope | Key Assertions |
|---|---|---|
| `tests/m0-sanity.test.ts` | Module registry | Verifies `UNIT_3_MODULES` has 11 modules with unique slugs/hrefs (`3.1` Pigeonhole through `3.11` Erdős–Szekeres). |
| `tests/pigeonhole.test.ts` | `pigeonhole.ts`, `generalizedPigeonhole.ts` | Verifies exact `BigInt` rational `exactNoCollisionRatio(3, 5) = 12/25` (`0.48`), `analyzePigeonhole(13, 12)` collision guarantee (`0/1`), `runPigeonholeTrial` for `n > m` vs `n <= m`, and `analyzeGeneralizedPigeonhole(25, 6)` (`ceil = 5`, `floor = 4`, `k = 4`, `[5, 4, 4, 4, 4, 4]`). |
| `tests/counting.test.ts` | `inclusionExclusion.ts`, `derangements.ts`, `ontoFunctions.ts` | Tests 2/3/4-set Inclusion–Exclusion against constructed disjoint universes (`10` trials each); verifies `D(0..10)` exact values, `derangementCountIE(n) === derangementCountRecurrence(n) === derangementApprox(n)` up to `n = 50`, and `n = 6` batched enumeration (`265`); verifies `S(4,3)*3! = 36`, `n < m → 0`, `n = m → n!`, `enumerateSurjectionsCount(4, 3) = 36/81`, and `analyzeMapping` diagnostics. |
| `tests/numberTheory.test.ts` | `eulerPhi.ts`, `primeCounting.ts` | Verifies `φ(1)=1`, `φ(12)=4`, `φ(13)=12`, `φ(36)=12`, `φ(97)=96`, divisor-sum identity `Σ_{d|n} φ(d) = n`, `inspectCoprimeEuclidean(5, 12)`, `π(100)=25`, `π(1000)=168`, sieve vs. trial division up to `10,000` (`1,229` primes), and sieve pass starts at `p²` (`4, 9, 25` for `n=30`). |
| `tests/graphsAndSequences.test.ts` | `ramsey.ts`, `mantel.ts`, `turan.ts`, `erdosSzekeres.ts` | Verifies `k5TriangleFreeColoring()` has `0` monochromatic triangles and `verifyK6Exhaustive()` checks `32,768` colorings with `0` triangle-free; verifies `buildExtremalBipartiteEdges(n)` and `buildTuranGraph(n, r)` against `bruteForceMaxKrFreeEdges(n, r)` for `3 <= r <= n <= 7`; verifies `[8, 3, 5, 7, 2, 6, 1, 4]` (`LIS=3, LDS=4`, distinct pairs) and random sequences (`n <= 12`) against `bruteForceLisLds`. |
| `tests/problems.test.ts` | `problemGenerator.ts` | Generates `Easy`, `Medium`, and `Hard` problems across all 11 modules; verifies non-empty prompts, 5 hints, solution steps, and `checkProblemAnswer` acceptance/rejection. |
| `tests/traces.test.ts` | All 11 `lib/steps/*.ts` | Enforces trace invariants across all 11 modules: non-empty trace, defined final `verdict`, and ensures `verdict: 'guaranteed'` **never** appears when theorem preconditions fail (e.g., `n <= m` pigeonhole, `K_5` Ramsey, extremal Mantel/Turán without extra edge, duplicate Erdős–Szekeres sequence). |
| `tests/validation.test.ts` | All `validate*` & `parseSequenceInput` | Rejects `NaN`, `Infinity`, `-1`, floats (`2.5`), over-limit inputs across all 11 modules, and checks specific Inclusion–Exclusion inconsistency errors (`cannot exceed`, `negative`). |
