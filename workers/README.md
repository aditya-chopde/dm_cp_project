# `workers/` — Web Workers for Exhaustive Combinatorial Checks

Exhaustive enumerations that could block the UI thread for more than ~50 ms are offloaded to dedicated Web Workers bundled via Next.js/Webpack `new Worker(new URL('...', import.meta.url))`.

---

## Worker Inventory

### 1. `workers/derangements.worker.ts`
- **Used by:** `DerangementEnumeratorPanel` (`components/visualizations/DerangementsScene/DerangementsScene.tsx`) for `2 <= n <= 8` (up to `8! = 40,320` permutations).
- **Math engine:** Calls `generatePermutationsBatched(n, batchSize)` from `lib/math/derangements.ts`.
- **Request (`DerangementWorkerRequest`):**
  ```ts
  { type: 'start'; n: number; batchSize?: number } // default 200 (UI passes 60 or 320)
  ```
- **Responses (`DerangementWorkerResponse`):**
  - `{ type: 'batch'; records: DerangementPermutationRecord[]; processed: number; derangementsSoFar: number }`
  - `{ type: 'done'; totalProcessed: number; totalDerangements: number }`
  - `{ type: 'error'; message: string }`
- **UI integration:** The panel queues incoming batches in `pendingBatchesRef` and drains one batch every `30ms` while running, allowing instant Pause/Resume and clean worker termination on unmount or `n` change.

### 2. `workers/onto.worker.ts`
- **Used by:** `OntoFunctionsLab` (`components/visualizations/OntoFunctionsScene/OntoFunctionsLab.tsx`) when `m^n <= 50,000`.
- **Math engine:** Calls `enumerateSurjectionsCount(n, m)` from `lib/math/ontoFunctions.ts`.
- **Request (`OntoWorkerRequest`):**
  ```ts
  { n: number; m: number }
  ```
- **Responses (`OntoWorkerResponse`):**
  - `{ type: 'done'; totalChecked: number; surjectiveCount: number }`
  - `{ type: 'error'; message: string }`
- **UI integration:** Terminates immediately after receiving `done` or error, displaying a **Verified (exhaustive)** badge when the brute-force surjection count matches the Inclusion–Exclusion / Stirling formula.

### 3. `workers/ramsey.worker.ts`
- **Used by:** `RamseyLab` (`components/visualizations/RamseyScene/RamseyLab.tsx`) to prove `R(3, 3) <= 6` exhaustively.
- **Math engine:** Calls `verifyK6Exhaustive(onProgress)` from `lib/math/ramsey.ts`, which checks all `2^15 = 32,768` 2-colorings of `K_6` against 20 precomputed triangle bitmasks.
- **Request (`RamseyWorkerRequest`):**
  ```ts
  { type: 'verify-k6' }
  ```
- **Responses (`RamseyWorkerResponse`):**
  - `{ type: 'progress'; checked: number; total: number }` (emitted every `4,096` colorings and at completion)
  - `{ type: 'done'; totalColorings: number; triangleFreeCount: number; redOnlyTriangleColorings: number; blueOnlyTriangleColorings: number; bothColorsTriangleColorings: number }`
- **UI integration:** Displays live progress (`checked / 32,768`), reports `0` triangle-free colorings alongside the exact red-only, blue-only, and both-color breakdown, and attaches **Verified (exhaustive)**.
