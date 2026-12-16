#!/usr/bin/env node
/**
 * Fetches the lead image Wikipedia shows for each article, with its author and licence.
 *
 * For every article with a `wikipedia:` title in its frontmatter, this asks English Wikipedia
 * for the page's free lead image (the same picture Wikipedia uses in previews and search), or
 * uses the article's `image:` override (a Wikimedia Commons file name). It keeps only images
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
const REUSABLE = /^(public domain|pd\b|pd-|cc0|cc[ -]by(-sa)?[ -]\d)/i;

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
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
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
    if (a.wikipedia && (!page || page.missing)) report.push(`✗ ${a.slug}: no Wikipedia page called "${a.wikipedia}"`);
    const file = (a.image ?? page?.file ?? '').replace(/^File:/, '').replace(/ /g, '_');
    if (!file) {
      report.push(`– ${a.slug}: Wikipedia has no free lead image; the generated thumbnail stays`);
      continue;
    }
    wanted.set(a.slug, { article: a, page, file });
  }

  const infos = await imageInfo([...new Set([...wanted.values()].map((w) => w.file))]);
  const manifest = {};
  for (const [slug, { article, page, file }] of wanted) {
    const info = infos.get(file) ?? infos.get(file.replace(/_/g, ' '));
    if (!info) {
      report.push(`✗ ${slug}: could not read File:${file}`);
      continue;
    }
    const meta = Object.fromEntries(Object.entries(info.extmetadata ?? {}).map(([k, v]) => [k, v?.value]));
    const licence = plain(meta.LicenseShortName);
    if (meta.NonFree || !REUSABLE.test(licence)) {
      report.push(`✗ ${slug}: File:${file} is "${licence || 'unknown licence'}", which MetaWiki can't reuse`);
      continue;
    }
    const target = path.join(OUT_DIR, `${slug}.jpg`);
    const prev = previous[slug];
    let width = prev?.width;
    let height = prev?.height;
    if (!prev || prev.file !== file || !fs.existsSync(target)) {
      const bytes = await get(info.thumburl ?? info.url, 'buffer');
      const img = sharp(bytes, { pages: 1 }).rotate().resize({ width: WIDTH, withoutEnlargement: true }).flatten({ background: '#0b0b12' });
      const out = await img.jpeg({ quality: 80, progressive: true, mozjpeg: true }).toFile(target);
      width = out.width;
      height = out.height;
      await sleep(400);
    }
    const description = plain(meta.ImageDescription);
    manifest[slug] = {
      src: `/images/wiki/${slug}.jpg`,
      width,
      height,
      alt: description ? description.slice(0, 180) : `${article.title}, from Wikipedia`,
      file,
      fileUrl: info.descriptionurl,
      artist: plain(meta.Artist) || plain(meta.Credit) || 'Unknown author',
      licence,
      licenceUrl: meta.LicenseUrl || null,
      attributionRequired: String(meta.AttributionRequired) === 'true',
      wikipedia: page?.url ?? null,
      chosen: article.image ? 'editor' : 'wikipedia-lead-image',
    };
    report.push(`✓ ${slug}: File:${file} (${licence})`);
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
