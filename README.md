<p align="center">
  <img src="public/brand/readme-banner.svg" alt="MetaWiki: where consciousness science meets the world's wisdom traditions" width="100%">
</p>

<p align="center">
  <strong>The open encyclopedia of metaphysics, mysticism and consciousness.</strong><br>
  Sourced articles at three reading levels, with every paragraph labelled as history, research finding, teaching,
  interpretation or speculation.
</p>

<p align="center">
  <a href="https://github.com/CamptonsWorld/MetaWiki/actions/workflows/ci.yml"><img src="https://github.com/CamptonsWorld/MetaWiki/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="https://discord.gg/sZwwXgR5vf">Community Discord</a> ·
  <a href="docs/content-guide.md">Content guide</a> ·
  <a href="docs/policies.md">Policies</a> ·
  <a href="content/pages/standards.md">Editorial standards</a>
</p>

---

<p align="center"><img src="docs/screenshots/home.png" alt="The MetaWiki home page: the MetaWiki wordmark beside the logo orb ringed by the seventeen spectrum colours, with leading titles, the teaching of the day and today's practice below" width="100%"></p>

## Why MetaWiki

Most of the web treats consciousness as either pure neuroscience or pure spirituality. MetaWiki puts them side by
side and is honest about the difference.

- **Five claim labels.** Every paragraph says what kind of statement it is: *Historical record*, *Research
  finding*, *Teaching*, *Interpretation* or *Speculative*. Believers and sceptics can both trust what they read.
- **Three reading levels.** Every entry has an *Introduction* for newcomers, with *Deeper* and *Scholarly* levels
  for serious study.
- **The spectrum of consciousness.** The site's colour system is David R. Hawkins' seventeen-level Map of
  Consciousness, used as a lens for reflection and explained honestly as a model, not a measurement.
- **Sources first.** Every article cites at least three sources. Every change is public in Git history.
- **Practice, not just reading.** Daily exercises from contemplative traditions and psychology, each with an
  honest note on the evidence.

## Features

| Area | Route | What it does |
| --- | --- | --- |
| **Articles** | `/wiki` | 21 entries across concepts, traditions, consciousness science, people, texts, practices and symbols. Filter by type or tradition, or sort along the spectrum. Each entry shows the picture Wikipedia uses for the same topic, with its credit |
| **Article reader** | `/wiki/[slug]` | Reading-level tabs, claim labels you can hide, hover previews for every `[[wiki link]]`, infobox with spectrum meter, sources, *Cite this page* (APA, MLA, Chicago) and *Read next* |
| **Home** | `/` | The original MetaWiki lettering, then ten numbered sections: a picture-led featured entry, today's teaching and practice, the Dimension Viewer, the spectrum explorer, *Recommended for you* (from your reading history, kept in your browser), learning paths and more |
| **Learn** | `/learn` | Four guided learning paths with progress tracking and a quiz at the end of each |
| **Daily practice** | `/practice` | Twelve short practices, a daily routine quick guide, streak tracking and evidence grades |
| **The Map** | `/map` | Hawkins' seventeen levels, the entries placed at each, and where the scale came from |
| **Widgets** | `/widgets` | Campton's **Dimension Viewer**, the spectrum explorer, a breath pacer, daily teaching and practice, and a concept constellation of how ideas connect |
| **Forum** | `/forum` | Categories, threads, replies, display names and votes. A preview: posts stay in your browser until accounts launch |
| **Suggestion box** | `/suggest` | Turns an idea into a prefilled GitHub issue or a message to copy into Discord |
| **Bug box** | `/report-bug` | Same, for problems, with browser details added automatically |
| **Glossary** | `/glossary` | Plain definitions from ātman to Φ, linkable from any article |
| **Image credits** | `/credits` | The author, licence and source of every picture on the site |
| **Search** | header | Instant search across articles, glossary and pages, from every page |
| **Logo concepts** | `/brand/logos` | Fifty logo concepts drawn in code, filterable by family |

Everything is static, fast and works without an account. Light and dark themes are both supported.

## The daily practice quick guide

Eleven minutes a day, from [the practice page](app/practice/page.tsx):

| When | Practice | Time | Evidence |
| --- | --- | --- | --- |
| Morning | Count ten breaths, or slow coherent breathing with the breath pacer | 5 min | Studied |
| During the day | Name the feeling: "this is fear", "anger is here" | 1 min | Studied |
| Evening | Three good things, or an evening review | 5 min | Studied / traditional |

