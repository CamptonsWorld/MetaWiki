import type { ArticleMeta } from '@/lib/content';
import { spectrumColor } from '@/lib/hawkins';

export type GraphNode = { slug: string; title: string; type: string; color: string; x: number; y: number; degree: number };
export type GraphData = { nodes: GraphNode[]; edges: [number, number][]; width: number; height: number };

/** Lays out the "related" links between articles with a small deterministic force simulation, run at build time. */
export function buildGraph(articles: ArticleMeta[], width = 1100, height = 640): GraphData {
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
      // gentle pull to the centre keeps unconnected entries on screen
      p.dx -= p.x * 0.02;
      p.dy -= p.y * 0.02;
      const d = Math.max(0.01, Math.hypot(p.dx, p.dy));
      p.x += (p.dx / d) * Math.min(d, temp);
      p.y += (p.dy / d) * Math.min(d, temp);
    }
    temp = Math.max(1, temp * 0.985);
  }

  const xs = pos.map((p) => p.x);
  const ys = pos.map((p) => p.y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // Leave room at the sides for labels, which are centred under each star.
  const padX = 150;
  const padY = 50;
  const sx = (width - padX * 2) / Math.max(1, maxX - minX);
  const sy = (height - padY * 2 - 20) / Math.max(1, maxY - minY);
  const degree = articles.map((_, i) => edges.filter(([a, b]) => a === i || b === i).length);

  return {
    width,
    height,
    edges,
    nodes: articles.map((a, i) => ({
      slug: a.slug,
      title: a.title,
      type: a.type,
      color: spectrumColor(a.spectrum),
      x: Math.round(padX + (pos[i].x - minX) * sx),
      y: Math.round(padY + (pos[i].y - minY) * sy),
      degree: degree[i],
    })),
  };
}
