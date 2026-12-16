'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LABEL_SIZE, type GraphData } from '@/lib/graph';

/**
 * Every article as a labelled bubble, joined to the entries it lists as related.
 * Labels sit inside the bubbles on a solid background, so they stay readable over the lines.
 * Hover or focus a bubble to trace its connections; click to read.
 */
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
        <span className="text-xs text-faint">
          {graph.nodes.length} entries · {graph.edges.length} links
        </span>
      </div>
      {/* On small screens the map keeps a readable size and scrolls sideways. */}
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${graph.width} ${graph.height}`}
          className="h-auto w-full min-w-[860px]"
          role="img"
          aria-label="A map of how MetaWiki's articles connect to one another"
        >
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
                  strokeWidth={on ? 2.5 : 1.2}
                  opacity={hover === null || on ? 0.85 : 0.12}
                />
              );
            })}
          </g>
          {graph.nodes.map((n, i) => {
            const active = hover === i;
            const dim = hover !== null && !linked.has(i);
            const go = () => router.push(`/wiki/${n.slug}`);
            return (
              <g
                key={n.slug}
                transform={`translate(${n.x - n.w / 2} ${n.y - n.h / 2})`}
                className="cursor-pointer outline-none"
                opacity={dim ? 0.3 : 1}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onClick={go}
                onKeyDown={(e) => e.key === 'Enter' && go()}
                tabIndex={0}
                role="link"
                aria-label={n.title}
              >
                {active && <rect x={-5} y={-5} width={n.w + 10} height={n.h + 10} rx={(n.h + 10) / 2} fill={n.color} opacity={0.25} />}
                <rect
                  width={n.w}
                  height={n.h}
                  rx={n.h / 2}
                  fill="var(--mw-bg)"
                  stroke={n.color}
                  strokeWidth={active ? 2.5 : 1.5}
                />
                <rect width={n.w} height={n.h} rx={n.h / 2} fill={n.color} opacity={active ? 0.28 : 0.14} />
                <circle cx={17} cy={n.h / 2} r={6} fill={n.color} />
                <text x={31} y={n.h / 2} dominantBaseline="central" fontSize={LABEL_SIZE} fontWeight={600} fill="var(--mw-ink)">
                  {n.title}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
