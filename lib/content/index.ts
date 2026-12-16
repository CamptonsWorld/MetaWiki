import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import YAML from 'yaml';
import {
  articleFrontmatterSchema,
  glossarySchema,
  pageFrontmatterSchema,
  type ArticleFrontmatter,
  type EntryType,
  type GlossaryEntry,
  type PageFrontmatter,
  type WikiImage,
  wikiImagesSchema,
} from './schema';
import { emptyProblems, normaliseTarget, renderLevels, renderPage, type LinkResolver, type RenderedLevel, type RenderedSection, type RenderProblems } from './markdown';

// Paths are written out in full so the bundler only traces the content folder.
const ARTICLES_DIR = path.join(process.cwd(), 'content', 'articles');
const PAGES_DIR = path.join(process.cwd(), 'content', 'pages');
const GLOSSARY_FILE = path.join(process.cwd(), 'content', 'glossary.yaml');
const IMAGES_FILE = path.join(process.cwd(), 'content', 'images.json');

const matterOptions = { engines: { yaml: (s: string) => YAML.parse(s) as object } };

export type ArticleMeta = ArticleFrontmatter & { slug: string; readingMinutes: number; thumb?: WikiImage };
export type Article = ArticleMeta & { levels: RenderedLevel[]; problems: RenderProblems; sourcePath: string };
export type Page = PageFrontmatter & { slug: string; body: RenderedSection; problems: RenderProblems; sourcePath: string };

type RawArticle = { slug: string; data: ArticleFrontmatter; body: string; sourcePath: string };

function readRawArticles(): RawArticle[] {
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => {
      const sourcePath = path.join(process.cwd(), 'content', 'articles', file);
      const slug = file.replace(/\.md$/, '');
      if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`${file}: file names must be lowercase-with-dashes`);
      const parsed = matter(fs.readFileSync(sourcePath, 'utf8'), matterOptions);
      const result = articleFrontmatterSchema.safeParse(parsed.data);
      if (!result.success) {
        throw new Error(`${file}: invalid frontmatter\n${result.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n')}`);
      }
      return { slug, data: result.data, body: parsed.content, sourcePath: path.relative(process.cwd(), sourcePath) };
    });
}

/** Wikipedia images and their credits, written by scripts/wikipedia-images.mjs. */
export function loadWikiImages(): Record<string, WikiImage> {
  if (!fs.existsSync(IMAGES_FILE)) return {};
  return wikiImagesSchema.parse(JSON.parse(fs.readFileSync(IMAGES_FILE, 'utf8')));
}

export function loadGlossary(): GlossaryEntry[] {
  const parsed = glossarySchema.parse(YAML.parse(fs.readFileSync(GLOSSARY_FILE, 'utf8')));
  return [...parsed].sort((a, b) => a.term.localeCompare(b.term));
}

/** Builds the resolver used for [[wiki links]]: articles first (by slug, title or alias), then glossary terms. */
export function buildResolver(raw: RawArticle[], glossary: GlossaryEntry[]): LinkResolver {
  const map = new Map<string, { href: string; key: string; title: string }>();
  for (const g of glossary) {
    const entry = { href: `/glossary#${g.id}`, key: `g:${g.id}`, title: g.term };
    for (const name of [g.id, g.term, ...g.aliases]) map.set(normaliseTarget(name), entry);
    map.set(`glossary:${normaliseTarget(g.id)}`, entry);
  }
  for (const a of raw) {
    const entry = { href: `/wiki/${a.slug}`, key: `a:${a.slug}`, title: a.data.title };
    for (const name of [a.slug, a.data.title, ...a.data.aliases]) map.set(normaliseTarget(name), entry);
  }
  return (target) => map.get(normaliseTarget(target)) ?? null;
}

type Library = {
  articles: Article[];
  bySlug: Map<string, Article>;
  glossary: GlossaryEntry[];
  pages: Map<string, Page>;
};

