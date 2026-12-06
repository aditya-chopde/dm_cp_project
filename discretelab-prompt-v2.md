# DiscreteLab — Build Prompt (v2, for an agentic IDE)

## 0. How you should work (read first)

You are building this project end to end inside the IDE. Follow this workflow strictly:

1. **Plan before coding.** Produce an implementation plan with milestones M0–M6 (section 12). Do not wait for approval; proceed once the plan is written.
2. **Build milestone by milestone.** After each milestone run `pnpm typecheck && pnpm lint && pnpm test && pnpm build`. Do not start the next milestone until all four pass.
3. **Verify in the browser.** After each UI milestone, open the running app, exercise the feature with real inputs, and capture screenshots at 1440px, 768px and 390px widths. Fix anything clipped, overlapping, or unreadable before moving on.
4. **No shortcuts.** No placeholder buttons, lorem ipsum, TODO stubs, mocked results, or hard-coded answers. Every number shown must come from the math engine.
5. **Math first, UI second.** The math engine is built and unit-tested before any visualization consumes it.
6. At the end, produce a short walkthrough: what was built, how each module was verified, and known limitations.

---

## 1. Project

**DiscreteLab — Interactive Visualizer for Advanced Combinatorial Techniques.**
A college-project demo covering Unit 3 of a Discrete Mathematics course. It is a learning laboratory, not a formula calculator: the student states or enters a problem, watches it being solved step by step, experiments, sees why approaches succeed or fail, reads the proof, and checks the result independently.

Core loop: **Learn → Experiment → Visualize → Solve → Prove → Verify.**

Audience: second-year engineering students and their examiners. The mathematics must be correct and the interface must look like it was designed by a person who cares about mathematics.

---

## 2. Tech stack (fixed)

- Next.js (App Router) + TypeScript (`strict: true`, no `any`), static export (`output: 'export'`); no backend.
- Tailwind CSS + shadcn/ui, Lucide icons, Framer Motion.
- SVG for diagrams and graphs; Canvas only where element count makes SVG slow (e.g. large sieve grids).
- D3 for scales, force layout, and geometry helpers only; React owns the DOM.
- KaTeX for all mathematical notation (`react-katex` or a small wrapper). Never render important math as plain text.
- Vitest for unit tests; Playwright (optional) for smoke tests.
- Heavy computation (exhaustive checks) runs in a Web Worker.
- Use `BigInt` for factorials, binomials, derangement and onto-function counts so large values stay exact. Never use floating point for counts.

### Folder structure

```
/app                     routes (see section 8)
/components
  /layout                Sidebar, TopBar, MobileNav, PageShell
  /ui                    shadcn primitives + small project primitives
  /math                  Katex, ProofStep, FormulaBlock, VerdictBadge
  /solver                StepSolver, StepList, PlaybackControls, HintLadder, TryItYourself
  /visualizations        one folder per module (PigeonholeScene, VennDiagram, …)
  /animations            shared motion variants + useReducedMotionSafe()
/lib
  /math                  pure TS algorithms, no React imports
  /steps                 step-trace builders, one per module
  /problems              problem generators + answer checkers
  /store                 session stats (in-memory Zustand store)
/workers                 exhaustive-check workers
/tests                   mirrors /lib/math
```

Rule: files in `/lib` must never import from `/components`. No component over ~250 lines.

---

## 3. Architecture: the Step Trace

Every solver is a **pure function that returns a trace**, and the UI only plays the trace back. This is what makes Previous / Next / Play / Auto-solve / Reset trivial and consistent across all 11 modules.

```ts
type Verdict = 'guaranteed' | 'observed' | 'verified-exhaustive';

interface Step<S> {
  id: string;
  title: string;            // "Compare n and m"
  explanation: string;      // plain-language, 1–3 sentences
  latex?: string;           // expression shown for this step
  highlight?: string[];     // variable names / element ids to emphasize
  state: S;                 // everything the visualization needs to render this step
  verdict?: Verdict;        // only on steps that assert something
}

type Trace<S> = Step<S>[];
```

`<StepSolver trace={...} Visualization={...} />` is the single reusable shell. It provides:
step counter, title, explanation, KaTeX expression, Previous, Play, Pause, Next, Reset, Auto-solve, speed slider (0.25×–4×), keyboard shortcuts (←/→, Space, R), and a live region (`aria-live="polite"`) announcing the current step. Previous steps stay visible but de-emphasized (reduced opacity, muted color); the current step is highlighted.

Changing any input rebuilds the trace and resets playback to step 1.

---

