import { describe, expect, it } from 'vitest';
import { getArticles, getGlossary, loadLibrary, buildSearchIndex } from '@/lib/content';
import { READING_LEVELS } from '@/lib/content/schema';

const lib = loadLibrary();

describe('content library', () => {
  it('loads at least one article', () => {
    expect(getArticles().length).toBeGreaterThan(0);
  });

  it.each(getArticles().map((a) => [a.slug, a] as const))('%s has an introduction, sources and no broken links', (_slug, article) => {
    expect(article.levels[0]?.id).toBe('intro');
    expect(article.sources.length).toBeGreaterThanOrEqual(3);
    expect(article.problems.brokenLinks).toEqual([]);
    for (const level of article.levels) {
      expect(level.html).not.toMatch(/\[(history|evidence|teaching|interpretation|speculative)\]/);
      expect(level.html).not.toContain('[[');
    }
  });

  it('every related slug points to a real article', () => {
    const slugs = new Set(getArticles().map((a) => a.slug));
    for (const a of getArticles()) {
      for (const r of a.related) expect(slugs, `${a.slug} → ${r}`).toContain(r);
    }
  });

  it('glossary "see" links point to real articles and ids are unique', () => {
    const slugs = new Set(getArticles().map((a) => a.slug));
    const ids = new Set<string>();
    for (const g of getGlossary()) {
      expect(ids.has(g.id), `duplicate glossary id ${g.id}`).toBe(false);
      ids.add(g.id);
      if (g.see) expect(slugs, `${g.id} → ${g.see}`).toContain(g.see);
    }
  });

  it('pages render without broken links', () => {
    for (const page of lib.pages.values()) expect(page.problems.brokenLinks, page.slug).toEqual([]);
  });

  it('builds a search index covering articles, glossary and pages', () => {
    const index = buildSearchIndex();
    const kinds = new Set(index.map((d) => d.kind));
    expect(kinds).toEqual(new Set(['article', 'glossary', 'page']));
    expect(new Set(index.map((d) => d.key)).size).toBe(index.length);
  });

  it('only uses known reading levels', () => {
    const known = new Set<string>(READING_LEVELS.map((l) => l.id));
    for (const a of getArticles()) for (const l of a.levels) expect(known).toContain(l.id);
  });
});

describe('traditions', () => {
  it('only uses names from content/traditions.yaml', async () => {
    const fs = await import('node:fs');
    const YAML = (await import('yaml')).default;
    const allowed = new Set<string>(YAML.parse(fs.readFileSync('content/traditions.yaml', 'utf8')));
    for (const a of getArticles()) {
      for (const t of a.traditions) expect(allowed, `${a.slug} uses "${t}"`).toContain(t);
    }
  });
});
