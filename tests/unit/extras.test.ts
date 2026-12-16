import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOGOS } from '@/components/brand/logos';
import { getArticles, getGlossary, loadWikiImages, toMeta } from '@/lib/content';
import { getCollections, getForumSeed, getPaths, getPractices, getTeachings } from '@/lib/content/extras';
import { buildGraph } from '@/lib/graph';
import { HAWKINS_LEVELS, levelFor, spectrumPosition } from '@/lib/hawkins';
import { streak } from '@/lib/practice';
import { recommend } from '@/lib/recommend';

const slugs = new Set(getArticles().map((a) => a.slug));

describe('curated content', () => {
  it('leading titles and editor picks are real articles', () => {
    const { leading, picks } = getCollections();
    for (const s of [...leading, ...picks]) expect(slugs, s).toContain(s);
  });

  it('teachings and practices link only to real articles', () => {
    for (const t of getTeachings()) if (t.article) expect(slugs, t.article).toContain(t.article);
    for (const p of getPractices()) if (p.article) expect(slugs, p.article).toContain(p.article);
  });

  it('practice ids are unique', () => {
    const ids = getPractices().map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('learning paths use real articles and valid quiz answers', () => {
    for (const p of getPaths()) {
      for (const s of p.steps) expect(slugs, `${p.id} → ${s.slug}`).toContain(s.slug);
      for (const q of p.quiz) expect(q.answer).toBeLessThan(q.options.length);
    }
  });

  it('forum threads use known categories and unique ids', () => {
    const { categories, threads } = getForumSeed();
    const cats = new Set(categories.map((c) => c.id));
    for (const t of threads) expect(cats, t.id).toContain(t.category);
    expect(new Set(threads.map((t) => t.id)).size).toBe(threads.length);
  });

  it('glossary terms for the science articles exist', () => {
    const ids = new Set(getGlossary().map((g) => g.id));
    for (const id of ['qualia', 'default-mode-network', 'phi', 'applied-kinesiology']) expect(ids).toContain(id);
  });
});

describe('spectrum', () => {
  it('maps calibrations to levels', () => {
    expect(levelFor(20).name).toBe('Shame');
    expect(levelFor(199).name).toBe('Pride');
    expect(levelFor(200).name).toBe('Courage');
    expect(levelFor(999).name).toBe('Enlightenment');
  });

  it('places levels evenly from 0 to 1', () => {
    expect(spectrumPosition(20)).toBe(0);
    expect(spectrumPosition(700)).toBe(1);
    expect(spectrumPosition(400)).toBeCloseTo(12 / 16);
    expect(HAWKINS_LEVELS).toHaveLength(17);
  });

  it('every placed article sits on the scale and science entries are placed by theme', () => {
    for (const a of getArticles()) if (a.spectrum) expect(a.spectrum).toBeGreaterThanOrEqual(20);
    expect(getArticles().find((a) => a.slug === 'david-r-hawkins')?.spectrum).toBeUndefined();
  });
});

describe('recommendations', () => {
  const metas = getArticles().map(toMeta);
  const picks = getCollections().picks;

  it('falls back to editor picks with no history', () => {
    const r = recommend(metas, [], picks, 4);
    expect(r.personal).toBe(false);
    expect(r.list.map((a) => a.slug)).toEqual(picks.slice(0, 4));
  });

  it('suggests related, unread entries after reading', () => {
    const r = recommend(metas, ['hard-problem-of-consciousness'], picks, 4);
    expect(r.personal).toBe(true);
    expect(r.list.map((a) => a.slug)).not.toContain('hard-problem-of-consciousness');
    expect(r.list.map((a) => a.slug)).toContain('neural-correlates-of-consciousness');
  });
});

describe('practice streaks', () => {
  it('counts consecutive days, allowing today to be pending', () => {
    const log = { '2026-12-13': ['a'], '2026-12-14': ['a'], '2026-12-15': ['b'] };
    expect(streak(log, '2026-12-15')).toBe(3);
    expect(streak(log, '2026-12-16')).toBe(3);
    expect(streak(log, '2026-12-18')).toBe(0);
    expect(streak({}, '2026-12-16')).toBe(0);
  });
});

describe('brand and graph', () => {
  it('has exactly fifty logo concepts with unique ids', () => {
    expect(LOGOS).toHaveLength(50);
    expect(new Set(LOGOS.map((l) => l.id)).size).toBe(50);
  });

  it('lays out the concept graph inside its box, with no bubble covering another', () => {
    const g = buildGraph(getArticles().map(toMeta));
    expect(g.nodes).toHaveLength(getArticles().length);
    for (const n of g.nodes) {
      expect(n.x - n.w / 2).toBeGreaterThanOrEqual(0);
      expect(n.x + n.w / 2).toBeLessThanOrEqual(g.width);
      expect(n.y - n.h / 2).toBeGreaterThanOrEqual(0);
      expect(n.y + n.h / 2).toBeLessThanOrEqual(g.height);
    }
    for (let i = 0; i < g.nodes.length; i++) {
      for (let j = i + 1; j < g.nodes.length; j++) {
        const a = g.nodes[i];
        const b = g.nodes[j];
        const overlap = Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;
        expect(overlap, `${a.title} overlaps ${b.title}`).toBe(false);
      }
    }
  });
});

describe('Wikipedia images', () => {
  const images = loadWikiImages();

  it('only uses pictures MetaWiki may reuse, and every file is present', () => {
    for (const [slug, img] of Object.entries(images)) {
      expect(getArticles().some((a) => a.slug === slug), `${slug} is not an article`).toBe(true);
      expect(img.licence, slug).toMatch(/^(public domain|pdm?\b|pdm?-|cc0|cc[ -]by(-sa)?[ -]\d)/i);
      expect(fs.existsSync(path.join(process.cwd(), 'public', img.src)), img.src).toBe(true);
      expect(img.artist.length, `${slug} needs an author credit`).toBeGreaterThan(0);
    }
  });

  it('never gives two entries the same picture', () => {
    const files = Object.values(images).map((i) => i.file);
    expect(new Set(files).size).toBe(files.length);
  });
});