## 4. Verification honesty (non-negotiable)

Every claim in the UI carries one of three badges, and they must never be mixed up:

| Badge | Meaning | Example |
|---|---|---|
| **Guaranteed** | Follows from a theorem given the inputs | "Collision guaranteed because 13 > 12." |
| **Observed** | Seen in a simulation or random trial only | "Collision observed in this trial." |
| **Verified (exhaustive)** | Checked over every case by the engine | "All 32,768 colorings of K₆ checked." |

A simulation outcome must never be presented as proof. When trials are inconclusive (e.g. 8 objects, 10 boxes), the text must say "possible, not guaranteed." Each module ends with a **Verification** step that compares the theorem's prediction with an independent computation (brute force for small inputs, an alternative formula for large ones).

---

## 5. Input validation and limits

All inputs are validated before any computation: integers only where required, no `NaN`/`Infinity`, no negatives where invalid, no division by zero. Invalid input shows an inline message explaining the allowed range; it never silently clamps.

| Module | Hard limit for animated/enumerated mode | Beyond the limit |
|---|---|---|
| Pigeonhole / Generalized | objects ≤ 60, boxes ≤ 30 (rendered); formula mode up to 10⁹ | switch to formula-only view, no animation |
| Inclusion–Exclusion | 2, 3 or 4 sets | – |
| Derangements | enumerate for n ≤ 8 (40,320 permutations, streamed in batches) | count by formula D(n) with BigInt up to n = 170, show the derivation only |
| Onto functions | enumerate when mⁿ ≤ 50,000 | formula with BigInt |
| Euler φ | n ≤ 500 visualized; up to 10¹² by factorization | factorization-only view |
| Prime counting | n ≤ 400 animated sieve; up to 10⁶ computed | table of π(n) only |
| Ramsey | ≤ 8 vertices in the editor; exhaustive K₅/K₆ demo | – |
| Mantel / Turán | ≤ 12 vertices in the editor | – |
| Erdős–Szekeres | sequence length ≤ 40 | reject with message |

When a request exceeds an animation limit, show a visible notice ("Too large to animate; showing the counting method instead") and switch modes. The main thread must never freeze; anything over ~50 ms goes to a worker.

---

## 6. Modules: required behavior and exact mathematics

Each module page has the same sections in this order: **Problem → Learn → Experiment/Visualize → Step-by-step solver → Proof → Verification → Try another example.**

### 1. Pigeonhole Principle
- Inputs: objects n, boxes m, strategy (Random / Sequential / User-controlled: click an object, then a box).
- Animate each object moving into its box. On the first box that reaches 2 objects, highlight it, mark both objects, and show **COLLISION** with an explanation.
- Experiment mode: "Distribute again" records each trial (Attempt k → collision / no collision).
  - If n > m: every trial collides → badge **Guaranteed** (n > m), with a note that trials merely agree with the theorem.
  - If n ≤ m: show both outcomes across trials → "possible, not guaranteed." Also show the exact probability of no collision, `m!/((m−n)!·mⁿ)` computed in BigInt/rational form, versus the observed fraction.
- Proof (by contradiction): assume each box has ≤ 1 object → total ≤ m < n, contradiction.

### 2. Generalized Pigeonhole
- Inputs n, m. Result: some box contains at least ⌈n/m⌉ objects.
- Also support the problem form "if n > k·m then some box has at least k+1 objects."
- Animation: fill boxes evenly (round-robin) to show the *best case for avoiding concentration*; the fullest box still reaches ⌈n/m⌉. Show the max load and ⌊n/m⌋ vs ⌈n/m⌉ boxes (n mod m boxes get the extra object).
- Proof: if every box had ≤ ⌈n/m⌉ − 1 objects, total ≤ m(⌈n/m⌉ − 1) < n.
- Example to include: 25 objects, 6 boxes → ⌈25/6⌉ = 5.

### 3. Inclusion–Exclusion
- 2, 3 and 4 sets. Inputs are the cardinalities of singles and all intersections, **validated for consistency**: an intersection can never exceed any of its parent sets, and the 7 (or 15) disjoint region counts derived from the inputs must all be ≥ 0. If inconsistent, say exactly which constraint fails and don't draw.
- 2–3 sets: circle Venn diagram with smoothly resizing circles and region labels showing the exclusive count of each region. 4 sets: ellipse layout (circles cannot produce all 15 regions).
- Animate: add |A|, add |B|, show the overlap counted twice (flash), subtract it. Same idea for 3 and 4 sets, term by term, with alternating signs.
- "Why subtract the intersection?" interactive: click a region to see how many times it is counted in each partial sum.
- Verification: build an explicit universe of labeled elements from the region counts and count the union directly.

