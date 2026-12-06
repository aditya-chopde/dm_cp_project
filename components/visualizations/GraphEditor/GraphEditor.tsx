'use client';

import * as React from 'react';
import type { EdgeColor } from '@/lib/math/ramsey';
import type { UndirectedEdge } from '@/lib/math/mantel';
import { cn } from '@/lib/utils';

export interface GraphEditorProps {
  n: number;
  mode: 'ramsey' | 'simple';
  // Ramsey mode props
  ramseyColors?: EdgeColor[];
  onCycleRamseyEdge?: (edgeIndex: number) => void;
  // Simple graph mode props
  edges?: UndirectedEdge[];
  onToggleSimpleEdge?: (u: number, v: number) => void;
  // Highlighting
  highlightedEdgeKeys?: Set<string>;
  highlightedVertices?: Set<number>;
  vertexPartitions?: number[]; // optional part index per vertex for color-coding parts
  ariaLabel?: string;
}

const PART_COLORS = ['#7c83ff', '#38bdf8', '#34d399', '#fbbf24', '#f87171', '#a78bfa'];

export function GraphEditor({
  n,
  mode,
  ramseyColors = [],
  onCycleRamseyEdge,
  edges = [],
  onToggleSimpleEdge,
  highlightedEdgeKeys,
  highlightedVertices,
  vertexPartitions,
  ariaLabel = 'Interactive graph editor',
}: GraphEditorProps) {
  const [selectedVertex, setSelectedVertex] = React.useState<number | null>(null);

  React.useEffect(() => {
    setSelectedVertex(null);
  }, [n, mode]);

  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 124;

  const coords = React.useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
        return {
          x: cx + radius * Math.cos(angle),
          y: cy + radius * Math.sin(angle),
        };
      }),
    [n, cx, cy, radius]
  );

  const edgeSet = React.useMemo(() => {
    const s = new Set<string>();
    for (const e of edges) {
      const a = Math.min(e.u, e.v);
      const b = Math.max(e.u, e.v);
      s.add(`${a}-${b}`);
    }
    return s;
  }, [edges]);

  const handleVertexClick = (v: number) => {
    if (mode !== 'simple' || !onToggleSimpleEdge) return;
    if (selectedVertex === null) {
      setSelectedVertex(v);
    } else if (selectedVertex === v) {
      setSelectedVertex(null);
    } else {
      onToggleSimpleEdge(selectedVertex, v);
      setSelectedVertex(null);
    }
  };

  // Build list of complete pairs for Ramsey mode
  const allPairs = React.useMemo(() => {
    const list: Array<{ index: number; u: number; v: number }> = [];
    let idx = 0;
    for (let u = 0; u < n; u++) {
      for (let v = u + 1; v < n; v++) {
        list.push({ index: idx++, u, v });
      }
    }
    return list;
  }, [n]);

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="mx-auto block h-auto w-full max-w-[360px] select-none"
          role="img"
          aria-label={ariaLabel}
        >
          {mode === 'ramsey'
            ? allPairs.map(({ index, u, v }) => {
                const p1 = coords[u]!;
                const p2 = coords[v]!;
                const color = ramseyColors[index] ?? 'uncolored';
                const key = `${u}-${v}`;
                const isTri = highlightedEdgeKeys?.has(key) ?? false;

                const stroke =
                  color === 'red'
                    ? '#f87171'
                    : color === 'blue'
                      ? '#38bdf8'
                      : '#37455c';

                return (
                  <g
                    key={key}
                    role={onCycleRamseyEdge ? 'button' : undefined}
                    tabIndex={onCycleRamseyEdge ? 0 : undefined}
                    aria-label={`Edge ${u + 1}-${v + 1}: ${color}`}
                    onClick={
                      onCycleRamseyEdge
                        ? () => onCycleRamseyEdge(index)
                        : undefined
                    }
                    onKeyDown={
                      onCycleRamseyEdge
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onCycleRamseyEdge(index);
                            }
                          }
                        : undefined
                    }
                    className={onCycleRamseyEdge ? 'cursor-pointer' : undefined}
                  >
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke="transparent"
                      strokeWidth={12}
                    />
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={stroke}
                      strokeWidth={isTri ? 4 : color === 'uncolored' ? 1.25 : 2.25}
                      strokeDasharray={
                        color === 'blue'
                          ? '6 3'
                          : color === 'uncolored'
                            ? '2 3'
                            : undefined
                      }
                      opacity={color === 'uncolored' ? 0.5 : 1}
                    />
                  </g>
                );
              })
            : edges.map(({ u, v }) => {
                const a = Math.min(u, v);
                const b = Math.max(u, v);
                const p1 = coords[a]!;
                const p2 = coords[b]!;
                const key = `${a}-${b}`;
                const isHighlighted = highlightedEdgeKeys?.has(key) ?? false;
                if (!edgeSet.has(key)) return null;

                return (
                  <g
                    key={key}
                    role={onToggleSimpleEdge ? 'button' : undefined}
                    tabIndex={onToggleSimpleEdge ? 0 : undefined}
                    aria-label={`Remove edge ${a + 1}-${b + 1}`}
                    onClick={
                      onToggleSimpleEdge
                        ? () => onToggleSimpleEdge(a, b)
                        : undefined
                    }
                    onKeyDown={
                      onToggleSimpleEdge
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onToggleSimpleEdge(a, b);
                            }
                          }
                        : undefined
                    }
                    className={onToggleSimpleEdge ? 'cursor-pointer' : undefined}
                  >
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke="transparent"
                      strokeWidth={12}
                    />
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={isHighlighted ? '#f87171' : '#38bdf8'}
                      strokeWidth={isHighlighted ? 3.5 : 2}
                    />
                  </g>
                );
              })}

          {coords.map((pos, v) => {
            const isSel = selectedVertex === v;
            const isHi = highlightedVertices?.has(v) ?? false;
            const part = vertexPartitions?.[v];
            const partColor =
              part !== undefined ? PART_COLORS[part % PART_COLORS.length]! : '#7c83ff';

            return (
              <g
                key={v}
                role={mode === 'simple' && onToggleSimpleEdge ? 'button' : undefined}
                tabIndex={mode === 'simple' && onToggleSimpleEdge ? 0 : undefined}
                aria-label={`Vertex ${v + 1}${isSel ? ' selected' : ''}`}
                onClick={() => handleVertexClick(v)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleVertexClick(v);
                  }
                }}
                className={cn(
                  mode === 'simple' && onToggleSimpleEdge && 'cursor-pointer'
                )}
              >
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={15}
                  fill={isSel ? '#7c83ff' : isHi ? 'rgba(248,113,113,0.28)' : '#131922'}
                  stroke={isSel ? '#e6edf3' : isHi ? '#f87171' : partColor}
                  strokeWidth={isSel || isHi ? 2.4 : 1.8}
                />
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  fill="#e6edf3"
                  className="font-mono text-xs font-medium"
                >
                  {v + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
