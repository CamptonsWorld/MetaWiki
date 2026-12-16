#!/usr/bin/env node
/**
 * Fetches the lead image Wikipedia shows for each article, with its author and licence.
 *
 * For every article with a `wikipedia:` title in its frontmatter, this asks English Wikipedia
 * for the page's free lead image (the same picture Wikipedia uses in previews and search). If the
 * page has none, it takes the first sizeable free image shown on the page. An article can name
 * its own Commons file with `image:` instead. It keeps only images
 * under a licence MetaWiki can reuse (public domain, CC0, CC BY or CC BY-SA), saves a 960px copy
 * in public/images/wiki/, and writes the credits to content/images.json.
 *
 * Run it with `npm run images`. The "Wikipedia images" GitHub Action runs it whenever an
 * article changes and commits the result, so contributors never need to run it by hand.
 */
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import YAML from 'yaml';

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, 'content', 'articles');
const MANIFEST = path.join(ROOT, 'content', 'images.json');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'wiki');
const API = 'https://en.wikipedia.org/w/api.php';
const WIDTH = 960; // one of Wikimedia's standard thumbnail steps
const HEADERS = { 'User-Agent': 'MetaWikiImageSync/1.0 (https://github.com/CamptonsWorld/MetaWiki)' };
const REUSABLE = /^(public domain|pdm?\b|pdm?-|cc0|cc[ -]by(-sa)?[ -]\d)/i;
const VERSION = 2; // bump to re-download every image, e.g. after changing how they are processed
// Small interface pictures that appear on many pages and never represent the topic.
const NOT_A_PICTURE = /(icon|logo|flag|seal_of|emblem_of|coat_of_arms|commons-|wikt|wikiquote|wikisource|wikibooks|wikiversity|wikidata|wikinews|wikivoyage|portal|edit-clear|question_book|ambox|padlock|flag_of|disambig|crystal_clear|nuvola|text-x|folder|loudspeaker|speaker|\.og[ga]$|\.webm$|\.mid$)/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, as = 'json', tries = 4) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: HEADERS });
    if (res.ok) return as === 'json' ? res.json() : Buffer.from(await res.arrayBuffer());
    if (res.status === 429 || res.status >= 500) {
      await sleep(2000 * (i + 1));
      continue;
    }
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }
  throw new Error(`Gave up after ${tries} tries: ${url}`);
}

const api = (params) => get(`${API}?${new URLSearchParams({ format: 'json', formatversion: '2', ...params })}`);

/** Wikimedia metadata fields are HTML; keep the text. */
function plain(html = '') {
  return String(html)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/ ([,.;:)])/g, '$1')
    .replace(/\( /g, '(')
    .trim();
}

function readArticles() {
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => {
      const { data } = matter(fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf8'), {
        engines: { yaml: (s) => YAML.parse(s) },
      });
      return { slug: file.replace(/\.md$/, ''), title: data.title, wikipedia: data.wikipedia, image: data.image };
    })
    .filter((a) => a.wikipedia || a.image);
}

async function pageImages(titles) {
  const out = new Map();
  for (let i = 0; i < titles.length; i += 40) {
    const batch = titles.slice(i, i + 40);
    const data = await api({
      action: 'query',
      prop: 'pageimages|info',
      piprop: 'name',
      pilicense: 'free',
      inprop: 'url',
      redirects: '1',
      titles: batch.join('|'),
    });
    const rename = new Map();
    for (const n of data.query?.normalized ?? []) rename.set(n.to, n.from);
    for (const r of data.query?.redirects ?? []) rename.set(r.to, rename.get(r.from) ?? r.from);
    for (const page of data.query?.pages ?? []) {
      const asked = rename.get(page.title) ?? page.title;
      out.set(asked, { missing: Boolean(page.missing), url: page.fullurl, title: page.title, file: page.pageimage });
    }
  }
  return out;
}