### 4. Derangements
- n = 2…8 enumerates permutations (streamed in batches, with a "pause" and a visible progress bar). Each shows fixed points highlighted; label **VALID DERANGEMENT** or **INVALID (fixed point at …)**. Filter toggle: all / derangements only.
- Derivation: `D(n) = Σ_{k=0}^{n} (−1)^k · n!/k!` via inclusion–exclusion, with each term shown and the running sum. Also show the recurrence `D(n) = (n−1)(D(n−1)+D(n−2))`, D(0)=1, D(1)=0, and the approximation n!/e (rounded).
- Verification: enumerated count must equal the formula for n ≤ 8; for larger n compare formula vs. recurrence.
- n > 8: formula only, with a visible explanation of why it isn't enumerated.

### 5. Onto Functions
- Domain size n (1–7), codomain size m (1–6). Users draw mappings by dragging from a domain element to a codomain element, or generate random ones. Detect and display: is a function (every domain element has exactly one image), injective, surjective, bijective. Explain the failing element when a property fails.
- Counting: surjections from n-set to m-set = `Σ_{k=0}^{m} (−1)^k C(m,k) (m−k)ⁿ` (equivalently m!·S(n,m)). Show each term, including the "avoid k specific codomain elements" interpretation.
- If n < m: 0 onto functions, with the reason.
- Verification: enumerate all mⁿ functions when mⁿ ≤ 50,000 and count surjections; compare.

### 6. Euler's Phi Function
- Display 1…n; highlight those with gcd(k, n) = 1. Click any k to see the Euclidean algorithm run on (k, n) — this is the "Why are these coprime?" feature.
- Show the prime factorization and `φ(n) = n · Π_{p|n} (1 − 1/p)`, evaluated step by step using integer arithmetic (avoid float rounding).
- Show φ(1) = 1 and φ(p) = p − 1 as special cases; φ(pᵏ) = pᵏ − pᵏ⁻¹.
- Verification: direct gcd count must equal the product formula.

### 7. Prime Counting
- Animated Sieve of Eratosthenes: grid 2…n; for each prime p ≤ √n, mark multiples starting at p² (explain why p², not 2p). Color: current prime, being-crossed, composite, prime. Show running π(k).
- Outputs: list of primes, composites, π(n). Verification: compare sieve count against trial division for n ≤ 10⁴.
- Include a small chart of π(n) versus n/ln n for context, labeled as an approximation (the Prime Number Theorem is *not* part of the unit; keep it as a side note).

### 8. Ramsey Theorem
- Graph editor on a small complete graph Kₙ (n ≤ 8): click an edge to cycle uncolored → red → blue; buttons for random coloring and clear.
- Detect monochromatic triangles live; highlight their three edges and display "Monochromatic triangle found."
- Core demonstration of R(3,3) = 6:
  - K₅ has a 2-coloring with no monochromatic triangle (pentagon in red, pentagram in blue) — offer it as a one-click example.
  - K₆: **every** 2-coloring contains one. Exhaustively check all 2¹⁵ = 32,768 colorings in a worker and report **Verified (exhaustive)**.
- Proof sketch (pick a vertex; it has ≥ 3 edges of one color; examine the neighbors).
- Be explicit that this is R(3,3) only; do not imply other Ramsey numbers can be computed here.

### 9. Mantel's Theorem
- Graph editor (n ≤ 12): add vertices, add/remove edges. Live: vertices, edges, triangle count, whether triangle-free. Highlight triangles.
- Show the bound `max edges = ⌊n²/4⌋` as a progress bar/meter against the user's edge count. Offer "Build the extremal graph" → complete bipartite K_{⌊n/2⌋,⌈n/2⌉}, animated.
- If the user's graph has more than ⌊n²/4⌋ edges, state that a triangle **must** exist (**Guaranteed**) and point to one.
- Proof (e.g. via degree-sum on an edge uv: d(u)+d(v) ≤ n).

### 10. Turán's Theorem
- Inputs n and forbidden clique size r (r ≥ 3, r ≤ n). Build the Turán graph T(n, r−1): partition vertices into r−1 parts as equal as possible (sizes ⌊n/(r−1)⌋ or ⌈n/(r−1)⌉) and join all vertices in different parts.
- Show the exact edge count of the Turán graph by summing over parts (not an approximate float formula), and compare with `(1 − 1/(r−1)) · n²/2` as the upper bound/approximation.
- User-built graph: detect cliques of size r (n ≤ 12), show edge count vs. the Turán bound, and say whether the graph is K_r-free.
- Verify: Turán graph has no K_r (clique search) and the stated edge count equals actual edges. Mantel is the r = 3 case; link them.

