# MetaWiki

The open encyclopedia of metaphysics, mysticism and consciousness: sourced articles at three reading
levels, with every paragraph labelled as history, a tradition's teaching, interpretation or speculation.

This is version 2, a rebuild of the original static site on Next.js. The original site is kept, unchanged,
in [`legacy/`](legacy/) for reference.

## Quick start

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server with live reload |
| `npm test` | Unit tests, plus checks on every article (frontmatter, sources, links, labels) |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript checks |
| `npm run build` | Production build. Every page is generated ahead of time as static HTML |
| `npm run test:e2e` | Browser smoke tests with Playwright (run `npm run build` first) |
| `npm run check` | Lint, type check, tests and build in one go |

GitHub Actions runs all of these on every pull request.

## How it is organised

```
app/                 Pages and routes (Next.js App Router)
  page.tsx           Home
  wiki/              Library and article pages (/wiki, /wiki/[slug])
  glossary/          Glossary
  standards/         Editorial standards
  lenses/            Optional perspectives, e.g. the Map of Consciousness
  search/            Full search results
  search-index.json/ Static search index used by search and link previews
components/          UI: header, search, article reader, hovercards, background, cards
content/
  articles/          One Markdown file per article
  pages/             Markdown for standards and lens pages
  glossary.yaml      Glossary terms
  traditions.yaml    The allowed list of tradition names
lib/content/         Loads, validates and renders content (Markdown → HTML)
lib/search.ts        Client-side search (MiniSearch)
tests/unit/          Vitest tests for the content pipeline and every article
tests/e2e/           Playwright browser tests
legacy/              The original site, kept for reference
```

### How content flows

1. At build time, `lib/content` reads every file in `content/`, validates the frontmatter with Zod, and
   stops the build with a clear message if anything is wrong.
2. Each article body is split into reading levels (`# Introduction`, `# Deeper`, `# Scholarly`),
   rendered from Markdown to HTML, and enriched: claim tags become labels, `[[wiki links]]` are resolved
   to articles or glossary terms, and headings get ids for the table of contents.
3. Next.js generates every page as static HTML. A small JSON index powers search and the hover previews.

Articles live in Git, so the Git history is the revision history and pull requests are the review queue.
Every article has **Suggest an edit** and **History** links that open the file on GitHub.

## Writing articles

See [docs/writing-articles.md](docs/writing-articles.md) for the article format, claim labels, links and
glossary terms, and [the editorial standards](content/pages/standards.md) for sourcing and review rules.

## Deploying

The site deploys to Vercel as a standard Next.js app (`vercel.json` sets the framework). No environment
variables are required. Optional ones are listed in [`.env.example`](.env.example).

## Roadmap

The plan has five phases. This branch delivers the first version of phase 2, the foundation.

| Phase | Status |
| --- | --- |
| 1 · Decide and design | Done: content model, design carried over from v1, stack chosen |
| 2 · Foundation | In progress: reader, claim labels, glossary, search, editorial pages and 14 draft articles are built. Next: editor review of the drafts and more articles, toward 50 reviewed |
| 3 · Learning tools | Not started: learning paths, quizzes, flashcards, concept map, timeline, comparisons |
| 4 · Community | Not started: discussions, forums, suggested edits in the site |
| 5 · Practice and AI | Not started: guided practices, study companion, primary text library |

Accounts and sign-in are parked for now. Everything on the site works without an account.
