import type { Trace } from '@/lib/types/trace';
import {
  analyzeMantelGraph,
  type UndirectedEdge,
} from '@/lib/math/mantel';

export interface MantelStepState {
  n: number;
  edges: UndirectedEdge[];
  edgeCount: number;
  maxTriangleFreeEdges: number;
  triangles: Array<[number, number, number]>;
  witnessEdge: [number, number] | null;
}

export function buildMantelTrace(
  n: number,
  edges: UndirectedEdge[]
): Trace<MantelStepState> {
  const analysis = analyzeMantelGraph(n, edges);
  const exceeds = analysis.exceedsBound;

  const steps: Trace<MantelStepState> = [
    {
      id: 'mantel-bound',
      title: `Compute Mantel bound for n = ${n}`,
      explanation: `A triangle-free graph on ${n} vertices can have at most floor(${n}²/4) = ${analysis.maxTriangleFreeEdges} edges.`,
      latex: `\\left\\lfloor \\frac{${n}^2}{4} \\right\\rfloor = ${analysis.maxTriangleFreeEdges}`,
      highlight: ['floor(n^2/4)'],
      state: {
        n,
        edges,
        edgeCount: analysis.edgeCount,
        maxTriangleFreeEdges: analysis.maxTriangleFreeEdges,
        triangles: [],
        witnessEdge: null,
      },
    },
    {
      id: 'mantel-compare',
      title: `Compare |E| = ${analysis.edgeCount} against ${analysis.maxTriangleFreeEdges}`,
      explanation: exceeds
        ? `Your graph has ${analysis.edgeCount} > ${analysis.maxTriangleFreeEdges} edges, so by Mantel's Theorem a triangle is guaranteed.`
        : `Your graph has ${analysis.edgeCount} ≤ ${analysis.maxTriangleFreeEdges} edges; Mantel's bound does not force a triangle.`,
      latex: `|E| = ${analysis.edgeCount} ${exceeds ? '>' : '\\le'} ${analysis.maxTriangleFreeEdges}`,
      highlight: ['|E|'],
      state: {
        n,
        edges,
        edgeCount: analysis.edgeCount,
        maxTriangleFreeEdges: analysis.maxTriangleFreeEdges,
        triangles: [],
        witnessEdge: analysis.degreeSumWitness
          ? [analysis.degreeSumWitness.u, analysis.degreeSumWitness.v]
          : null,
      },
    },
  ];

  steps.push({
    id: 'mantel-verdict',
    title: analysis.isTriangleFree
      ? 'Graph is triangle-free'
      : `Found ${analysis.triangles.length} triangle${analysis.triangles.length === 1 ? '' : 's'}`,
    explanation: exceeds
      ? `Because |E| = ${analysis.edgeCount} > ${analysis.maxTriangleFreeEdges}, a triangle is guaranteed; triangle (${analysis.triangles[0]!.map((v) => v + 1).join(', ')}) confirms it.`
      : analysis.isTriangleFree
        ? `No triangles detected among all triples of vertices.`
        : `Even though |E| ≤ ${analysis.maxTriangleFreeEdges}, this particular edge configuration contains triangle (${analysis.triangles[0]!.map((v) => v + 1).join(', ')}).`,
    latex: exceeds
      ? `|E| > \\lfloor n^2/4 \\rfloor \\implies \\text{triangle guaranteed}`
      : `\\text{Triangles} = ${analysis.triangles.length}`,
    highlight: analysis.isTriangleFree ? ['triangle-free'] : ['triangle'],
    state: {
      n,
      edges,
      edgeCount: analysis.edgeCount,
      maxTriangleFreeEdges: analysis.maxTriangleFreeEdges,
      triangles: analysis.triangles,
      witnessEdge: null,
    },
    verdict: exceeds ? 'guaranteed' : 'verified-exhaustive',
  });

  return steps;
}
