import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import GithubSlugger from 'github-slugger';
import { visit } from 'unist-util-visit';
import { toString as mdastToString } from 'mdast-util-to-string';
import type { Root as MdastRoot, RootContent, Paragraph, Heading } from 'mdast';
import type { Root as HastRoot, Element } from 'hast';
import { toString as hastToString } from 'hast-util-to-string';
import { CLAIM_LABELS, CLAIM_TYPES, READING_LEVELS, type ClaimType, type ReadingLevelId } from './schema';

/** Where a wiki link points once resolved. */
export type ResolvedLink = { href: string; key: string; title: string };
export type LinkResolver = (target: string) => ResolvedLink | null;

export type TocEntry = { id: string; text: string };
export type RenderedSection = { html: string; toc: TocEntry[]; text: string; wordCount: number };
export type RenderedLevel = RenderedSection & { id: ReadingLevelId; label: string };

export type RenderProblems = { brokenLinks: string[]; claimCount: Record<ClaimType, number> };

const WIKI_LINK = /\[\[([^\]|]+?)(?:\|([^\]]+?))?\]\]/g;
const CLAIM_PREFIX = new RegExp(`^\\[(${CLAIM_TYPES.join('|')})\\]\\s*`);

/** Turns [[Target]] and [[Target|label]] into markdown links with a wiki: scheme. */
export function expandWikiLinks(markdown: string): string {
  return markdown.replace(WIKI_LINK, (_m, target: string, label?: string) => {
    const text = (label ?? target).trim();
    return `[${text}](wiki:${encodeURIComponent(target.trim())})`;
  });
}

export function normaliseTarget(target: string): string {
  return target
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9:]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** remark plugin: a paragraph that starts with [history], [teaching], [interpretation] or [speculative] becomes a labelled claim. */
function remarkClaims(problems: RenderProblems) {
  return (tree: MdastRoot) => {
    visit(tree, 'paragraph', (node: Paragraph, index, parent) => {
      const first = node.children[0];
      if (!first || first.type !== 'text') return;
      const match = CLAIM_PREFIX.exec(first.value);
      if (!match) return;
      const claim = match[1] as ClaimType;
      first.value = first.value.slice(match[0].length);
      problems.claimCount[claim] += 1;
      const hProperties = { className: ['claim', `claim-${claim}`], dataClaim: claim };
      // Tight list items drop their <p>, so label the <li> instead.
      const target = parent && parent.type === 'listItem' && index === 0 ? parent : node;
      target.data = { ...target.data, hProperties };
    });
  };
}

/** rehype plugin: resolves wiki: links, adds heading ids and a visible claim tag. */
function rehypeMetaWiki(options: { resolve: LinkResolver; idPrefix: string; toc: TocEntry[]; problems: RenderProblems }) {
  return (tree: HastRoot) => {
    const slugger = new GithubSlugger();
    visit(tree, 'element', (node: Element) => {
      if (node.tagName === 'a' && typeof node.properties.href === 'string' && node.properties.href.startsWith('wiki:')) {
        const target = decodeURIComponent(node.properties.href.slice('wiki:'.length));
        const resolved = options.resolve(target);
        if (resolved) {
          node.properties.href = resolved.href;
          node.properties.className = ['wiki-link'];
          node.properties.dataPreview = resolved.key;
        } else {
          options.problems.brokenLinks.push(target);
          node.tagName = 'span';
          node.properties = { className: ['wiki-link-missing'], title: 'No entry yet' };
        }
      }
      if (/^h[2-4]$/.test(node.tagName)) {
        const text = hastToString(node);
        const id = `${options.idPrefix}${slugger.slug(text)}`;
        node.properties.id = id;
        if (node.tagName === 'h2') options.toc.push({ id, text });
      }
      if ((node.tagName === 'p' || node.tagName === 'li') && typeof node.properties.dataClaim === 'string') {
        const claim = node.properties.dataClaim as ClaimType;
        const tag: Element = {
          type: 'element',
          tagName: 'span',
          properties: { className: ['claim-tag'], title: CLAIM_LABELS[claim].description },
          children: [{ type: 'text', value: CLAIM_LABELS[claim].label }],
        };
        node.children.unshift(tag);
      }
      if (node.tagName === 'a' && typeof node.properties.href === 'string' && /^https?:/.test(node.properties.href)) {
        node.properties.target = '_blank';
        node.properties.rel = ['noopener', 'noreferrer'];
      }
    });
  };
}

function parse(markdown: string): MdastRoot {
  return unified().use(remarkParse).use(remarkGfm).parse(expandWikiLinks(markdown)) as MdastRoot;
}

function renderNodes(nodes: RootContent[], resolve: LinkResolver, idPrefix: string, problems: RenderProblems): RenderedSection {
  const tree: MdastRoot = { type: 'root', children: nodes };
  const toc: TocEntry[] = [];
  const processor = unified()
    .use(() => remarkClaims(problems))
    .use(remarkRehype)
    .use(() => rehypeMetaWiki({ resolve, idPrefix, toc, problems }))
    .use(rehypeStringify);
  const transformed = processor.runSync(tree);
  const html = processor.stringify(transformed as HastRoot);
  const words: string[] = [];
  visit(tree, (n) => {
    if (n.type === 'text' || n.type === 'inlineCode') words.push((n as { value: string }).value);
  });
  const text = words.join(' ').replace(/\s+/g, ' ').trim();
  return { html: String(html), toc, text, wordCount: text ? text.split(' ').length : 0 };
}

export function emptyProblems(): RenderProblems {
  return { brokenLinks: [], claimCount: { history: 0, evidence: 0, teaching: 0, interpretation: 0, speculative: 0 } };
}

/**
 * Renders an article body. The body is split into reading levels by top-level headings:
 * `# Introduction`, `# Deeper` and `# Scholarly`. Introduction is required.
 */
export function renderLevels(markdown: string, resolve: LinkResolver, problems = emptyProblems()) {
  const root = parse(markdown);
  const groups = new Map<ReadingLevelId, RootContent[]>();
  let current: ReadingLevelId | null = null;
  for (const node of root.children) {
    if (node.type === 'heading' && (node as Heading).depth === 1) {
      const heading = mdastToString(node).trim().toLowerCase();
      const level = READING_LEVELS.find((l) => l.heading.toLowerCase() === heading);
      if (!level) throw new Error(`Unknown reading level heading "# ${mdastToString(node)}". Use Introduction, Deeper or Scholarly.`);
      if (groups.has(level.id)) throw new Error(`Reading level "${level.heading}" appears twice.`);
      current = level.id;
      groups.set(current, []);
      continue;
    }
    if (!current) {
      if (node.type === 'html' || (node.type === 'paragraph' && !mdastToString(node).trim())) continue;
      throw new Error('Article body must start with "# Introduction".');
    }
    groups.get(current)!.push(node);
  }
  if (!groups.has('intro')) throw new Error('Article body needs an "# Introduction" section.');

  const levels: RenderedLevel[] = READING_LEVELS.filter((l) => groups.has(l.id)).map((l) => ({
    id: l.id,
    label: l.label,
    ...renderNodes(groups.get(l.id)!, resolve, `${l.id}-`, problems),
  }));
  return { levels, problems };
}

/** Renders a plain page body (no reading levels). */
export function renderPage(markdown: string, resolve: LinkResolver, problems = emptyProblems()) {
  const root = parse(markdown);
  return { ...renderNodes(root.children, resolve, '', problems), problems };
}
