import type { Trace } from '@/lib/types/trace';
import {
  edgeCountK,
  findMonochromaticTriangles,
  type EdgeColor,
  type MonochromaticTriangle,
} from '@/lib/math/ramsey';

export interface RamseyStepState {
  n: number;
  colors: EdgeColor[];
  focusVertex: number | null;
  triangles: MonochromaticTriangle[];
}

export function buildRamseyTrace(
  n: number,
  colors: EdgeColor[]
): Trace<RamseyStepState> {
  const triangles = findMonochromaticTriangles(n, colors);
  const totalEdges = edgeCountK(n);
  const coloredCount = colors.filter((c) => c === 'red' || c === 'blue').length;
  const fullyColored = coloredCount === totalEdges;

  const steps: Trace<RamseyStepState> = [
    {
      id: 'ramsey-inspect',
      title: `Inspect 2-coloring of K_${n}`,
      explanation: `K_${n} has ${totalEdges} edges; ${coloredCount} currently colored red or blue.`,
      latex: `|E(K_${n})| = \\binom{${n}}{2} = ${totalEdges}`,
      highlight: [`K_${n}`],
      state: {
        n,
        colors: colors.slice(),
        focusVertex: null,
        triangles: [],
      },
    },
    {
      id: 'ramsey-pigeonhole-degree',
      title: 'Apply Pigeonhole Principle to a vertex',
      explanation:
        n >= 6
          ? `Pick vertex 1 in K_${n}: it has ${n - 1} incident edges in 2 colors, so by generalized pigeonhole at least ceil(${n - 1}/2) = ${Math.ceil((n - 1) / 2)} share one color.`
          : `Pick vertex 1 in K_${n}: it has ${n - 1} incident edges, so at least ceil(${n - 1}/2) = ${Math.ceil((n - 1) / 2)} share one color — fewer than the 3 edges needed to force a triangle.`,
      latex: `\\left\\lceil \\frac{${n - 1}}{2} \\right\\rceil = ${Math.ceil((n - 1) / 2)}`,
      highlight: ['v_1'],
      state: {
        n,
        colors: colors.slice(),
        focusVertex: 0,
        triangles: [],
      },
    },
  ];

  const isGuaranteed = n >= 6 && fullyColored;
  steps.push({
    id: 'ramsey-verdict',
    title:
      triangles.length > 0
        ? `Monochromatic triangle found (${triangles.length} total)`
        : 'No monochromatic triangle in this coloring',
    explanation:
      triangles.length > 0
        ? isGuaranteed
          ? `Because n = ${n} ≥ R(3,3) = 6 and all edges are 2-colored, a monochromatic triangle is mathematically guaranteed (found (${triangles[0]!.vertices.map((v) => v + 1).join(', ')}) in ${triangles[0]!.color}).`
          : `This coloring contains ${triangles.length} monochromatic triangle(s), e.g. vertices (${triangles[0]!.vertices.map((v) => v + 1).join(', ')}) in ${triangles[0]!.color}.`
        : `No monochromatic triangle exists in this coloring${n < 6 ? ` (possible since n = ${n} < 6 = R(3,3))` : ' (not all edges are 2-colored yet)'}.`,
    latex:
      n >= 6 && fullyColored
        ? `n = ${n} \\ge R(3,3) = 6 \\implies \\text{monochromatic } K_3 \\text{ guaranteed}`
        : `\\text{Triangles found} = ${triangles.length}`,
    highlight: triangles.length > 0 ? ['triangle'] : ['R(3,3)=6'],
    state: {
      n,
      colors: colors.slice(),
      focusVertex: null,
      triangles,
    },
    verdict: isGuaranteed ? 'guaranteed' : 'observed',
  });

  return steps;
}
