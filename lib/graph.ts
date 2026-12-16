import type { ArticleMeta } from '@/lib/content';
import { spectrumColor } from '@/lib/hawkins';

/** A node is drawn as a labelled pill: x and y are its centre, w and h its size. */
export type GraphNode = { slug: string; title: string; type: string; color: string; x: number; y: number; w: number; h: number; degree: number };
export type GraphData = { nodes: GraphNode[]; edges: [number, number][]; width: number; height: number };

/** Lays out the "related" links between articles with a small deterministic force simulation, run at build time. */
export const LABEL_SIZE = 15;
const PILL_H = 34;
/** A generous estimate of a label's width in the site font, so pills never clip their text. */
function pillWidth(title: string): number {
  let w = 0;
  for (const ch of title) w += /[ilIj.,'’()]/.test(ch) ? 4.4 : /[mwMW]/.test(ch) ? 12.6 : /[A-Z]/.test(ch) ? 10.2 : 8.4;
  return Math.round(w * (LABEL_SIZE / 15) + 40);
}

/** Pushes overlapping pills apart until every label is readable, keeping them inside the frame. */
function separate(nodes: GraphNode[], width: number, height: number, gap = 12) {
  const pad = 14;
  const clamp = (n: GraphNode) => {
    n.x = Math.min(width - pad - n.w / 2, Math.max(pad + n.w / 2, n.x));
    n.y = Math.min(height - pad - n.h / 2, Math.max(pad + n.h / 2, n.y));
  };
  for (let it = 0; it < 600; it++) {
    let moved = false;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const ox = (a.w + b.w) / 2 + gap - Math.abs(a.x - b.x);
        const oy = (a.h + b.h) / 2 + gap - Math.abs(a.y - b.y);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        // Move along the axis that needs the smaller push; vertical moves are cheaper for wide pills.
        if (ox < oy * 2.2) {
          const dir = a.x === b.x ? (i % 2 ? 1 : -1) : Math.sign(a.x - b.x);
          a.x += (dir * ox) / 2;
          b.x -= (dir * ox) / 2;
        } else {
          const dir = a.y === b.y ? (i % 2 ? 1 : -1) : Math.sign(a.y - b.y);
          a.y += (dir * oy) / 2;
          b.y -= (dir * oy) / 2;
        }
        clamp(a);
        clamp(b);
      }
    }
    if (!moved) break;
  }
  for (const n of nodes) {
    n.x = Math.round(n.x);
    n.y = Math.round(n.y);
  }
}

export function buildGraph(articles: ArticleMeta[], width = 1100, height = 620): GraphData {
  const index = new Map(articles.map((a, i) => [a.slug, i]));
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  for (const a of articles) {
    for (const r of a.related) {
      const i = index.get(a.slug)!;
      const j = index.get(r);
      if (j === undefined || i === j) continue;
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push([i, j]);
    }
  }
  const order = [...articles].sort((a, b) => a.type.localeCompare(b.type) || a.slug.localeCompare(b.slug));
  const pos = articles.map((a) => {
    const k = order.indexOf(a);
    const angle = (k / articles.length) * Math.PI * 2;
    return { x: Math.cos(angle) * 250, y: Math.sin(angle) * 180, dx: 0, dy: 0 };
  });

  const area = width * height;
  const k = Math.sqrt(area / Math.max(1, articles.length)) * 0.7;
  let temp = 60;
  for (let it = 0; it < 400; it++) {
    for (const p of pos) {
      p.dx = 0;
      p.dy = 0;
    }
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        const dx = pos[i].x - pos[j].x;
        const dy = pos[i].y - pos[j].y;
        const d = Math.max(0.01, Math.hypot(dx, dy));
        const f = (k * k) / d;
        pos[i].dx += (dx / d) * f;
        pos[i].dy += (dy / d) * f;
        pos[j].dx -= (dx / d) * f;
        pos[j].dy -= (dy / d) * f;
      }
    }
    for (const [i, j] of edges) {
      const dx = pos[i].x - pos[j].x;
      const dy = pos[i].y - pos[j].y;
      const d = Math.max(0.01, Math.hypot(dx, dy));
      const f = (d * d) / k;
      pos[i].dx -= (dx / d) * f;
      pos[i].dy -= (dy / d) * f;
      pos[j].dx += (dx / d) * f;
      pos[j].dy += (dy / d) * f;
    }
    for (const p of pos) {
      // a firm pull to the centre keeps loosely connected entries from drifting to the edge
      p.dx -= p.x * 0.06;
      p.dy -= p.y * 0.06;
      const d = Math.max(0.01, Math.hypot(p.dx, p.dy));
      p.x += (p.dx / d) * Math.min(d, temp);
      p.y += (p.dy / d) * Math.min(d, temp);
    }
    temp = Math.max(1, temp * 0.985);
  }

  // Turn the layout so its longest direction runs across the wide frame, which spreads the bubbles out.
  const mx = pos.reduce((n, p) => n + p.x, 0) / pos.length;
  const my = pos.reduce((n, p) => n + p.y, 0) / pos.length;
  let cxx = 0;
  let cyy = 0;
  let cxy = 0;
  for (const p of pos) {
    cxx += (p.x - mx) ** 2;
    cyy += (p.y - my) ** 2;
    cxy += (p.x - mx) * (p.y - my);
  }
  const theta = -0.5 * Math.atan2(2 * cxy, cxx - cyy);
  for (const p of pos) {
    const x = p.x - mx;
    const y = p.y - my;
    p.x = x * Math.cos(theta) - y * Math.sin(theta);
    p.y = x * Math.sin(theta) + y * Math.cos(theta);
  }

  const xs = pos.map((p) => p.x);
  const ys = pos.map((p) => p.y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // Leave room at the sides for the widest pills.
  const padX = 170;
  const padY = 40;
  const sx = (width - padX * 2) / Math.max(1, maxX - minX);
  const sy = (height - padY * 2) / Math.max(1, maxY - minY);
  const degree = articles.map((_, i) => edges.filter(([a, b]) => a === i || b === i).length);

  const nodes: GraphNode[] = articles.map((a, i) => ({
    slug: a.slug,
    title: a.title,
    type: a.type,
    color: spectrumColor(a.spectrum),
    x: padX + (pos[i].x - minX) * sx,
    y: padY + (pos[i].y - minY) * sy,
    w: pillWidth(a.title),
    h: PILL_H,
    degree: degree[i],
  }));
  separate(nodes, width, height);
  return { width, height, edges, nodes };
}