/** The free images shown in a Wikipedia article, in the order a reader sees them. */
async function pageBodyImages(title) {
  const data = await api({ action: 'parse', page: title, prop: 'text', redirects: '1', disableeditsection: '1', disabletoc: '1' });
  const html = data.parse?.text ?? '';
  const files = [];
  const tags = html.match(/<img\b[^>]*>/g) ?? [];
  if (process.env.DEBUG) console.log(`[debug] ${title}: ${html.length} chars of HTML, ${tags.length} <img> tags`, tags.slice(0, 4));
  for (const tag of tags) {
    const src = tag.match(/\ssrc="([^"]+)"/)?.[1] ?? '';
    const width = Number(tag.match(/\swidth="(\d+)"/)?.[1] ?? 0);
    const height = Number(tag.match(/\sheight="(\d+)"/)?.[1] ?? 0);
    // Wikimedia serves page images from upload.wikimedia.org or thumb.wikimedia.org, with tracking parameters.
    const m = src.match(/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/);
    if (!m || width < 120 || height < 80) continue; // not on Commons (often non-free), or a small icon
    const file = decodeURIComponent(m[1]);
    if (NOT_A_PICTURE.test(file) || files.includes(file)) continue;
    files.push(file);
    if (files.length >= 10) break;
  }
  // Prefer photographs and paintings: drawings in SVG are usually sidebar symbols.
  return [...files.filter((f) => !/\.svg$/i.test(f)), ...files.filter((f) => /\.svg$/i.test(f))];
}

async function suggestions(title) {
  const data = await api({ action: 'query', list: 'search', srsearch: title, srlimit: '3', srprop: '' });
  return (data.query?.search ?? []).map((r) => r.title);
}

async function imageInfo(files) {
  const out = new Map();
  for (let i = 0; i < files.length; i += 40) {
    const batch = files.slice(i, i + 40).map((f) => `File:${f}`);
    const data = await api({
      action: 'query',
      prop: 'imageinfo',
      iiprop: 'url|size|mime|extmetadata',
      iiurlwidth: String(WIDTH),
      iiextmetadatafilter: 'Artist|Credit|LicenseShortName|LicenseUrl|UsageTerms|AttributionRequired|ImageDescription|ObjectName|NonFree',
      redirects: '1',
      titles: batch.join('|'),
    });
    const rename = new Map();
    for (const n of data.query?.normalized ?? []) rename.set(n.to, n.from);
    for (const page of data.query?.pages ?? []) {
      const asked = (rename.get(page.title) ?? page.title).replace(/^File:/, '');
      out.set(asked, page.imageinfo?.[0] ? { ...page.imageinfo[0], canonical: page.title } : null);
    }
  }
  return out;
}

