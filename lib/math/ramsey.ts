import type { ValidationResult } from '@/lib/types/trace';
import { validateInt } from './core';

export const RAMSEY_LIMITS = {
  minVertices: 3,
  maxVertices: 8,
} as const;

export type EdgeColor = 'uncolored' | 'red' | 'blue';

export interface CompleteGraphEdge {
  index: number;
  u: number; // 0-based
  v: number; // 0-based
}

export interface MonochromaticTriangle {
  vertices: [number, number, number]; // 0-based sorted
  color: 'red' | 'blue';
  edgeIndices: [number, number, number];
}

export interface RamseyExhaustiveK6Result {
  totalColorings: number; // 32768
  triangleFreeCount: number; // 0
  redOnlyTriangleColorings: number;
  blueOnlyTriangleColorings: number;
  bothColorsTriangleColorings: number;
}

export function validateRamseyVertices(n: number): ValidationResult<number> {
  return validateInt(
    n,
    'Vertices (n)',
    RAMSEY_LIMITS.minVertices,
    RAMSEY_LIMITS.maxVertices
  );
}

export function getEdgesK(n: number): CompleteGraphEdge[] {
  const valid = validateRamseyVertices(n);
  if (!valid.ok) throw new RangeError(valid.error);
  const edges: CompleteGraphEdge[] = [];
  let index = 0;
  for (let u = 0; u < n; u++) {
    for (let v = u + 1; v < n; v++) {
      edges.push({ index, u, v });
      index++;
    }
  }
  return edges;
}

export function edgeCountK(n: number): number {
  return (n * (n - 1)) / 2;
}

export function findMonochromaticTriangles(
  n: number,
  colors: ReadonlyArray<EdgeColor>
): MonochromaticTriangle[] {
  const valid = validateRamseyVertices(n);
  if (!valid.ok) throw new RangeError(valid.error);

  const edgeIndex = new Map<string, number>();
  let idx = 0;
  for (let u = 0; u < n; u++) {
    for (let v = u + 1; v < n; v++) {
      edgeIndex.set(`${u}-${v}`, idx++);
    }
  }

  const triangles: MonochromaticTriangle[] = [];
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      const eAB = edgeIndex.get(`${a}-${b}`)!;
      const cAB = colors[eAB];
      if (cAB !== 'red' && cAB !== 'blue') continue;

      for (let c = b + 1; c < n; c++) {
        const eAC = edgeIndex.get(`${a}-${c}`)!;
        const eBC = edgeIndex.get(`${b}-${c}`)!;
        if (colors[eAC] === cAB && colors[eBC] === cAB) {
          triangles.push({
            vertices: [a, b, c],
            color: cAB,
            edgeIndices: [eAB, eAC, eBC],
          });
        }
      }
    }
  }
  return triangles;
}

/**
 * Standard K5 triangle-free 2-coloring: outer 5-cycle red, inner 5-star blue.
 */
export function k5TriangleFreeColoring(): EdgeColor[] {
  const edges = getEdgesK(5);
  return edges.map(({ u, v }) => {
    const diff = (v - u + 5) % 5;
    return diff === 1 || diff === 4 ? 'red' : 'blue';
  });
}

/**
 * Exhaustively checks all 2^15 = 32,768 2-colorings of K6 for monochromatic triangles.
 */
export function verifyK6Exhaustive(
  onProgress?: (checked: number, total: number) => void
): RamseyExhaustiveK6Result {
  const n = 6;
  const totalEdges = 15;
  const totalColorings = 1 << totalEdges; // 32,768

  // Precompute all 20 triangles of K6 as triples of edge bitmasks
  const edgeIdx: number[][] = Array.from({ length: n }, () =>
    new Array<number>(n).fill(-1)
  );
  let idx = 0;
  for (let u = 0; u < n; u++) {
    for (let v = u + 1; v < n; v++) {
      edgeIdx[u]![v] = idx++;
    }
  }

  const triangleMasks: number[] = [];
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      for (let c = b + 1; c < n; c++) {
        const mask =
          (1 << edgeIdx[a]![b]!) |
          (1 << edgeIdx[a]![c]!) |
          (1 << edgeIdx[b]![c]!);
        triangleMasks.push(mask);
      }
    }
  }

  let triangleFreeCount = 0;
  let redOnlyTriangleColorings = 0;
  let blueOnlyTriangleColorings = 0;
  let bothColorsTriangleColorings = 0;

  for (let coloring = 0; coloring < totalColorings; coloring++) {
    let hasRedTri = false;
    let hasBlueTri = false;

    for (let t = 0; t < triangleMasks.length; t++) {
      const m = triangleMasks[t]!;
      const masked = coloring & m;
      if (masked === m) {
        hasRedTri = true;
      } else if (masked === 0) {
        hasBlueTri = true;
      }
      if (hasRedTri && hasBlueTri) break;
    }

    if (!hasRedTri && !hasBlueTri) {
      triangleFreeCount++;
    } else if (hasRedTri && hasBlueTri) {
      bothColorsTriangleColorings++;
    } else if (hasRedTri) {
      redOnlyTriangleColorings++;
    } else {
      blueOnlyTriangleColorings++;
    }

    if (onProgress && ((coloring + 1) & 4095) === 0) {
      onProgress(coloring + 1, totalColorings);
    }
  }

  if (onProgress) onProgress(totalColorings, totalColorings);

  return {
    totalColorings,
    triangleFreeCount,
    redOnlyTriangleColorings,
    blueOnlyTriangleColorings,
    bothColorsTriangleColorings,
  };
}
