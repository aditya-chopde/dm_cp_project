import type { ModuleSlug } from '@/lib/modules';

export interface LearnConceptGuide {
  slug: ModuleSlug;
  definition: string;
  definitionLatex: string;
  intuition: string;
  workedExample: string;
  workedExampleLatex: string;
  experimentPrompt: string;
  derivation: string;
  derivationLatex: string;
  proofSummary: string;
}

export const LEARN_GUIDES: Record<ModuleSlug, LearnConceptGuide> = {
  pigeonhole: {
    slug: 'pigeonhole',
    definition:
      'If n > m objects are placed into m boxes, at least one box must contain at least 2 objects.',
    definitionLatex: 'n > m \\implies \\exists\\, i,\\; |B_i| \\ge 2',
    intuition:
      'Think of trying to keep every box with at most 1 item: m boxes hold at most m distinct items. The (m+1)-th item has nowhere empty left to land.',
    workedExample:
      'With 13 students and 12 calendar months, even if the first 12 students all have distinct birth months, the 13th must match one of those 12 months.',
    workedExampleLatex: 'n = 13 > m = 12 \\implies \\text{collision guaranteed}',
    experimentPrompt:
      'Open the Pigeonhole lab and compare n = 13, m = 12 (guaranteed collision) with n = 8, m = 10 (collisions can occur randomly, but are not guaranteed).',
    derivation:
      'Count the total capacity of m boxes under the assumption each holds at most 1 object: sum_{i=1}^m |B_i| <= m.',
    derivationLatex: '\\sum_{i=1}^{m} |B_i| \\le m < n',
    proofSummary:
      'By contradiction: assuming |B_i| <= 1 for all i implies total objects <= m < n, contradicting the given count n.',
  },
  'generalized-pigeonhole': {
    slug: 'generalized-pigeonhole',
    definition:
      'If n objects are placed into m boxes, at least one box contains at least ceil(n/m) objects.',
    definitionLatex: '\\exists\\, i,\\; |B_i| \\ge \\left\\lceil \\frac{n}{m} \\right\\rceil',
    intuition:
      'Round-robin distribution spreads items as evenly as possible, giving floor(n/m) items per box plus 1 extra to n mod m boxes.',
    workedExample:
      'Distributing 25 objects into 6 boxes gives 4 per box (24 total) plus 1 leftover object, forcing some box to reach 5.',
    workedExampleLatex: '\\left\\lceil \\frac{25}{6} \\right\\rceil = 5 \\quad (25 > 4 \\cdot 6)',
    experimentPrompt:
      'Test both standard (n, m) inputs and the equivalent n > k·m formulation in the Generalized Pigeonhole lab.',
    derivation:
      'If every box held at most ceil(n/m) - 1 items, the total would be at most m(ceil(n/m) - 1) < m(n/m) = n.',
    derivationLatex: 'm\\left(\\left\\lceil \\frac{n}{m} \\right\\rceil - 1\\right) < n',
    proofSummary:
      'Contradiction follows from ceil(n/m) - 1 < n/m multiplied across m boxes.',
  },
  'inclusion-exclusion': {
    slug: 'inclusion-exclusion',
    definition:
      'The cardinality of a finite union equals the alternating sum of intersection sizes over all non-empty index subsets.',
    definitionLatex: '\\left|\\bigcup_{i=1}^{n} S_i\\right| = \\sum_{\\emptyset\\ne J}(-1)^{|J|-1}\\left|\\bigcap_{j\\in J} S_j\\right|',
    intuition:
      'Adding |A| + |B| counts the overlap A ∩ B twice, so we subtract |A ∩ B| once. With 3 sets, triple overlaps are added 3 times, subtracted 3 times, then restored.',
    workedExample:
      'If |A|=18, |B|=14, and |A∩B|=6, then |A ∪ B| = 18 + 14 - 6 = 26.',
    workedExampleLatex: '|A\\cup B| = 18 + 14 - 6 = 26',
    experimentPrompt:
      'Click any Venn region in the Inclusion–Exclusion lab to watch its multiplicity converge to 1 across partial sums.',
    derivation:
      'An element belonging to k >= 1 sets appears in C(k, j) intersections of size j, contributing sum_{j=1}^k (-1)^(j-1) C(k, j).',
    derivationLatex: '\\sum_{j=1}^{k}(-1)^{j-1}\\binom{k}{j} = 1 - (1-1)^k = 1',
    proofSummary:
      'By the Binomial Theorem, every union element is counted with net weight 1 and every outside element with weight 0.',
  },
  derangements: {
    slug: 'derangements',
    definition:
      'A derangement is a permutation of n elements with zero fixed points (p(i) != i for every position i).',
    definitionLatex: 'D(n) = n!\\sum_{k=0}^{n}\\frac{(-1)^k}{k!}',
    intuition:
      'Start with all n! permutations, subtract those fixing at least 1 position, add back those fixing at least 2, and alternate signs.',
    workedExample:
      'For n = 4: 24 - 24 + 12 - 4 + 1 = 9 derangements out of 24 permutations.',
    workedExampleLatex: 'D(4) = 24\\left(1 - 1 + \\frac{1}{2} - \\frac{1}{6} + \\frac{1}{24}\\right) = 9',
    experimentPrompt:
      'Stream all permutations in the Derangements lab for n = 5 and toggle the filter to inspect only valid derangements.',
    derivation:
      'Let A_i be permutations fixing i. Any intersection of k sets has size (n - k)!, and there are C(n, k) such intersections.',
    derivationLatex: 'D(n) = n! - \\sum_{k=1}^{n}(-1)^{k-1}\\binom{n}{k}(n-k)!',
    proofSummary:
      'Simplifying C(n, k)(n - k)! = n!/k! yields the alternating sum; recurrence D(n) = (n-1)(D(n-1)+D(n-2)) follows by tracking where element 1 maps.',
  },
  'onto-functions': {
    slug: 'onto-functions',
    definition:
      'An onto (surjective) function from an n-set A to an m-set B hits every element of B at least once.',
    definitionLatex: '\\text{Surjections}(n, m) = \\sum_{k=0}^{m}(-1)^k\\binom{m}{k}(m-k)^n',
    intuition:
      'Count all m^n functions, then apply Inclusion–Exclusion to exclude functions that miss at least one element of the codomain B.',
    workedExample:
      'From 4 inputs onto 3 outputs: 3^4 - 3·2^4 + 3·1^4 - 0 = 81 - 48 + 3 = 36 surjections.',
    workedExampleLatex: '3^4 - \\binom{3}{1}2^4 + \\binom{3}{2}1^4 = 36',
    experimentPrompt:
      'Draw arrows in the bipartite editor to see exactly which elements break injectivity or surjectivity.',
    derivation:
      'Functions missing k specific codomain elements map n domain elements into the remaining (m - k) choices in (m - k)^n ways.',
    derivationLatex: 'm!\\,S(n, m) = \\sum_{k=0}^{m}(-1)^k\\binom{m}{k}(m-k)^n',
    proofSummary:
      'Inclusion–Exclusion over the m bad properties "b_j is not in the image" gives the exact alternating formula.',
  },
  'euler-phi': {
    slug: 'euler-phi',
    definition:
      "Euler's totient φ(n) counts positive integers k <= n that are coprime to n (gcd(k, n) = 1).",
    definitionLatex: '\\varphi(n) = n\\prod_{p\\mid n}\\left(1 - \\frac{1}{p}\\right)',
    intuition:
      'Each distinct prime factor p removes fraction 1/p of the candidates, leaving fraction (p - 1)/p independent across distinct primes.',
    workedExample:
      'For n = 12 = 2^2 · 3: φ(12) = 12 · (1/2) · (2/3) = 4, corresponding to {1, 5, 7, 11}.',
    workedExampleLatex: '\\varphi(12) = 12\\left(1 - \\frac{1}{2}\\right)\\left(1 - \\frac{1}{3}\\right) = 4',
    experimentPrompt:
      'Click any number in 1..n in the Euler Phi lab to inspect the Euclidean algorithm proving gcd(k, n).',
    derivation:
      'Using Inclusion–Exclusion on multiples of each prime factor p_i of n, the count factors as a product over distinct primes.',
    derivationLatex: '\\varphi(p^k) = p^k - p^{k-1}',
    proofSummary:
      'Inclusion–Exclusion on multiples of distinct prime divisors factors directly into n · Π(1 - 1/p).',
  },
  'prime-counting': {
    slug: 'prime-counting',
    definition:
      'The prime-counting function π(n) counts how many prime numbers are less than or equal to n.',
    definitionLatex: '\\pi(n) = |\\{p \\le n : p \\text{ prime}\\}|',
    intuition:
      'The Sieve of Eratosthenes crosses out multiples of primes up to sqrt(n), starting each prime p at p² because smaller multiples were already eliminated.',
    workedExample:
      'Up to 100 there are 25 primes (π(100) = 25); up to 1,000 there are 168 primes.',
    workedExampleLatex: '\\pi(100) = 25, \\qquad \\pi(1000) = 168',
    experimentPrompt:
      'Step through the Sieve of Eratosthenes for n = 100 and compare exact π(x) with the x / ln(x) approximation curve.',
    derivation:
      'Any composite c = a·b <= n has min(a, b) <= sqrt(n), and any multiple k·p with k < p shares a smaller prime divisor of k.',
    derivationLatex: 'c = a\\cdot b \\le n \\implies \\min(a,b) \\le \\lfloor\\sqrt{n}\\rfloor',
    proofSummary:
      'Therefore sieving primes p <= floor(sqrt(n)) starting at p² marks every composite <= n.',
  },
  ramsey: {
    slug: 'ramsey',
    definition:
      'Ramsey number R(3, 3) = 6 is the smallest number of vertices n such that every 2-coloring of K_n contains a monochromatic triangle.',
    definitionLatex: 'R(3, 3) = 6',
    intuition:
      'In K_6, any vertex has 5 edges in 2 colors, forcing at least 3 edges of one color. The triangle among those 3 neighbors closes a monochromatic K_3.',
    workedExample:
      'K_5 can be 2-colored with a red outer pentagon and blue inner pentagram with zero monochromatic triangles, proving R(3, 3) > 5.',
    workedExampleLatex: 'K_5 \\text{ avoids } K_3, \\qquad K_6 \\text{ forces } K_3',
    experimentPrompt:
      'Load the K_5 counterexample and run the Web Worker verifying all 32,768 2-colorings of K_6.',
    derivation:
      'Pick vertex v in K_6: ceil(5/2) = 3 incident edges share a color (say red) to {a, b, c}. Either an edge inside {a, b, c} is red (triangle with v) or all three are blue (blue triangle).',
    derivationLatex: '\\lceil 5 / 2 \\rceil = 3',
    proofSummary:
      'Combining the K_5 counterexample with the K_6 pigeonhole degree proof establishes R(3, 3) = 6.',
  },
  mantel: {
    slug: 'mantel',
    definition:
      "Mantel's Theorem states that a triangle-free simple graph on n vertices has at most floor(n² / 4) edges.",
    definitionLatex: '|E(G)| \\le \\left\\lfloor \\frac{n^2}{4} \\right\\rfloor',
    intuition:
      'Split vertices into two equal halves and connect every cross-pair (no edges inside either half). This bipartite graph is triangle-free and hits floor(n²/4) edges.',
    workedExample:
      'For n = 6, floor(36/4) = 9 edges (achieved by K_{3,3}). Adding a 10th edge guarantees a triangle.',
    workedExampleLatex: 'n = 6 \\implies \\lfloor 36/4 \\rfloor = 9',
    experimentPrompt:
      'Build K_{3,3} in the Mantel graph editor, then add one more edge to trigger the guaranteed triangle verdict.',
    derivation:
      'For any edge uv in a triangle-free graph, u and v have disjoint neighborhoods, so d(u) + d(v) <= n.',
    derivationLatex: '4|E|^2 = \\left(\\sum d(v)\\right)^2 \\le n\\sum d(v)^2 \\le n^2|E|',
    proofSummary:
      'Cauchy–Schwarz on the degree sum over edges yields |E| <= n²/4, hence floor(n²/4).',
  },
  turan: {
    slug: 'turan',
    definition:
      "Turán's Theorem generalizes Mantel: the unique K_r-free graph on n vertices with maximum edges is the balanced (r - 1)-partite graph T(n, r - 1).",
    definitionLatex: '|E(G)| \\le |E(T(n, r - 1))|',
    intuition:
      'Partition n vertices into r - 1 parts as evenly as possible and join all cross-part pairs; by pigeonhole, any r vertices must repeat a part and cannot form K_r.',
    workedExample:
      'For n = 7 and r = 4 (3 parts), balanced part sizes are [3, 2, 2], giving 3·2 + 3·2 + 2·2 = 16 edges.',
    workedExampleLatex: '|E(T(7, 3))| = 3\\cdot 2 + 3\\cdot 2 + 2\\cdot 2 = 16',
    experimentPrompt:
      'Compare T(n, 2) at r = 3 with Mantel’s Theorem, then test r = 4 to inspect K_4-free edge bounds.',
    derivation:
      'Balanced part sizes maximize sum_{i < j} |V_i||V_j| because moving a vertex from a larger part to a smaller part strictly increases the edge count.',
    derivationLatex: '(a - 1)(b + 1) - ab = a - b - 1 > 0',
    proofSummary:
      'Zykov symmetrization reduces extremal K_r-free graphs to complete multipartite graphs, and balancing part sizes yields T(n, r - 1).',
  },
  'erdos-szekeres': {
    slug: 'erdos-szekeres',
    definition:
      'Any sequence of at least (r - 1)(s - 1) + 1 distinct real numbers contains a strictly increasing subsequence of length r or a strictly decreasing one of length s.',
    definitionLatex: 'n \\ge (r - 1)(s - 1) + 1 \\implies \\text{LIS} \\ge r \\lor \\text{LDS} \\ge s',
    intuition:
      'Every element gets a coordinate (inc[i], dec[i]) recording the longest rising and falling chains ending there. Distinct elements cannot share the same coordinate.',
    workedExample:
      'The length-8 sequence [8, 3, 5, 7, 2, 6, 1, 4] exceeds (3-1)(3-1)+1 = 5 and achieves LIS = 3 ([3, 5, 7]) and LDS = 4 ([8, 7, 6, 4]).',
    workedExampleLatex: '(3-1)(3-1) + 1 = 5 \\le 8',
    experimentPrompt:
      'Animate the O(n²) DP on [8, 3, 5, 7, 2, 6, 1, 4] and verify that all 8 (inc[i], dec[i]) pairs in the proof table are distinct.',
    derivation:
      'If j < i and a_j < a_i then inc[i] >= inc[j] + 1; if a_j > a_i then dec[i] >= dec[j] + 1. Hence pairs (inc[i], dec[i]) are strictly distinct.',
    derivationLatex: '1 \\le \\text{inc}[i] \\le r - 1,\\; 1 \\le \\text{dec}[i] \\le s - 1 \\implies \\text{at most } (r-1)(s-1) \\text{ pairs}',
    proofSummary:
      'By the Pigeonhole Principle, n >= (r - 1)(s - 1) + 1 distinct labels cannot all fit in the (r - 1) x (s - 1) box.',
  },
};
