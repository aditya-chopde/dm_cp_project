import type { Trace } from '@/lib/types/trace';
import { type UndirectedEdge } from '@/lib/math/mantel';
import { analyzeTuranGraph } from '@/lib/math/turan';

export interface TuranStepState {
  n: number;
  r: number;
  partSizes: number[];
  turanEdgeCount: number;
  userEdgeCount: number;
  cliquesFound: number[][];
}

export function buildTuranTrace(
  n: number,
  r: number,
  userEdges: UndirectedEdge[]
): Trace<TuranStepState> {
  const analysis = analyzeTuranGraph(n, r, userEdges);
  const { turan } = analysis;
  const exceeds = analysis.exceedsTuranBound;

  const steps: Trace<TuranStepState> = [
    {
      id: 'turan-partition',
      title: `Partition ${n} vertices into ${turan.partsCount} balanced parts`,
      explanation: `To avoid a K_${r} clique, Turán's graph T(${n}, ${turan.partsCount}) splits ${n} vertices into ${turan.partsCount} parts of sizes [${turan.partSizes.join(', ')}] and connects every pair in different parts.`,
      latex: `T(${n}, ${turan.partsCount}) \\text{ has part sizes } [${turan.partSizes.join(',\\,')}]`,
      highlight: ['r-1'],
      state: {
        n,
        r,
        partSizes: turan.partSizes,
        turanEdgeCount: turan.exactEdgeCount,
        userEdgeCount: analysis.userEdgeCount,
        cliquesFound: [],
      },
    },
    {
      id: 'turan-count',
      title: `Exact Turán edge bound: ${turan.exactEdgeCount}`,
      explanation: `Summing |V_i|·|V_j| over all pairs of parts yields exactly ${turan.exactEdgeCount} edges (upper bound (1 - 1/${r - 1})·n²/2 = ${turan.approxUpperBound.toFixed(2)}).`,
      latex: `|E(T(${n}, ${turan.partsCount}))| = ${turan.exactEdgeCount}`,
      highlight: ['|E(T)|'],
      state: {
        n,
        r,
        partSizes: turan.partSizes,
        turanEdgeCount: turan.exactEdgeCount,
        userEdgeCount: analysis.userEdgeCount,
        cliquesFound: [],
      },
    },
    {
      id: 'turan-verdict',
      title: analysis.isKrFree
        ? `Graph is K_${r}-free`
        : `Found ${analysis.cliquesFound.length} clique${analysis.cliquesFound.length === 1 ? '' : 's'} of size ${r}`,
      explanation: exceeds
        ? `Because |E| = ${analysis.userEdgeCount} > ${turan.exactEdgeCount}, a K_${r} clique is guaranteed by Turán's Theorem.`
        : analysis.isKrFree
          ? `Exhaustive clique search across ${n} vertices confirms zero K_${r} subgraphs.`
          : `Clique search found K_${r} on vertices (${analysis.cliquesFound[0]!.map((v) => v + 1).join(', ')}).`,
      latex: exceeds
        ? `|E| = ${analysis.userEdgeCount} > ${turan.exactEdgeCount} \\implies K_{${r}} \\text{ guaranteed}`
        : `K_{${r}} \\text{ count} = ${analysis.cliquesFound.length}`,
      highlight: exceeds ? ['exceeds bound'] : [`K_${r}`],
      state: {
        n,
        r,
        partSizes: turan.partSizes,
        turanEdgeCount: turan.exactEdgeCount,
        userEdgeCount: analysis.userEdgeCount,
        cliquesFound: analysis.cliquesFound,
      },
      verdict: exceeds ? 'guaranteed' : 'verified-exhaustive',
    },
  ];

  return steps;
}
