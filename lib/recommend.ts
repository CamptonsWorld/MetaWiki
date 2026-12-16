import type { ArticleMeta } from '@/lib/content';

/**
 * Suggests what to read next from the reader's own history (kept in their browser):
 * entries linked from what they read, then shared traditions, then the same kind of entry.
 * With no history yet, it shows the editors' picks.
 */
export function recommend(articles: ArticleMeta[], history: string[], picks: string[], count: number): { list: ArticleMeta[]; personal: boolean } {
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const read = history.map((s) => bySlug.get(s)).filter((a): a is ArticleMeta => Boolean(a));
  if (read.length === 0) {
    return { list: picks.map((s) => bySlug.get(s)).filter((a): a is ArticleMeta => Boolean(a)).slice(0, count), personal: false };
  }
  const seen = new Set(history);
  const scores = new Map<string, number>();
  read.slice(0, 10).forEach((r, recency) => {
    const weight = 1 / (1 + recency * 0.3);
    for (const a of articles) {
      if (seen.has(a.slug)) continue;
      let s = 0;
      if (r.related.includes(a.slug)) s += 3;
      if (a.related.includes(r.slug)) s += 2;
      s += a.traditions.filter((t) => r.traditions.includes(t)).length;
      if (a.type === r.type) s += 0.5;
      if (s > 0) scores.set(a.slug, (scores.get(a.slug) ?? 0) + s * weight);
    }
  });
  const ranked = [...scores.entries()].sort((a, b) => b[1] - a[1]).map(([s]) => bySlug.get(s)!);
  for (const p of picks) if (ranked.length < count && !seen.has(p) && !ranked.some((a) => a.slug === p)) ranked.push(bySlug.get(p)!);
  return { list: ranked.filter(Boolean).slice(0, count), personal: true };
}
