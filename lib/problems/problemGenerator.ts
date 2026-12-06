import type { ModuleSlug } from '@/lib/modules';
import { analyzePigeonhole } from '@/lib/math/pigeonhole';
import { analyzeGeneralizedPigeonhole } from '@/lib/math/generalizedPigeonhole';
import { solveInclusionExclusion } from '@/lib/math/inclusionExclusion';
import { derangementCountIE } from '@/lib/math/derangements';
import { countOntoFunctions } from '@/lib/math/ontoFunctions';
import { computeEulerPhiValue } from '@/lib/math/eulerPhi';
import { sievePrimes } from '@/lib/math/primeCounting';
import { mantelMaxEdges } from '@/lib/math/mantel';
import { buildTuranGraph } from '@/lib/math/turan';
import { computeErdosSzekeresDP } from '@/lib/math/erdosSzekeres';

export type ProblemDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface GeneratedProblem {
  id: string;
  moduleSlug: ModuleSlug;
  difficulty: ProblemDifficulty;
  prompt: string;
  latexPrompt?: string;
  expectedAnswer: string;
  answerUnit?: string;
  hints: [string, string, string, string, string];
  solutionSteps: string[];
  solutionExplanation: string;
}

function randInt(min: number, max: number, rng: () => number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function generateProblemForModule(
  slug: ModuleSlug,
  difficulty: ProblemDifficulty,
  rng: () => number = Math.random
): GeneratedProblem {
  const id = `${slug}-${difficulty}-${Math.floor(rng() * 1_000_000)}`;

  switch (slug) {
    case 'pigeonhole': {
      const boxes =
        difficulty === 'Easy'
          ? randInt(4, 9, rng)
          : difficulty === 'Medium'
            ? randInt(10, 20, rng)
            : randInt(25, 60, rng);
      const minObjects = boxes + 1;
      analyzePigeonhole(minObjects, boxes);
      const context =
        difficulty === 'Easy'
          ? `${boxes} days of the week/bins`
          : difficulty === 'Medium'
            ? `${boxes} distinct hash buckets`
            : `${boxes} remainder classes modulo ${boxes}`;
      return {
        id,
        moduleSlug: slug,
        difficulty,
        prompt:
          difficulty === 'Hard'
            ? `You are choosing integers at random and grouping them by remainder modulo ${boxes}. What is the minimum number of integers you must choose to guarantee that at least two share the same remainder?`
            : `What is the minimum number of items you must place into ${context} to guarantee that at least one holds at least 2 items?`,
        latexPrompt: `m = ${boxes},\\quad \\text{target load } = 2`,
        expectedAnswer: String(minObjects),
        hints: [
          'Identify the boxes (categories) and the objects being assigned.',
          `There are m = ${boxes} boxes in this problem.`,
          'With m objects, you could place at most 1 object in each box without a collision.',
          'Adding one more object forces a repeat.',
          `Minimum n = m + 1 = ${boxes} + 1 = ${minObjects}.`,
        ],
        solutionSteps: [
          `There are m = ${boxes} distinct boxes.`,
          `At most ${boxes} objects can be placed with 1 per box.`,
          `Therefore n = ${boxes} + 1 = ${minObjects} guarantees a collision.`,
        ],
        solutionExplanation: `By the Pigeonhole Principle, n = m + 1 = ${minObjects} is the smallest count exceeding m = ${boxes}.`,
      };
    }

    case 'generalized-pigeonhole': {
      const boxes =
        difficulty === 'Easy'
          ? randInt(3, 6, rng)
          : difficulty === 'Medium'
            ? randInt(6, 12, rng)
            : randInt(8, 15, rng);
      const k =
        difficulty === 'Easy'
          ? randInt(2, 4, rng)
          : difficulty === 'Medium'
            ? randInt(4, 7, rng)
            : randInt(5, 10, rng);

      if (difficulty === 'Hard') {
        // Two-step inverse problem: find minimum n to guarantee at least k+1 in some box
        const minN = k * boxes + 1;
        const verified = analyzeGeneralizedPigeonhole(minN, boxes);
        return {
          id,
          moduleSlug: slug,
          difficulty,
          prompt: `A professor distributes graded papers into ${boxes} folders. What is the minimum number of papers needed to guarantee that at least one folder contains at least ${verified.ceilValue} papers?`,
          latexPrompt: `m = ${boxes},\\quad \\left\\lceil \\frac{n}{${boxes}} \\right\\rceil \\ge ${verified.ceilValue}`,
          expectedAnswer: String(minN),
          hints: [
            'To avoid having k + 1 in any folder, put at most k in every folder.',
            `Here k + 1 = ${verified.ceilValue}, so k = ${k}.`,
            `With m = ${boxes} folders, at most ${k} * ${boxes} = ${k * boxes} papers can avoid hitting ${verified.ceilValue}.`,
            'One additional paper breaks the bound.',
            `Minimum n = ${k} * ${boxes} + 1 = ${minN}.`,
          ],
          solutionSteps: [
            `Worst-case avoidance places ${k} papers in each of the ${boxes} folders (${k * boxes} total).`,
            `Adding 1 paper forces some folder to reach ${k + 1}.`,
            `Check: ceil(${minN}/${boxes}) = ${verified.ceilValue}.`,
          ],
          solutionExplanation: `Using n = k·m + 1 with k = ${k} and m = ${boxes} yields ${minN}.`,
        };
      }

      const extra = randInt(1, boxes - 1, rng);
      const objects = k * boxes + extra;
      const g = analyzeGeneralizedPigeonhole(objects, boxes);
      return {
        id,
        moduleSlug: slug,
        difficulty,
        prompt: `${objects} students are assigned to ${boxes} lab sections. What is the largest number of students guaranteed to be in at least one section?`,
        latexPrompt: `n = ${objects},\\quad m = ${boxes}`,
        expectedAnswer: String(g.ceilValue),
        hints: [
          'Use the Generalized Pigeonhole formula ceil(n / m).',
          `Compute n / m = ${objects} / ${boxes}.`,
          `Integer quotient floor(${objects}/${boxes}) = ${g.floorValue} with remainder ${objects % boxes}.`,
          'Since the remainder is non-zero, round up to the next integer.',
          `ceil(${objects} / ${boxes}) = ${g.ceilValue}.`,
        ],
        solutionSteps: [
          `Divide ${objects} by ${boxes}: ${objects} = ${g.floorValue}·${boxes} + ${objects % boxes}.`,
          `By Generalized Pigeonhole, at least one box has ceil(${objects}/${boxes}) = ${g.ceilValue} objects.`,
        ],
        solutionExplanation: `If every section had at most ${g.ceilValue - 1}, the total would be at most ${boxes * (g.ceilValue - 1)} < ${objects}.`,
      };
    }

    case 'inclusion-exclusion': {
      const aOnly = randInt(4, 15, rng);
      const bOnly = randInt(4, 15, rng);
      const ab = randInt(2, 9, rng);
      if (difficulty === 'Easy') {
        const solved = solveInclusionExclusion(2, {
          1: aOnly + ab,
          2: bOnly + ab,
          3: ab,
        });
        return {
          id,
          moduleSlug: slug,
          difficulty,
          prompt: `In a survey, |A| = ${aOnly + ab}, |B| = ${bOnly + ab}, and |A ∩ B| = ${ab}. Compute |A ∪ B|.`,
          latexPrompt: `|A|=${aOnly + ab},\\; |B|=${bOnly + ab},\\; |A\\cap B|=${ab}`,
          expectedAnswer: String(solved.unionSize),
          hints: [
            'Adding |A| + |B| counts elements in A ∩ B twice.',
            'Subtract |A ∩ B| once to restore single counting.',
            `Formula: |A ∪ B| = |A| + |B| - |A ∩ B|.`,
            `Substitute: ${aOnly + ab} + ${bOnly + ab} - ${ab}.`,
            `Result = ${solved.unionSize}.`,
          ],
          solutionSteps: [
            `|A ∪ B| = ${aOnly + ab} + ${bOnly + ab} - ${ab} = ${solved.unionSize}.`,
          ],
          solutionExplanation: `Subtracting the overlap ${ab} corrects the double-counting.`,
        };
      }

      const cOnly = randInt(3, 10, rng);
      const abOnly = randInt(1, 5, rng);
      const acOnly = randInt(1, 5, rng);
      const bcOnly = randInt(1, 5, rng);
      const abc = randInt(1, 4, rng);
      const inter: Record<number, number> = {
        1: aOnly + abOnly + acOnly + abc,
        2: bOnly + abOnly + bcOnly + abc,
        4: cOnly + acOnly + bcOnly + abc,
        3: abOnly + abc,
        5: acOnly + abc,
        6: bcOnly + abc,
        7: abc,
      };
      const solved = solveInclusionExclusion(3, inter);
      return {
        id,
        moduleSlug: slug,
        difficulty,
        prompt: `Given |A|=${inter[1]}, |B|=${inter[2]}, |C|=${inter[4]}, |A∩B|=${inter[3]}, |A∩C|=${inter[5]}, |B∩C|=${inter[6]}, and |A∩B∩C|=${inter[7]}, find |A ∪ B ∪ C|.`,
        latexPrompt: `|A\\cup B\\cup C| = ?`,
        expectedAnswer: String(solved.unionSize),
        hints: [
          'Start by adding the three single-set sizes: |A| + |B| + |C|.',
          'Subtract all three pairwise intersections: |A∩B| + |A∩C| + |B∩C|.',
          'Notice elements in A∩B∩C were added 3 times and subtracted 3 times (net 0).',
          'Add back |A∩B∩C| once.',
          `${inter[1]} + ${inter[2]} + ${inter[4]} - ${inter[3]} - ${inter[5]} - ${inter[6]} + ${inter[7]} = ${solved.unionSize}.`,
        ],
        solutionSteps: [
          `Singles: ${inter[1]! + inter[2]! + inter[4]!}`,
          `Minus pairs: -(${inter[3]! + inter[5]! + inter[6]!})`,
          `Plus triple: +${inter[7]} = ${solved.unionSize}.`,
        ],
        solutionExplanation: `Verified against the disjoint region sum (${solved.directUniverseCount}).`,
      };
    }

    case 'derangements': {
      const n =
        difficulty === 'Easy'
          ? randInt(3, 4, rng)
          : difficulty === 'Medium'
            ? randInt(5, 6, rng)
            : randInt(7, 8, rng);
      const ans = derangementCountIE(n);
      return {
        id,
        moduleSlug: slug,
        difficulty,
        prompt: `How many derangements D(${n}) exist for ${n} labeled letters placed into ${n} labeled envelopes so that no letter enters its matching envelope?`,
        latexPrompt: `D(${n}) = ?`,
        expectedAnswer: ans.toString(),
        hints: [
          'A derangement is a permutation with 0 fixed points.',
          `Use D(n) = n! · Σ_{k=0}^{n} (-1)^k / k! or the recurrence D(k) = (k - 1)(D(k - 1) + D(k - 2)).`,
          'Base values: D(0) = 1, D(1) = 0, D(2) = 1, D(3) = 2.',
          `For n >= 1, D(n) is also the nearest integer to ${n}!/e.`,
          `D(${n}) = ${ans.toString()}.`,
        ],
        solutionSteps: [
          `Compute D(${n}) via inclusion–exclusion or recurrence.`,
          `D(${n}) = ${ans.toString()}.`,
        ],
        solutionExplanation: `Exact subfactorial count D(${n}) = ${ans.toString()}.`,
      };
    }

    case 'onto-functions': {
      const m = difficulty === 'Easy' ? 2 : difficulty === 'Medium' ? 3 : randInt(3, 4, rng);
      const n =
        difficulty === 'Easy'
          ? randInt(3, 4, rng)
          : difficulty === 'Medium'
            ? randInt(4, 5, rng)
            : randInt(5, 6, rng);
      const ans = countOntoFunctions(n, m);
      return {
        id,
        moduleSlug: slug,
        difficulty,
        prompt: `How many surjective (onto) functions exist from a set of size ${n} onto a set of size ${m}?`,
        latexPrompt: `n = ${n},\\; m = ${m}`,
        expectedAnswer: ans.toString(),
        hints: [
          'Count all m^n functions and subtract those missing at least one codomain element.',
          `Use Σ_{k=0}^{${m}} (-1)^k C(${m}, k) (${m} - k)^${n}.`,
          `Total functions = ${m}^${n} = ${Math.pow(m, n)}.`,
          'Alternating signs correct functions missing 2 or more elements.',
          `Result = ${ans.toString()}.`,
        ],
        solutionSteps: [
          `Apply inclusion–exclusion over the ${m} codomain elements.`,
          `Surjections(${n}, ${m}) = ${ans.toString()}.`,
        ],
        solutionExplanation: `Equals ${m}! · S(${n}, ${m}) = ${ans.toString()}.`,
      };
    }

    case 'euler-phi': {
      const candidates =
        difficulty === 'Easy'
          ? [7, 10, 12, 13, 15]
          : difficulty === 'Medium'
            ? [24, 30, 36, 45, 50]
            : [72, 84, 90, 100, 120];
      const n = candidates[randInt(0, candidates.length - 1, rng)]!;
      const phi = computeEulerPhiValue(n);
      return {
        id,
        moduleSlug: slug,
        difficulty,
        prompt: `Compute Euler's totient φ(${n}), the number of integers in 1..${n} coprime to ${n}.`,
        latexPrompt: `\\varphi(${n}) = ?`,
        expectedAnswer: String(phi),
        hints: [
          `First find the prime factorization of ${n}.`,
          'Only distinct prime factors appear in the product formula.',
          'Apply φ(n) = n · Π_{p|n} (1 - 1/p).',
          'Evaluate dividing by each p before multiplying by (p - 1).',
          `φ(${n}) = ${phi}.`,
        ],
        solutionSteps: [
          `Factorize ${n} into distinct prime powers.`,
          `Multiply ${n} by (1 - 1/p) for each distinct prime factor p to get ${phi}.`,
        ],
        solutionExplanation: `Exact integer evaluation gives φ(${n}) = ${phi}.`,
      };
    }

    case 'prime-counting': {
      const n =
        difficulty === 'Easy'
          ? randInt(20, 35, rng)
          : difficulty === 'Medium'
            ? randInt(40, 75, rng)
            : randInt(80, 120, rng);
      const count = sievePrimes(n).length;
      return {
        id,
        moduleSlug: slug,
        difficulty,
        prompt: `How many prime numbers are less than or equal to ${n}? That is, find π(${n}).`,
        latexPrompt: `\\pi(${n}) = ?`,
        expectedAnswer: String(count),
        hints: [
          `Sieve multiples of primes p ≤ floor(sqrt(${n})) = ${Math.floor(Math.sqrt(n))}.`,
          'Start crossing multiples of each prime p at p².',
          'Remember 1 is neither prime nor composite.',
          'Count all remaining unmarked integers in 2..' + n + '.',
          `π(${n}) = ${count}.`,
        ],
        solutionSteps: [
          `Run the Sieve of Eratosthenes up to ${n}.`,
          `There are ${count} primes ≤ ${n}.`,
        ],
        solutionExplanation: `Verified count π(${n}) = ${count}.`,
      };
    }

    case 'ramsey': {
      const n = difficulty === 'Easy' ? 5 : difficulty === 'Medium' ? 6 : 7;
      const ans = n >= 6 ? 'yes' : 'no';
      return {
        id,
        moduleSlug: slug,
        difficulty,
        prompt: `In a 2-coloring (red and blue) of every edge of the complete graph K_${n}, is a monochromatic triangle guaranteed to exist? (Answer "yes" or "no".)`,
        latexPrompt: `K_${n},\\quad R(3,3) = 6`,
        expectedAnswer: ans,
        hints: [
          'Recall the Ramsey number R(3, 3) = 6.',
          'K_5 can be 2-colored as a red outer pentagon and blue inner pentagram.',
          'Any vertex in K_6 has 5 incident edges, forcing at least 3 of one color.',
          `Here n = ${n}. Compare ${n} with 6.`,
          ans === 'yes' ? 'Since n >= 6, yes.' : 'Since n < 6, no.',
        ],
        solutionSteps: [
          `Compare n = ${n} with R(3, 3) = 6.`,
          ans === 'yes'
            ? `Every 2-coloring of K_${n} contains a monochromatic triangle.`
            : `K_5 admits a triangle-free 2-coloring (red 5-cycle, blue 5-star).`,
        ],
        solutionExplanation: `R(3, 3) = 6 is the threshold for forced monochromatic triangles.`,
      };
    }

    case 'mantel': {
      const n =
        difficulty === 'Easy'
          ? randInt(4, 6, rng)
          : difficulty === 'Medium'
            ? randInt(7, 10, rng)
            : randInt(11, 15, rng);
      const maxEdges = mantelMaxEdges(n);
      const ans = difficulty === 'Hard' ? maxEdges + 1 : maxEdges;
      return {
        id,
        moduleSlug: slug,
        difficulty,
        prompt:
          difficulty === 'Hard'
            ? `What is the minimum number of edges in a simple graph on ${n} vertices that guarantees at least one triangle?`
            : `By Mantel's Theorem, what is the maximum number of edges a triangle-free simple graph on ${n} vertices can have?`,
        latexPrompt: `n = ${n},\\quad \\left\\lfloor \\frac{${n}^2}{4} \\right\\rfloor`,
        expectedAnswer: String(ans),
        hints: [
          'Mantel bound for triangle-free graphs is floor(n² / 4).',
          `Compute ${n}² = ${n * n}.`,
          `Divide by 4 and take the floor: floor(${n * n}/4) = ${maxEdges}.`,
          difficulty === 'Hard'
            ? 'To guarantee a triangle, you need one edge above the triangle-free maximum.'
            : 'This bound is achieved by the complete bipartite graph K_{floor(n/2), ceil(n/2)}.',
          `Answer = ${ans}.`,
        ],
        solutionSteps: [
          `floor(${n}²/4) = ${maxEdges}.`,
          difficulty === 'Hard'
            ? `One more edge (${maxEdges} + 1 = ${ans}) forces a triangle.`
            : `The extremal graph K_{${Math.floor(n / 2)}, ${Math.ceil(n / 2)}} has ${maxEdges} edges.`,
        ],
        solutionExplanation: `Mantel's theorem establishes floor(n²/4) = ${maxEdges} as the exact threshold.`,
      };
    }

    case 'turan': {
      const r = difficulty === 'Easy' ? 3 : 4;
      const n =
        difficulty === 'Easy'
          ? randInt(5, 7, rng)
          : difficulty === 'Medium'
            ? randInt(6, 9, rng)
            : randInt(9, 12, rng);
      const t = buildTuranGraph(n, r, 20);
      return {
        id,
        moduleSlug: slug,
        difficulty,
        prompt: `How many edges are in the Turán graph T(${n}, ${r - 1}), the largest K_${r}-free simple graph on ${n} vertices?`,
        latexPrompt: `n = ${n},\\; r = ${r} \\implies T(${n}, ${r - 1})`,
        expectedAnswer: String(t.exactEdgeCount),
        hints: [
          `Partition ${n} vertices into r - 1 = ${r - 1} parts as equal in size as possible.`,
          `The part sizes are [${t.partSizes.join(', ')}].`,
          'Every pair of vertices in different parts is connected by an edge.',
          'Sum |V_i| · |V_j| across all pairs i < j (or subtract within-part pairs from C(n, 2)).',
          `Exact edge count = ${t.exactEdgeCount}.`,
        ],
        solutionSteps: [
          `Balanced partition of ${n} into ${r - 1} parts gives sizes [${t.partSizes.join(', ')}].`,
          `Summing products of distinct part sizes gives ${t.exactEdgeCount} edges.`,
        ],
        solutionExplanation: `Exact Turán edge count |E(T(${n}, ${r - 1}))| = ${t.exactEdgeCount}.`,
      };
    }

    case 'erdos-szekeres': {
      if (difficulty === 'Hard') {
        const r = randInt(3, 5, rng);
        const s = randInt(3, 5, rng);
        const req = (r - 1) * (s - 1) + 1;
        return {
          id,
          moduleSlug: slug,
          difficulty,
          prompt: `What is the minimum length of a sequence of distinct real numbers needed to guarantee either a strictly increasing subsequence of length ${r} or a strictly decreasing subsequence of length ${s}?`,
          latexPrompt: `r = ${r},\\quad s = ${s}`,
          expectedAnswer: String(req),
          hints: [
            'Apply the Erdős–Szekeres bound (r - 1)(s - 1) + 1.',
            `Here r - 1 = ${r - 1} and s - 1 = ${s - 1}.`,
            `There are at most ${(r - 1) * (s - 1)} distinct (inc, dec) label pairs below (${r}, ${s}).`,
            'One more element creates a pigeonhole collision unless a target length is reached.',
            `Minimum length = (${r} - 1)(${s} - 1) + 1 = ${req}.`,
          ],
          solutionSteps: [
            `(${r} - 1)(${s} - 1) + 1 = ${r - 1} · ${s - 1} + 1 = ${req}.`,
          ],
          solutionExplanation: `By the Erdős–Szekeres theorem, ${req} distinct elements force length ${r} increasing or ${s} decreasing.`,
        };
      }

      const base =
        difficulty === 'Easy' ? [5, 2, 8, 1, 6, 3] : [8, 3, 5, 7, 2, 6, 1, 4];
      const dp = computeErdosSzekeresDP(base);
      return {
        id,
        moduleSlug: slug,
        difficulty,
        prompt: `For the sequence [${base.join(', ')}], find the length of the longest strictly decreasing subsequence.`,
        latexPrompt: `[${base.join(',\\,')}]`,
        expectedAnswer: String(dp.maxDecLength),
        hints: [
          'Scan left to right tracking dec[i], the longest decreasing subsequence ending at position i.',
          'Every element starts with dec[i] = 1.',
          'Whenever a[j] > a[i] for j < i, dec[i] can extend dec[j] + 1.',
          `Maximum over all positions i gives the longest decreasing length.`,
          `Longest decreasing subsequence (${dp.ldsValues.join(', ')}) has length ${dp.maxDecLength}.`,
        ],
        solutionSteps: [
          `Compute dec = [${dp.dec.join(', ')}].`,
          `Maximum dec[i] = ${dp.maxDecLength} (e.g. [${dp.ldsValues.join(', ')}]).`,
        ],
        solutionExplanation: `DP yields longest strictly decreasing subsequence length ${dp.maxDecLength}.`,
      };
    }
  }
}

export function checkProblemAnswer(
  problem: GeneratedProblem,
  userRaw: string
): boolean {
  const cleaned = userRaw.trim().toLowerCase().replace(/,/g, '');
  const expected = problem.expectedAnswer.trim().toLowerCase();
  return cleaned === expected;
}
