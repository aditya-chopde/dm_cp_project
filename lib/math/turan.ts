import type { ValidationResult } from '@/lib/types/trace';
import { validateInt } from './core';
import {
  GRAPH_EDITOR_LIMITS,
  normalizeUndirectedEdges,
  type UndirectedEdge,
} from './mantel';

export interface TuranGraphData {
  n: number;
  r: number; // forbidden clique size K_r
  partsCount: number; // r - 1
  parts: number[][]; // balanced vertex partitions
  partSizes: number[];
  edges: UndirectedEdge[];
  exactEdgeCount: number; // exact integer sum over parts
  approxUpperBound: number; // (1 - 1/(r-1)) * n^2 / 2
}

export interface TuranAnalysis {
  turan: TuranGraphData;
  userEdgeCount: number;
  cliquesFound: number[][]; // list of r-cliques in user's graph
  isKrFree: boolean;
  exceedsTuranBound: boolean;
}

export function validateTuranParams(
  n: number,
  r: number,
  maxN: number = GRAPH_EDITOR_LIMITS.maxVertices
): ValidationResult<{ n: number; r: number }> {
  const nCheck = validateInt(n, 'Vertices (n)', 3, maxN);
  if (!nCheck.ok) return { ok: false, error: nCheck.error };

  const rCheck = validateInt(r, 'Forbidden clique size (r)', 3, n);
  if (!rCheck.ok) return { ok: false, error: rCheck.error };

  return { ok: true, value: { n, r } };
}

/**
 * Builds the Turan graph T(n, r - 1): partitions n vertices into r - 1 parts
 * whose sizes differ by at most 1, and joins all pairs in different parts.
 * Edge count is computed exactly by summing |V_i| * |V_j| for i < j.
 */
export function buildTuranGraph(
  n: number,
  r: number,
  maxN: number = GRAPH_EDITOR_LIMITS.maxVertices
): TuranGraphData {
  const valid = validateTuranParams(n, r, maxN);
  if (!valid.ok) throw new RangeError(valid.error);

  const partsCount = r - 1;
  const baseSize = Math.floor(n / partsCount);
  const remainder = n % partsCount;

  const parts: number[][] = [];
  const partSizes: number[] = [];
  let cursor = 0;

  for (let p = 0; p < partsCount; p++) {
    const size = p < remainder ? baseSize + 1 : baseSize;
    partSizes.push(size);
    const verts: number[] = [];
    for (let k = 0; k < size; k++) {
      verts.push(cursor++);
    }
    parts.push(verts);
  }

  // Exact edge count summed over distinct part pairs (never float-approximated)
  let exactEdgeCount = 0;
  for (let i = 0; i < partsCount; i++) {
    for (let j = i + 1; j < partsCount; j++) {
      exactEdgeCount += partSizes[i]! * partSizes[j]!;
    }
  }

  const edges: UndirectedEdge[] = [];
  if (n <= GRAPH_EDITOR_LIMITS.maxVertices) {
    for (let i = 0; i < partsCount; i++) {
      for (let j = i + 1; j < partsCount; j++) {
        for (const u of parts[i]!) {
          for (const v of parts[j]!) {
            edges.push({ u, v });
          }
        }
      }
    }
  }

  const approxUpperBound = ((1 - 1 / (r - 1)) * (n * n)) / 2;

  return {
    n,
    r,
    partsCount,
    parts,
    partSizes,
    edges,
    exactEdgeCount,
    approxUpperBound,
  };
}

export function findCliquesOfSize(
  n: number,
  rawEdges: ReadonlyArray<UndirectedEdge>,
  r: number
): number[][] {
  const edges = normalizeUndirectedEdges(n, rawEdges);
  const adj: boolean[][] = Array.from({ length: n }, () =>
    new Array<boolean>(n).fill(false)
  );
  for (const { u, v } of edges) {
    adj[u]![v] = true;
    adj[v]![u] = true;
  }

  const cliques: number[][] = [];
  const current: number[] = [];

  function backtrack(start: number) {
    if (current.length === r) {
      cliques.push(current.slice());
      return;
    }
    const needed = r - current.length;
    for (let v = start; v <= n - needed; v++) {
      let connectedToAll = true;
      for (const u of current) {
        if (!adj[u]![v]) {
          connectedToAll = false;
          break;
        }
      }
      if (connectedToAll) {
        current.push(v);
        backtrack(v + 1);
        current.pop();
      }
    }
  }

  backtrack(0);
  return cliques;
}

export function analyzeTuranGraph(
  n: number,
  r: number,
  rawEdges: ReadonlyArray<UndirectedEdge>
): TuranAnalysis {
  const valid = validateTuranParams(n, r, GRAPH_EDITOR_LIMITS.maxVertices);
  if (!valid.ok) throw new RangeError(valid.error);

  const turan = buildTuranGraph(n, r, GRAPH_EDITOR_LIMITS.maxVertices);
  const edges = normalizeUndirectedEdges(n, rawEdges);
  const cliquesFound = findCliquesOfSize(n, edges, r);

  return {
    turan,
    userEdgeCount: edges.length,
    cliquesFound,
    isKrFree: cliquesFound.length === 0,
    exceedsTuranBound: edges.length > turan.exactEdgeCount,
  };
}

/**
 * Brute-force maximal Kr-free edge count for small n <= 7 (for test verification).
 */
export function bruteForceMaxKrFreeEdges(n: number, r: number): number {
  const valid = validateInt(n, 'n', 3, 7);
  if (!valid.ok) throw new RangeError(valid.error);
  const allEdges: UndirectedEdge[] = [];
  for (let u = 0; u < n; u++) {
    for (let v = u + 1; v < n; v++) {
      allEdges.push({ u, v });
    }
  }
  const m = allEdges.length;
  let best = 0;
  const totalMasks = 1 << m;
  for (let mask = 0; mask < totalMasks; mask++) {
    let pop = 0;
    for (let b = 0; b < m; b++) {
      if (mask & (1 << b)) pop++;
    }
    if (pop <= best) continue;
    const subEdges: UndirectedEdge[] = [];
    for (let b = 0; b < m; b++) {
      if (mask & (1 << b)) subEdges.push(allEdges[b]!);
    }
    if (findCliquesOfSize(n, subEdges, r).length === 0) {
      best = pop;
    }
  }
  return best;
}
