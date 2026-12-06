import type { ValidationResult } from '@/lib/types/trace';
import { validateInt } from './core';

export const GRAPH_EDITOR_LIMITS = {
  minVertices: 2,
  maxVertices: 12,
} as const;

export interface UndirectedEdge {
  u: number; // 0-based, u < v
  v: number;
}

export interface MantelAnalysis {
  n: number;
  edgeCount: number;
  maxTriangleFreeEdges: number; // floor(n^2 / 4)
  exceedsBound: boolean;
  triangles: Array<[number, number, number]>;
  isTriangleFree: boolean;
  degrees: number[];
  degreeSumWitness: { u: number; v: number; sum: number } | null; // edge uv with d(u)+d(v) > n
}

export function validateMantelVertices(n: number): ValidationResult<number> {
  return validateInt(
    n,
    'Vertices (n)',
    GRAPH_EDITOR_LIMITS.minVertices,
    GRAPH_EDITOR_LIMITS.maxVertices
  );
}

export function mantelMaxEdges(n: number): number {
  return Math.floor((n * n) / 4);
}

export function normalizeUndirectedEdges(
  n: number,
  edges: ReadonlyArray<UndirectedEdge>
): UndirectedEdge[] {
  const seen = new Set<string>();
  const clean: UndirectedEdge[] = [];
  for (const e of edges) {
    if (
      !Number.isInteger(e.u) ||
      !Number.isInteger(e.v) ||
      e.u < 0 ||
      e.v < 0 ||
      e.u >= n ||
      e.v >= n ||
      e.u === e.v
    ) {
      continue;
    }
    const u = Math.min(e.u, e.v);
    const v = Math.max(e.u, e.v);
    const key = `${u}-${v}`;
    if (!seen.has(key)) {
      seen.add(key);
      clean.push({ u, v });
    }
  }
  return clean;
}

export function buildExtremalBipartiteEdges(n: number): {
  leftPart: number[];
  rightPart: number[];
  edges: UndirectedEdge[];
} {
  const valid = validateMantelVertices(n);
  if (!valid.ok) throw new RangeError(valid.error);

  const leftSize = Math.floor(n / 2);
  const leftPart = Array.from({ length: leftSize }, (_, i) => i);
  const rightPart = Array.from({ length: n - leftSize }, (_, i) => leftSize + i);
  const edges: UndirectedEdge[] = [];
  for (const u of leftPart) {
    for (const v of rightPart) {
      edges.push({ u, v });
    }
  }
  return { leftPart, rightPart, edges };
}

export function findTriangles(
  n: number,
  edges: ReadonlyArray<UndirectedEdge>
): Array<[number, number, number]> {
  const adj: boolean[][] = Array.from({ length: n }, () =>
    new Array<boolean>(n).fill(false)
  );
  for (const { u, v } of edges) {
    adj[u]![v] = true;
    adj[v]![u] = true;
  }

  const triangles: Array<[number, number, number]> = [];
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      if (!adj[a]![b]) continue;
      for (let c = b + 1; c < n; c++) {
        if (adj[a]![c] && adj[b]![c]) {
          triangles.push([a, b, c]);
        }
      }
    }
  }
  return triangles;
}

export function analyzeMantelGraph(
  n: number,
  rawEdges: ReadonlyArray<UndirectedEdge>
): MantelAnalysis {
  const valid = validateMantelVertices(n);
  if (!valid.ok) throw new RangeError(valid.error);

  const edges = normalizeUndirectedEdges(n, rawEdges);
  const degrees = new Array<number>(n).fill(0);
  for (const { u, v } of edges) {
    degrees[u] = (degrees[u] ?? 0) + 1;
    degrees[v] = (degrees[v] ?? 0) + 1;
  }

  const triangles = findTriangles(n, edges);
  const maxTriangleFreeEdges = mantelMaxEdges(n);

  let degreeSumWitness: MantelAnalysis['degreeSumWitness'] = null;
  for (const { u, v } of edges) {
    const sum = degrees[u]! + degrees[v]!;
    if (sum > n) {
      degreeSumWitness = { u, v, sum };
      break;
    }
  }

  return {
    n,
    edgeCount: edges.length,
    maxTriangleFreeEdges,
    exceedsBound: edges.length > maxTriangleFreeEdges,
    triangles,
    isTriangleFree: triangles.length === 0,
    degrees,
    degreeSumWitness,
  };
}
