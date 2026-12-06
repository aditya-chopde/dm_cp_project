'use client';

import * as React from 'react';
import {
  analyzeMapping,
  type MappingDiagnostic,
} from '@/lib/math/ontoFunctions';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export interface BipartiteMappingEditorProps {
  n: number;
  m: number;
  edges: Array<[number, number]>;
  onChangeEdges: (next: Array<[number, number]>) => void;
}

export function BipartiteMappingEditor({
  n,
  m,
  edges,
  onChangeEdges,
}: BipartiteMappingEditorProps) {
  const [selectedDomain, setSelectedDomain] = React.useState<number | null>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const [dragEnd, setDragEnd] = React.useState<{ x: number; y: number } | null>(null);

  const diag: MappingDiagnostic = React.useMemo(
    () => analyzeMapping(n, m, edges),
    [n, m, edges]
  );

  const svgH = Math.max(n, m) * 44 + 40;
  const domainY = (idx1: number) => 28 + (idx1 - 1) * 42;
  const codomainY = (idx1: number) => 28 + (idx1 - 1) * 42;

  const toggleEdge = (d: number, c: number) => {
    const exists = edges.some(([ed, ec]) => ed === d && ec === c);
    if (exists) {
      onChangeEdges(edges.filter(([ed, ec]) => !(ed === d && ec === c)));
    } else {
      onChangeEdges([...edges, [d, c]]);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (selectedDomain === null || !dragEnd || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 360 / rect.width;
    const scaleY = svgH / rect.height;
    setDragEnd({
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    });
  };

  const handlePointerUp = () => {
    setDragEnd(null);
  };

  const randomFunction = () => {
    const next: Array<[number, number]> = [];
    for (let d = 1; d <= n; d++) {
      next.push([d, Math.floor(Math.random() * m) + 1]);
    }
    onChangeEdges(next);
  };

  const randomSurjection = () => {
    if (n < m) {
      randomFunction();
      return;
    }
    const targets = Array.from({ length: m }, (_, i) => i + 1);
    while (targets.length < n) {
      targets.push(Math.floor(Math.random() * m) + 1);
    }
    for (let i = targets.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = targets[i]!;
      targets[i] = targets[j]!;
      targets[j] = tmp;
    }
    onChangeEdges(targets.map((c, i) => [i + 1, c]));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-text-muted">
          Drag or click a domain node <span className="font-mono">a_i</span>, then click a codomain node <span className="font-mono">b_j</span> to add or remove an arrow.
        </p>
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="outline" onClick={randomFunction}>Random function</Button>
          {n >= m ? (
            <Button size="sm" variant="outline" onClick={randomSurjection}>Random onto</Button>
          ) : null}
          <Button size="sm" variant="ghost" onClick={() => onChangeEdges([])}>Clear</Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-md border border-border bg-bg p-3 lg:col-span-7 overflow-x-auto">
          <svg
            ref={svgRef}
            viewBox={`0 0 360 ${svgH}`}
            style={{ minWidth: '300px' }}
            className="h-auto w-full select-none"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            role="img"
            aria-label={`Bipartite mapping diagram with ${n} domain elements and ${m} codomain elements`}
          >
            <defs>
              <marker id="onto-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                <polygon points="0 0, 8 3.5, 0 7" fill="#38bdf8" />
              </marker>
            </defs>

            {edges.map(([d, c], idx) => (
              <line
                key={`${d}-${c}-${idx}`}
                x1={92}
                y1={domainY(d)}
                x2={262}
                y2={codomainY(c)}
                stroke="#38bdf8"
                strokeWidth={2}
                markerEnd="url(#onto-arrow)"
              />
            ))}

            {selectedDomain !== null && dragEnd ? (
              <line
                x1={92}
                y1={domainY(selectedDomain)}
                x2={dragEnd.x}
                y2={dragEnd.y}
                stroke="#7c83ff"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
            ) : null}

            {Array.from({ length: n }, (_, i) => i + 1).map((d) => {
              const bad =
                diag.unmappedDomainElements.includes(d) ||
                diag.multiMappedDomainElements.includes(d);
              const selected = selectedDomain === d;
              return (
                <g
                  key={`d-${d}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Domain element a${d}`}
                  onPointerDown={() => {
                    setSelectedDomain(d);
                    setDragEnd({ x: 92, y: domainY(d) });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDomain(d);
                    }
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    cx={74}
                    cy={domainY(d)}
                    r={16}
                    fill={selected ? '#7c83ff' : bad ? 'rgba(248,113,113,0.2)' : '#1a2230'}
                    stroke={selected ? '#e6edf3' : bad ? '#f87171' : '#7c83ff'}
                    strokeWidth={1.8}
                  />
                  <text x={74} y={domainY(d) + 4} textAnchor="middle" fill="#e6edf3" className="font-mono text-xs">
                    a{d}
                  </text>
                </g>
              );
            })}

            {Array.from({ length: m }, (_, i) => i + 1).map((c) => {
              const uncovered = diag.uncoveredCodomainElements.includes(c);
              return (
                <g
                  key={`c-${c}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Codomain element b${c}`}
                  onPointerUp={() => {
                    if (selectedDomain !== null) {
                      toggleEdge(selectedDomain, c);
                      setSelectedDomain(null);
                      setDragEnd(null);
                    }
                  }}
                  onClick={() => {
                    if (selectedDomain !== null) {
                      toggleEdge(selectedDomain, c);
                      setSelectedDomain(null);
                      setDragEnd(null);
                    }
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && selectedDomain !== null) {
                      e.preventDefault();
                      toggleEdge(selectedDomain, c);
                      setSelectedDomain(null);
                    }
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    cx={286}
                    cy={codomainY(c)}
                    r={16}
                    fill={uncovered ? 'rgba(251,191,36,0.14)' : 'rgba(52,211,153,0.15)'}
                    stroke={uncovered ? '#fbbf24' : '#34d399'}
                    strokeWidth={1.8}
                  />
                  <text x={286} y={codomainY(c) + 4} textAnchor="middle" fill="#e6edf3" className="font-mono text-xs">
                    b{c}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-2 rounded-md border border-border bg-bg p-3.5 text-xs lg:col-span-5">
          <p className="font-mono uppercase tracking-wider text-text-subtle">Live Property Diagnostics</p>
          {[
            { label: 'Function', ok: diag.isFunction, failText: diag.unmappedDomainElements.length > 0 ? `Unmapped domain: ${diag.unmappedDomainElements.map((d) => `a${d}`).join(', ')}` : `Multiple outputs from: ${diag.multiMappedDomainElements.map((d) => `a${d}`).join(', ')}` },
            { label: 'Injective (1-to-1)', ok: diag.isInjective, failText: !diag.isFunction ? 'Requires a valid function first.' : `Collision at ${diag.collidingCodomainElements.map((c) => `b${c.codomain} (${c.domainSources.map((d) => `a${d}`).join(',')})`).join('; ')}` },
            { label: 'Surjective (onto)', ok: diag.isSurjective, failText: !diag.isFunction ? 'Requires a valid function first.' : `Missed codomain: ${diag.uncoveredCodomainElements.map((c) => `b${c}`).join(', ')}` },
            { label: 'Bijective', ok: diag.isBijective, failText: 'Must be both injective and surjective.' },
          ].map((row) => (
            <div key={row.label} className={cn('rounded-sm border p-2.5', row.ok ? 'border-verdict-guaranteed/45 bg-verdict-guaranteed-soft' : 'border-border bg-surface')}>
              <div className="flex items-center justify-between font-medium">
                <span className="text-text">{row.label}</span>
                <span className={row.ok ? 'font-mono text-verdict-guaranteed' : 'font-mono text-text-subtle'}>
                  {row.ok ? 'YES' : 'NO'}
                </span>
              </div>
              {!row.ok ? <p className="mt-1 text-text-muted">{row.failText}</p> : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
