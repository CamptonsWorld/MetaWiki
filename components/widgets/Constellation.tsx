'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { GraphData } from '@/lib/graph';

/** Every article as a star, joined to the entries it lists as related. Hover to trace connections; click to read. */
export default function Constellation({ graph }: { graph: GraphData }) {
  const router = useRouter();
  const [hover, setHover] = useState<number | null>(null);
  const linked = new Set<number>();
  if (hover !== null) {
    linked.add(hover);
    for (const [a, b] of graph.edges) {
      if (a === hover) linked.add(b);
      if (b === hover) linked.add(a);
    }
  }
  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between px-5 pt-4">
        <span className="eyebrow">Concept constellation</span>
        <span className="text-xs text-faint">{graph.nodes.length} entries · {graph.edges.length} links</span>
      </div>
      <svg viewBox={`0 0 ${graph.width} ${graph.height}`} className="h-auto w-full" role="img" aria-label="A map of how MetaWiki's articles connect to one another">
        <g>
          {graph.edges.map(([a, b], i) => {
            const on = hover !== null && (a === hover || b === hover);
            return (
              <line
                key={i}
                x1={graph.nodes[a].x}
                y1={graph.nodes[a].y}
                x2={graph.nodes[b].x}
                y2={graph.nodes[b].y}
                stroke={on ? graph.nodes[hover!].color : 'var(--mw-line-strong)'}
                strokeWidth={on ? 2 : 1}
                opacity={hover === null || on ? 0.9 : 0.15}
              />
            );
          })}
        </g>
        {graph.nodes.map((n, i) => {
          const dim = hover !== null && !linked.has(i);
          const r = 6 + Math.min(n.degree, 8) * 1.2;
          return (
            <g
              key={n.slug}
              transform={`translate(${n.x} ${n.y})`}
              className="cursor-pointer"
              opacity={dim ? 0.25 : 1}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={() => router.push(`/wiki/${n.slug}`)}
              onKeyDown={(e) => e.key === 'Enter' && router.push(`/wiki/${n.slug}`)}
              tabIndex={0}
              role="link"
              aria-label={n.title}
            >
              <circle r={r + 8} fill={n.color} opacity={0.15} />
              <circle r={r} fill={n.color} />
              <text y={r + 16} textAnchor="middle" fontSize={hover === i ? 17 : 14} fontWeight={hover === i ? 700 : 500} fill="var(--mw-ink)" style={{ paintOrder: 'stroke', stroke: 'var(--mw-bg)', strokeWidth: 4 }}>
                {n.title}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