The full set of twelve, with origins and steps, is in [`content/practices.yaml`](content/practices.yaml).
Practices are educational and not a substitute for medical or psychological care; see [policies](docs/policies.md#health-and-safety).

## Brand

<img src="public/brand/metawiki-mark.svg" alt="The MetaWiki mark: a seed of life inside an open ring, in spectrum colours" width="72" align="left">

The mark is the **Spectrum Seed**: a seed of life inside an open ring, drawn in the colours of the spectrum. It is
concept 01 of the [fifty logo concepts](components/brand/logos.tsx) and is used for the header, footer and browser
icon (`app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png`).
<br clear="left">

| Token | Value |
| --- | --- |
| Spectrum | 17 colours from Shame `#7f1d1d` through Courage `#a3e635` and Reason `#22d3ee` to Enlightenment `#e9d5ff` (see [`lib/hawkins.ts`](lib/hawkins.ts)) |
| Headings | Outfit (variable) |
| Body | Plus Jakarta Sans (variable) |
| Background | Star field, spectrum aurora and one slowly turning flower-of-life mandala |

## Quick start

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server with live reload |
| `npm test` | Unit tests, plus checks on every article, path, practice and forum seed |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript checks |
| `npm run build` | Production build. Every page is generated ahead of time as static HTML |
| `npm run test:e2e` | Browser tests with Playwright (run `npm run build` first) |
| `npm run images` | Fetch each article's Wikipedia picture and credit (the *Wikipedia images* GitHub Action does this for you) |
| `npm run check` | Lint, type check, tests and build in one go |

GitHub Actions runs all of these on every pull request, and Vercel builds a preview for each one.

## How it is organised

```
app/                    Pages and routes (Next.js App Router)
  page.tsx              Home
  wiki/                 Articles and the article reader
  learn/                Learning paths and quizzes
  practice/             Daily practice
  map/                  The Map of Consciousness
  widgets/              Widget gallery
  forum/                Mock forum (browser-only for now)
  suggest/, report-bug/ Suggestion and bug boxes
  brand/logos/          The fifty logo concepts
  icon.svg, favicon.ico Browser icons
components/             UI: header, search, reader, cards, thumbnails (Thumb, with Emblem as the fallback), spectrum meter
  widgets/              Dimension Viewer, spectrum explorer, breath pacer, daily teaching and practice, constellation
  brand/                Logo concepts
content/
  articles/             One Markdown file per article
  pages/                Standards and the Map explainer
  glossary.yaml         Glossary terms
  traditions.yaml       The allowed list of tradition names
  collections.yaml      Leading titles and editor picks
  paths.yaml            Learning paths and quizzes
  practices.yaml        Daily practices
  teachings.yaml        Daily teachings
  forum.yaml            Forum categories and sample threads
lib/                    Content loading and validation, search, spectrum, recommendations, browser storage
public/widgets/         The Dimension Viewer bundle, isolated in its own page
docs/                   Content guide, writing guide, policies
tests/                  Vitest unit tests and Playwright browser tests
legacy/                 The original site, kept for reference
```

At build time, `lib/content` reads everything in `content/`, validates it with Zod and stops the build with a
clear message if anything is wrong. Articles are split into reading levels, claim tags become labels, and
`[[wiki links]]` are resolved; a link to nothing fails the tests. Next.js then generates every page as static HTML.

Articles live in Git, so the Git history is the revision history and pull requests are the review queue.

## Documentation

- [Content guide](docs/content-guide.md): what MetaWiki publishes, the five labels, sourcing, the spectrum lens,
  practices, AI use and the coverage plan.
- [Writing an article](docs/writing-articles.md): the file format, step by step.
- [Editorial standards](content/pages/standards.md): the rules every article meets (also at `/standards`).
- [Policies](docs/policies.md): privacy, health and safety, community guidelines, corrections, accessibility, licensing.

## Roadmap

| Phase | Status |
| --- | --- |
| 1 · Decide and design | Done |
| 2 · Foundation | Done in draft: reader, labels, glossary, search, 21 draft articles. Next: editor review of every draft, toward 100 reviewed entries |
| 3 · Learning tools | Mock-up: learning paths, quizzes, daily practice, widgets, concept constellation |
| 4 · Community | Mock-up: forum, suggestion and bug boxes. Waiting on accounts |
| 5 · Practice and AI | Not started |

Accounts and sign-in are parked for now.

### Suggested next features

Ideas to make MetaWiki the leading example of science and spirituality done well, roughly in priority order:

1. **Editor review of every draft**, with named reviewers and a public review log, then the coverage plan in the content guide.
2. **"What research says" and "Echoes in the traditions" sections** on every tradition and science entry.
3. **Primary text library**: public-domain translations (Legge, MacKenna, Jowett and others) with passages linked to articles.
4. **Research tracker**: short, evidence-graded summaries of new consciousness studies as they are published.
5. **Compare view**: how traditions and theories answer the same question (the self, death, mind and body), side by side.
6. **Interactive timeline** from the Upanishads to today's adversarial collaborations.
7. **Accounts** (when unparked): a real forum, synced progress and streaks, saved reading lists.
8. **Study companion**: an AI tutor that answers only from MetaWiki articles and always cites them.
9. **Guided audio practices** and a private practice journal kept on the device.
10. **Flashcards with spaced repetition** for the glossary and learning paths.
11. **Dimension Viewer links**: each stage of the viewer linked to the articles it touches.
12. **Citation export** (BibTeX and RIS) and stable, versioned permalinks for scholars.
13. **Translations**, starting with Spanish and Hindi, with original-language terms and pronunciation.
14. **Offline reading** as an installable app.
15. **Open data**: a downloadable JSON dump of articles and glossary under an open license.
16. **Accessibility audit** to WCAG 2.2 AA, with a dyslexia-friendly font option.
17. **Privacy-friendly analytics** without cookies, to learn which entries readers need.
18. **Newsletter**: a weekly teaching, practice and new research summary.
19. **Decide a license** for content and code (suggested: CC BY-SA 4.0 and MIT).

## Deploying

The site deploys to Vercel as a standard Next.js app (`vercel.json` sets the framework). No environment variables
are required; optional ones are listed in [`.env.example`](.env.example).

## Credits

- The **Dimension Viewer** is Campton's interactive work, originally published at [campton.live](https://campton.live).
- Daily teachings use public-domain translations credited in [`content/teachings.yaml`](content/teachings.yaml).
- Article pictures come from Wikipedia and Wikimedia Commons, each under the licence and with the author named on
  the article and on the [image credits page](app/credits/page.tsx) (data in [`content/images.json`](content/images.json)).
- The Map of Consciousness is the work of David R. Hawkins; MetaWiki presents it as a model with its critique.