async function main() {
  const sharp = (await import('sharp')).default;
  const articles = readArticles();
  const previous = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const pages = await pageImages([...new Set(articles.filter((a) => a.wikipedia).map((a) => a.wikipedia))]);
  const wanted = new Map();
  const report = [];
  for (const a of articles) {
    const page = a.wikipedia ? pages.get(a.wikipedia) : null;
    if (a.wikipedia && (!page || page.missing)) {
      const near = await suggestions(a.wikipedia);
      report.push(`✗ ${a.slug}: no Wikipedia page called "${a.wikipedia}"${near.length ? ` (did you mean: ${near.join(', ')}?)` : ''}`);
    }
    const norm = (f) => f.replace(/^File:/, '').replace(/ /g, '_');
    let candidates = [];
    let chosen = 'wikipedia-lead-image';
    if (a.image) {
      candidates = [norm(a.image)];
      chosen = 'editor';
    } else if (page?.file) {
      candidates = [norm(page.file)];
    } else if (page && !page.missing) {
      candidates = (await pageBodyImages(page.title)).map(norm);
      chosen = 'wikipedia-page-image';
    }
    if (!candidates.length) {
      report.push(`– ${a.slug}: no free image on Wikipedia; the generated thumbnail stays`);
      continue;
    }
    wanted.set(a.slug, { article: a, page, candidates, chosen });
  }

  const infos = await imageInfo([...new Set([...wanted.values()].flatMap((w) => w.candidates))]);
  const manifest = {};
  // Editors' choices and Wikipedia's own lead images go first; pictures taken from further down a
  // page then skip any file another entry already uses, so two entries never share a thumbnail.
  const used = new Set();
  const order = [...wanted].sort(([, a], [, b]) => (a.chosen === 'wikipedia-page-image') - (b.chosen === 'wikipedia-page-image'));
  for (const [slug, { article, page, candidates, chosen }] of order) {
    let pick = null;
    const refused = [];
    const skipped = [];
    for (const file of candidates) {
      const info = infos.get(file) ?? infos.get(file.replace(/_/g, ' '));
      if (!info) {
        skipped.push(`${file}: not found`);
        continue;
      }
      const meta = Object.fromEntries(Object.entries(info.extmetadata ?? {}).map(([k, v]) => [k, v?.value]));
      const licence = plain(meta.LicenseShortName);
      if (meta.NonFree || !REUSABLE.test(licence)) {
        refused.push(`File:${file} is "${licence || 'unknown licence'}"`);
        continue;
      }
      if (chosen === 'wikipedia-page-image' && used.has(file)) {
        skipped.push(`${file}: already used by another entry`);
        continue;
      }
      // From the page body, skip anything too small to be a real picture.
      if (chosen === 'wikipedia-page-image' && (info.width < 300 || info.height < 200)) {
        skipped.push(`${file}: only ${info.width}×${info.height}`);
        continue;
      }
      pick = { file, info, meta, licence };
      break;
    }
    if (!pick) {
      report.push(`✗ ${slug}: ${refused.length ? `${refused.join('; ')}, which MetaWiki can't reuse` : 'no usable image found'}${skipped.length ? ` [${skipped.join('; ')}]` : ''}`);
      continue;
    }
    const { file, info, meta, licence } = pick;
    used.add(file);
    const target = path.join(OUT_DIR, `${slug}.jpg`);
    const prev = previous[slug];
    let width = prev?.width;
    let height = prev?.height;
    if (!prev || prev.file !== file || prev.v !== VERSION || !fs.existsSync(target)) {
      const bytes = await get(info.thumburl ?? info.url, 'buffer');
      const img = sharp(bytes, { pages: 1 }).rotate().resize({ width: WIDTH, withoutEnlargement: true }).flatten({ background: '#ffffff' });
      const out = await img.jpeg({ quality: 80, progressive: true, mozjpeg: true }).toFile(target);
      width = out.width;
      height = out.height;
      await sleep(400);
    }
    const description = plain(meta.ImageDescription);
    manifest[slug] = {
      v: VERSION,
      src: `/images/wiki/${slug}.jpg`,
      width,
      height,
      alt: description ? description.slice(0, 180) : `${article.title}, from Wikipedia`,
      file,
      fileUrl: info.descriptionurl,
      // Commons often adds a hidden "Unknown author" after the visible name.
      artist: (plain(meta.Artist) || plain(meta.Credit) || 'Unknown author').replace(/^(.+?)\s+Unknown author$/i, '$1'),
      licence,
      licenceUrl: meta.LicenseUrl || null,
      attributionRequired: String(meta.AttributionRequired) === 'true',
      wikipedia: page?.url ?? null,
      chosen,
    };
    report.push(`✓ ${slug}: File:${file} (${licence}${chosen === 'wikipedia-page-image' ? ', first picture on the page' : ''})`);
  }

  // Remove images for articles that no longer use one.
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f.endsWith('.jpg') && !manifest[f.replace(/\.jpg$/, '')]) fs.rmSync(path.join(OUT_DIR, f));
  }
  const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
  fs.writeFileSync(MANIFEST, `${JSON.stringify(sorted, null, 2)}\n`);
  console.log(report.join('\n'));
  console.log(`\n${Object.keys(sorted).length} of ${articles.length} articles have a Wikipedia image.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
