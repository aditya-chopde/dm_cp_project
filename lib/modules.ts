export type ModuleSlug =
  | 'pigeonhole'
  | 'generalized-pigeonhole'
  | 'inclusion-exclusion'
  | 'derangements'
  | 'onto-functions'
  | 'euler-phi'
  | 'prime-counting'
  | 'ramsey'
  | 'mantel'
  | 'turan'
  | 'erdos-szekeres';

export type DifficultyLevel = 'Foundational' | 'Intermediate' | 'Advanced';

export interface ModuleDefinition {
  slug: ModuleSlug;
  number: string;
  name: string;
  shortName: string;
  href: `/unit-3/${ModuleSlug}`;
  description: string;
  difficulty: DifficultyLevel;
  concepts: string[];
  theoremLabel: string;
}

export const UNIT_3_MODULES: readonly ModuleDefinition[] = [
  {
    slug: 'pigeonhole',
    number: '3.1',
    name: 'Pigeonhole Principle',
    shortName: 'Pigeonhole',
    href: '/unit-3/pigeonhole',
    description: 'When more objects than boxes exist, at least one box must hold a collision.',
    difficulty: 'Foundational',
    concepts: ['Contradiction proof', 'Guaranteed vs observed', 'Exact collision probability'],
    theoremLabel: 'Theorem 3.1',
  },
  {
    slug: 'generalized-pigeonhole',
    number: '3.2',
    name: 'Generalized Pigeonhole',
    shortName: 'Generalized PHP',
    href: '/unit-3/generalized-pigeonhole',
    description: 'Distributing n objects across m boxes forces at least ceil(n/m) objects in one box.',
    difficulty: 'Foundational',
    concepts: ['Ceiling bound', 'Round-robin extremal balance', 'k*m + 1 formulation'],
    theoremLabel: 'Theorem 3.2',
  },
  {
    slug: 'inclusion-exclusion',
    number: '3.3',
    name: 'Inclusion–Exclusion',
    shortName: 'Inclusion–Exclusion',
    href: '/unit-3/inclusion-exclusion',
    description: 'Alternating sums correct double-counting across overlapping finite sets.',
    difficulty: 'Intermediate',
    concepts: ['Alternating parity', 'Region consistency', '2, 3, and 4 set diagrams'],
    theoremLabel: 'Theorem 3.3',
  },
  {
    slug: 'derangements',
    number: '3.4',
    name: 'Derangements',
    shortName: 'Derangements',
    href: '/unit-3/derangements',
    description: 'Count permutations with zero fixed points via inclusion–exclusion and recurrence.',
    difficulty: 'Intermediate',
    concepts: ['Fixed points', 'Alternating factorial sum', 'Subfactorial recurrence'],
    theoremLabel: 'Theorem 3.4',
  },
  {
    slug: 'onto-functions',
    number: '3.5',
    name: 'Onto Functions',
    shortName: 'Onto Functions',
    href: '/unit-3/onto-functions',
    description: 'Count surjective mappings from an n-element domain onto an m-element codomain.',
    difficulty: 'Intermediate',
    concepts: ['Injective vs surjective', 'Avoid-k counting', 'Stirling numbers'],
    theoremLabel: 'Theorem 3.5',
  },
  {
    slug: 'euler-phi',
    number: '3.6',
    name: "Euler's Phi Function",
    shortName: "Euler's Phi",
    href: '/unit-3/euler-phi',
    description: 'Count positive integers up to n that are coprime to n using prime factorization.',
    difficulty: 'Intermediate',
    concepts: ['Euclidean algorithm', 'Multiplicative property', 'Prime power formula'],
    theoremLabel: 'Theorem 3.6',
  },
  {
    slug: 'prime-counting',
    number: '3.7',
    name: 'Prime Counting',
    shortName: 'Prime Counting',
    href: '/unit-3/prime-counting',
    description: 'Enumerate primes with the Sieve of Eratosthenes and track pi(n) against n / ln n.',
    difficulty: 'Foundational',
    concepts: ['Sieve starting at p squared', 'Composite elimination', 'Trial division check'],
    theoremLabel: 'Theorem 3.7',
  },
  {
    slug: 'ramsey',
    number: '3.8',
    name: 'Ramsey Theorem (R(3,3))',
    shortName: 'Ramsey R(3,3)',
    href: '/unit-3/ramsey',
    description: 'Every 2-coloring of the edges of K6 forces a monochromatic triangle.',
    difficulty: 'Advanced',
    concepts: ['Monochromatic triangles', 'K5 counterexample', 'Exhaustive 32,768 check'],
    theoremLabel: 'Theorem 3.8',
  },
  {
    slug: 'mantel',
    number: '3.9',
    name: "Mantel's Theorem",
    shortName: "Mantel's Theorem",
    href: '/unit-3/mantel',
    description: 'A triangle-free graph on n vertices has at most floor(n squared / 4) edges.',
    difficulty: 'Advanced',
    concepts: ['Extremal bipartite graph', 'Degree-sum bound', 'Forced triangle threshold'],
    theoremLabel: 'Theorem 3.9',
  },
  {
    slug: 'turan',
    number: '3.10',
    name: "Turán's Theorem",
    shortName: "Turán's Theorem",
    href: '/unit-3/turan',
    description: 'Maximize edges without forming a Kr clique via balanced (r-1)-partite graphs.',
    difficulty: 'Advanced',
    concepts: ['Balanced partitions', 'Exact Turán edge sum', 'Generalization of Mantel'],
    theoremLabel: 'Theorem 3.10',
  },
  {
    slug: 'erdos-szekeres',
    number: '3.11',
    name: 'Erdős–Szekeres',
    shortName: 'Erdős–Szekeres',
    href: '/unit-3/erdos-szekeres',
    description: 'Long sequences of distinct numbers force a long increasing or decreasing subsequence.',
    difficulty: 'Advanced',
    concepts: ['O(n squared) DP', '(inc, dec) label pairs', 'Pigeonhole proof'],
    theoremLabel: 'Theorem 3.11',
  },
] as const;

export function getModuleBySlug(slug: ModuleSlug): ModuleDefinition {
  const found = UNIT_3_MODULES.find((m) => m.slug === slug);
  if (!found) {
    throw new Error(`Unknown module slug: ${slug}`);
  }
  return found;
}