### 11. Erdős–Szekeres
- Input: a sequence (comma-separated; length ≤ 40; support duplicates by stating the convention: strictly increasing / strictly decreasing).
- Visualize as vertical bars. Animate an O(n²) DP: for each position i show `inc[i]` and `dec[i]` (length of the longest increasing/decreasing subsequence ending at i), the current candidate, and the best so far. Reconstruct and highlight the final subsequences.
- Theorem statement used: any sequence of **distinct** reals of length at least (r−1)(s−1)+1 contains an increasing subsequence of length r or a decreasing one of length s. With r = s: length > (r−1)² gives one of length r. Let the user pick r and s and show whether the guarantee applies to their sequence.
- Proof: label each element with the pair (inc[i], dec[i]); show the pairs are all distinct and the pigeonhole argument that follows. Display this table in the proof tab.
- Verification: compare DP results with a brute-force check for n ≤ 16.
- Note when duplicates are present that the theorem as stated needs distinct values.

---

## 7. Cross-cutting features

**Learn mode** (per concept, progressive disclosure, one section at a time with "Next"): Definition → Intuition → Worked example → Interactive experiment → Derivation → Proof → Practice problem.

**Proof view** (per theorem): Given → Assumption → Reasoning → Theorem used → Conclusion. Each step reveals with a short transition; variables used in the step are highlighted in the expression.

**Hint ladder**: up to 5 progressive hints per problem; each hint is revealed only on request, and using hints is recorded locally.

**Try it yourself**: after a worked example, generate a *similar* problem (new parameters). Accept an answer; correct → explain why; incorrect → give hint 1, 2, 3 on successive wrong attempts, then offer the solution.

**Random problem generator**: pick topic × difficulty (Easy / Medium / Hard). Problems must be mathematically valid by construction and validated by the engine before display (e.g. Pigeonhole: "25 students, 6 groups — prove some group has at least 5"). Buttons: Try Myself, Show Hint, Step-by-Step Solution. Difficulty must change something real (size of numbers, number of constraints, need for a two-step argument) — not just a label.

**Experiment history** (per session, in memory): each run records parameters and outcome; show counts for experiments, collisions, no-collisions, and average occupancy. Provide a Clear button.

**Dashboard stats** (session only): problems solved, concepts explored, experiments run, current streak. Do not use a backend; do not persist beyond the session unless the user opts in via a visible toggle.

---

## 8. Routes and navigation

```
/                          Dashboard (hero + module cards + session stats)
/unit-3/pigeonhole
/unit-3/generalized-pigeonhole
/unit-3/inclusion-exclusion
/unit-3/derangements
/unit-3/onto-functions
/unit-3/euler-phi
/unit-3/prime-counting
/unit-3/ramsey
/unit-3/mantel
/unit-3/turan
/unit-3/erdos-szekeres
/practice                  problem generator
/learn                     learn-mode index → per-concept sequence
/about
```

Sidebar groups: Dashboard · Unit 3 (11 modules) · Practice · Learn · About. Desktop: persistent sidebar + wide visualization area. Tablet: collapsible sidebar. Mobile: bottom nav with a "Modules" sheet. Visualizations must keep a minimum usable size on mobile (scrollable/zoomable canvas instead of shrinking labels below ~12px).

**Home page**: hero "DiscreteLab — Interactive Visualizer for Advanced Combinatorial Techniques" with description "Explore advanced combinatorics through interactive simulations, mathematical proofs, visual experiments and step-by-step problem solving." Buttons: **Start Exploring** (→ first module) and **Try Random Problem** (→ /practice with a generated problem). Below: 11 module cards (icon, name, one-line description, difficulty, concepts covered, Explore).

**About page**: project title, purpose, the unit's scope list, how verification badges work, and a short "limits and honesty" section.

---

## 9. Visual design — academic, not template-looking

The goal is a lab notebook / modern textbook feel, not a SaaS dashboard.