let cache: Library | null = null;

export function loadLibrary(): Library {
  if (cache && process.env.NODE_ENV === 'production') return cache;
  const raw = readRawArticles();
  const glossary = loadGlossary();
  const resolve = buildResolver(raw, glossary);
  const images = loadWikiImages();

  const articles: Article[] = raw.map((r) => {
    let rendered;
    try {
      rendered = renderLevels(r.body, resolve, emptyProblems());
    } catch (err) {
      throw new Error(`${r.sourcePath}: ${(err as Error).message}`);
    }
    const words = rendered.levels.reduce((n, l) => n + l.wordCount, 0);
    return {
      ...r.data,
      slug: r.slug,
      thumb: images[r.slug],
      sourcePath: r.sourcePath,
      readingMinutes: Math.max(1, Math.round(words / 220)),
      levels: rendered.levels,
      problems: rendered.problems,
    };
  });
  articles.sort((a, b) => a.title.localeCompare(b.title));

  const pages = new Map<string, Page>();
  for (const file of fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith('.md'))) {
    const sourcePath = path.join(process.cwd(), 'content', 'pages', file);
    const parsed = matter(fs.readFileSync(sourcePath, 'utf8'), matterOptions);
    const data = pageFrontmatterSchema.parse(parsed.data);
    const problems = emptyProblems();
    const body = renderPage(parsed.content, resolve, problems);
    const slug = file.replace(/\.md$/, '');
    pages.set(slug, { ...data, slug, body, problems, sourcePath: path.relative(process.cwd(), sourcePath) });
  }

  cache = { articles, bySlug: new Map(articles.map((a) => [a.slug, a])), glossary, pages };
  return cache;
}

export function getArticles(): Article[] {
  return loadLibrary().articles;
}

export function getArticle(slug: string): Article | undefined {
  return loadLibrary().bySlug.get(slug);
}

export function getPage(slug: string): Page {
  const page = loadLibrary().pages.get(slug);
  if (!page) throw new Error(`Missing content/pages/${slug}.md`);
  return page;
}

export function getGlossary(): GlossaryEntry[] {
  return loadLibrary().glossary;
}

export function toMeta(a: Article): ArticleMeta {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { levels, problems, sourcePath, ...meta } = a;
  return meta;
}

export function articlesByType(type: EntryType): Article[] {
  return getArticles().filter((a) => a.type === type);
}

export function allTraditions(): string[] {
  return [...new Set(getArticles().flatMap((a) => a.traditions))].sort((a, b) => a.localeCompare(b));
}

/** Everything the client needs for search and hovercards. */
export type IndexDoc = {
  key: string;
  kind: 'article' | 'glossary' | 'page';
  title: string;
  href: string;
  summary: string;
  type?: string;
  traditions?: string[];
  aliases?: string[];
  text?: string;
};

export function buildSearchIndex(): IndexDoc[] {
  const lib = loadLibrary();
  const docs: IndexDoc[] = lib.articles.map((a) => ({
    key: `a:${a.slug}`,
    kind: 'article',
    title: a.title,
    href: `/wiki/${a.slug}`,
    summary: a.summary,
    type: a.type,
    traditions: a.traditions,
    aliases: a.aliases,
    text: a.levels.map((l) => l.text).join(' '),
  }));
  for (const g of lib.glossary) {
    docs.push({ key: `g:${g.id}`, kind: 'glossary', title: g.term, href: `/glossary#${g.id}`, summary: g.definition, aliases: g.aliases, traditions: g.tradition ? [g.tradition] : [] });
  }
  for (const p of lib.pages.values()) {
    docs.push({ key: `p:${p.slug}`, kind: 'page', title: p.title, href: pageHref(p.slug), summary: p.summary, text: p.body.text });
  }
  return docs;
}

export function pageHref(slug: string): string {
  return slug === 'map-of-consciousness' ? '/map' : `/${slug}`;
}