- Dark-first, with a working light theme. Background deep ink-navy (`#0d1117`–`#10141c`), surfaces one step lighter, 1px hairline borders, small radii (6–10px). No heavy glassmorphism, no glow, no neon, no large gradient blobs, no gradient text, no emoji in the UI.
- Accent: one indigo/violet for primary actions, one cyan for mathematical highlights; green/amber/red used only for verdicts and states.
- Typography: a serif for explanatory prose and headings (e.g. Newsreader or Source Serif 4), a clean sans for controls (e.g. Inter), a mono for numbers in tables and traces (e.g. JetBrains Mono). Sentence case everywhere. Body 16–17px, generous line height, max line length ~70ch.
- Textbook conventions: numbered definitions, theorems and figures ("Theorem 3.2", "Figure 3.1 — caption"), proofs ending with ∎, subtle margin notes for intuition.
- Lots of whitespace; one primary visualization per screen; progressive disclosure for everything else.
- Copy is specific and written like a tutor, not marketing ("13 students, 12 months: someone shares a month"), with no filler phrases and no exclamation marks.

**Motion**: animations must explain a mathematical change (an object moves into a box; a Venn circle resizes; an arrow is drawn; a number is struck out). 150–400 ms for UI transitions, longer only for the explanatory animation itself. Honor `prefers-reduced-motion` by replacing movement with instant state changes plus a highlight. Provide a global "Reduce motion" toggle.

**Accessibility**: WCAG AA contrast, visible focus rings, full keyboard operation of every control and every visualization (arrow keys to move between elements, Enter/Space to select), ARIA labels on SVG elements that carry meaning, text alternatives describing the current state ("Box 7 contains 2 objects"), no information conveyed by color alone (add shape/pattern/label).

---

## 10. Testing requirements

Unit-test the math engine with known values:

- Derangements D(0..10) = 1, 0, 1, 2, 9, 44, 265, 1854, 14833, 133496, 1334961; and D(n) formula = recurrence for n up to 50.
- Surjections: S(4,3)·3! = 36; n < m → 0; n = m → n!.
- φ: φ(1)=1, φ(12)=4, φ(13)=12, φ(36)=12, φ(97)=96; sum over divisors of n equals n.
- π(100) = 25, π(1000) = 168; sieve equals trial division up to 10⁴.
- Inclusion–exclusion: random consistent region sets → formula equals direct union count.
- Ramsey: pentagon coloring of K₅ has no monochromatic triangle; all 32,768 colorings of K₆ have one.
- Mantel/Turán: T(n, r) edge counts for small n match brute-force maximal K_r-free graphs (n ≤ 7); Turán graph has no K_r.
- Erdős–Szekeres: DP equals brute force for random sequences n ≤ 12; the sequence 8,3,5,7,2,6,1,4 gives longest increasing 3 (3,5,7 or 3,5,6) and longest decreasing 4 (8,7,6,4 or 8,5,2,1 …) — compute rather than hard-code.
- Input validation: every module rejects NaN, Infinity, negatives, non-integers, and over-limit values with a message.

Every module's trace builder is tested for: first step exists, last step has a verdict, every `verdict: 'guaranteed'` step is backed by a satisfied precondition in code (not by a simulation).

---

## 11. Definition of done

- [ ] All 11 modules complete and reachable from the sidebar, dashboard, and keyboard navigation.
- [ ] Every module has Problem, Learn, Experiment/Visualize, StepSolver, Proof, Verification, and "Try another example".
- [ ] Every displayed count and result is computed by `/lib/math`; none hard-coded.
- [ ] Guaranteed / Observed / Verified badges used correctly everywhere.
- [ ] Limits in section 5 enforced with visible notices; no browser freezes.
- [ ] Hint ladder, Try-it-yourself, random generator, experiment history and session stats all work.
- [ ] Responsive at 390 / 768 / 1440 px; keyboard-only run-through of every module succeeds.
- [ ] `typecheck`, `lint`, `test`, `build` all pass; no console errors in the browser.
- [ ] Reduced-motion mode verified.

---

## 12. Milestones

- **M0** — Project setup, design tokens, layout shell, sidebar/mobile nav, KaTeX wrapper, `StepSolver` with a dummy trace in Storybook-style demo page.
- **M1** — `/lib/math` engine for all modules + full unit tests.
- **M2** — Pigeonhole, Generalized Pigeonhole, experiment history, hint ladder, Try-it-yourself.
- **M3** — Inclusion–Exclusion, Derangements, Onto Functions.
- **M4** — Euler φ, Prime Counting, Erdős–Szekeres.
- **M5** — Ramsey, Mantel, Turán (graph editor shared between the three).
- **M6** — Learn mode, Practice generator, dashboard, About page, accessibility pass, performance pass, final screenshots and walkthrough.

Do not sacrifice mathematical correctness for visual effect. If anything in this spec is ambiguous, choose the mathematically conservative interpretation and note the choice in the walkthrough.
