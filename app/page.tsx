import Link from 'next/link';
import AreaIcon from '@/components/AreaIcon';
import ClaimLegend from '@/components/ClaimLegend';
import Mandala from '@/components/Mandala';
import RecommendedTitles from '@/components/RecommendedTitles';
import Thumb from '@/components/Thumb';
import DailyTeaching from '@/components/widgets/DailyTeaching';
import DimensionViewer from '@/components/widgets/DimensionViewer';
import SpectrumExplorer from '@/components/widgets/SpectrumExplorer';
import TodayPractice from '@/components/widgets/TodayPractice';
import { allTraditions, getArticles, getGlossary, toMeta, type ArticleMeta } from '@/lib/content';
import { getCollections, getPaths, getPractices, getTeachings } from '@/lib/content/extras';
import { ENTRY_TYPES, ENTRY_TYPE_LABELS, READING_LEVELS } from '@/lib/content/schema';
import { HAWKINS_LEVELS, levelFor, spectrumColor } from '@/lib/hawkins';
import { SITE } from '@/lib/site';

const AREAS = [
  { href: '/wiki', icon: 'articles', title: 'Articles', blurb: 'Sourced entries on traditions, texts, people and the science of mind.', color: '#22d3ee' },
  { href: '/learn', icon: 'learn', title: 'Learn', blurb: 'Guided paths with progress tracking and a short quiz at the end.', color: '#60a5fa' },
  { href: '/practice', icon: 'practice', title: 'Daily practice', blurb: 'A few minutes a day, from breath counting to self-inquiry.', color: '#4ade80' },
  { href: '/map', icon: 'map', title: 'The Map', blurb: 'Hawkins’ scale of consciousness, explained honestly.', color: '#a78bfa' },
  { href: '/widgets', icon: 'widgets', title: 'Widgets', blurb: 'Interactive tools, including the Dimension Viewer.', color: '#818cf8' },
  { href: '/forum', icon: 'forum', title: 'Forum', blurb: 'Talk it through with other readers. A preview for now.', color: '#2dd4bf' },
  { href: '/suggest', icon: 'suggest', title: 'Suggestion box', blurb: 'Ask for an article, a feature or a fix.', color: '#facc15' },
  { href: '/report-bug', icon: 'bug', title: 'Report a bug', blurb: 'Something broken? Tell us in under a minute.', color: '#ea580c' },
];

/** Every section opens the same way, so the eye always knows where a new idea starts. */
function SectionHeader({ n, eyebrow, id, title, blurb, href, link }: { n: string; eyebrow: string; id: string; title: string; blurb?: string; href?: string; link?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6">
      <div className="max-w-2xl">
        <p className="eyebrow">
          <span className="spectrum-text">{n}</span>
          <span className="mx-2 text-line-strong">/</span>
          {eyebrow}
        </p>
        <h2 id={id} className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {title}
        </h2>
        {blurb && <p className="mt-2 text-lg text-muted">{blurb}</p>}
      </div>
      {href && link && (
        <Link href={href} className="shrink-0 rounded-full border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:border-line-strong hover:text-ink">
          {link} →
        </Link>
      )}
    </div>
  );
}

function Chips({ article }: { article: ArticleMeta }) {
  const level = article.spectrum ? levelFor(article.spectrum) : null;
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
      <span className="rounded-full border border-line bg-surface-2 px-2.5 py-1 uppercase tracking-wider">{ENTRY_TYPE_LABELS[article.type].singular}</span>
      {level && (
        <span className="flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-2.5 py-1" style={{ ['--lvl' as string]: level.color }}>
          <span className="lvl-dot" />
          {level.name} · {level.loc}
        </span>
      )}
    </div>
  );
}

export default function HomePage() {
  const articles = getArticles().map(toMeta);
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const { leading, picks } = getCollections();
  const leadingTitles = leading.map((s) => bySlug.get(s)!).filter(Boolean);
  // The feature is the first leading title with a picture large enough to fill the frame.
  const feature = leadingTitles.find((a) => a.thumb && a.thumb.width >= 800) ?? leadingTitles.find((a) => a.thumb) ?? leadingTitles[0];
  const sideList = leadingTitles.filter((a) => a !== feature).slice(0, 4);
  const traditions = allTraditions();
  const glossaryCount = getGlossary().length;
  const paths = getPaths();
  const placed = articles.filter((a) => a.spectrum).map((a) => ({ slug: a.slug, title: a.title, spectrum: a.spectrum! }));
  // Each kind of entry is shown with the picture of its best-known article.
  const ranked = [...leadingTitles, ...picks.map((s) => bySlug.get(s)!).filter(Boolean), ...articles];
  const kindCover = (t: string) => ranked.find((a) => a.type === t && a.thumb) ?? ranked.find((a) => a.type === t);

  return (
    <div>
      {/* Hero: one centred column, read top to bottom. Search lives in the header. */}
      <section className="relative isolate overflow-hidden">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 pb-20 pt-14 text-center sm:px-6 sm:pt-16">
          <div className="relative h-56 w-56 sm:h-64 sm:w-64">
            <Mandala />
            <svg viewBox="-210 -210 420 420" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden>
              {HAWKINS_LEVELS.map((l, i) => {
                const a0 = (i / HAWKINS_LEVELS.length) * Math.PI * 2 - Math.PI / 2;
                const a1 = ((i + 1) / HAWKINS_LEVELS.length) * Math.PI * 2 - Math.PI / 2 - 0.03;
                const r = 200;
                const pt = (a: number) => `${Math.round(Math.cos(a) * r * 100) / 100} ${Math.round(Math.sin(a) * r * 100) / 100}`;
                return <path key={l.name} d={`M ${pt(a0)} A ${r} ${r} 0 0 1 ${pt(a1)}`} stroke={l.color} strokeWidth={6} fill="none" strokeLinecap="round" />;
              })}
            </svg>
            <div className="absolute inset-[10%] overflow-hidden rounded-full border border-line bg-black shadow-[0_0_110px_-6px_rgba(96,165,250,0.55)]">
              <video src="/media/logo.mp4" autoPlay loop muted playsInline aria-hidden className="h-full w-full object-cover" />
            </div>
          </div>

          <p className="eyebrow mt-10">{SITE.tagline}</p>
          <h1 className="hero-title mt-4 text-7xl sm:text-8xl lg:text-[8.5rem]">MetaWiki</h1>
          <p className="hero-sub mt-7 max-w-2xl text-lg leading-relaxed sm:text-xl">
            Where consciousness science meets the world’s wisdom traditions. Every claim is labelled, so you always know whether you are reading
            history, research, a teaching or an interpretation.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/wiki" className="rounded-full bg-ink px-6 py-3 font-semibold text-bg transition hover:opacity-90">
              Start reading
            </Link>
            <Link href="/learn" className="rounded-full border border-line-strong px-6 py-3 font-semibold text-ink transition hover:bg-surface-2">
              Take a learning path
            </Link>
          </div>
          <p className="mt-6 text-sm text-faint">
            {articles.length} entries · {traditions.length} traditions and fields · {glossaryCount} glossary terms · {paths.length} learning paths
          </p>
          <a href="#featured" className="mt-12 flex flex-col items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-faint transition hover:text-ink">
            Begin here
            <svg viewBox="0 0 24 24" className="h-5 w-5 animate-bounce" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path d="M6 9l6 6 6-6" />
            </svg>
          </a>
        </div>
      </section>

      {/* 01: the leading titles, image first */}
      {feature && (
        <section aria-labelledby="featured" className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader n="01" eyebrow="Featured" id="featured" title="Start with the big questions" blurb="The library’s leading entries, chosen by the editors." href="/wiki" link="All articles" />
          <div className="mt-8 grid gap-5 lg:grid-cols-[1.45fr_1fr]">
            <Link
              href={`/wiki/${feature.slug}`}
              className="glass lvl-card group grid overflow-hidden rounded-3xl md:grid-cols-[1.1fr_1fr]"
              style={{ ['--lvl' as string]: spectrumColor(feature.spectrum) }}
            >
              <div className="relative aspect-[4/3] overflow-hidden md:aspect-auto md:min-h-[520px]">
                <Thumb article={feature} sizes="(min-width: 1024px) 460px, (min-width: 768px) 50vw, 100vw" priority alt={feature.thumb?.alt} className="transition duration-700 group-hover:scale-[1.03]" />
              </div>
              <div className="relative flex flex-col justify-center p-6 sm:p-8">
                <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60" style={{ background: `radial-gradient(80% 60% at 100% 0%, color-mix(in srgb, ${spectrumColor(feature.spectrum)} 22%, transparent), transparent 70%)` }} />
                <p className="eyebrow relative">
                  <span className="spectrum-text">01</span> · Featured entry
                </p>
                <div className="relative mt-4">
                  <Chips article={feature} />
                </div>
                <h3 className="relative mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-ink lg:text-[2.6rem]">{feature.title}</h3>
                <p className="relative mt-3 line-clamp-4 text-base leading-relaxed text-muted">{feature.summary}</p>
                <span className="relative mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-bg transition group-hover:gap-3">
                  Read the entry <span aria-hidden>→</span>
                </span>
              </div>
            </Link>
            <ol className="grid gap-4">
              {sideList.map((a, i) => (
                <li key={a.slug}>
                  <Link
                    href={`/wiki/${a.slug}`}
                    className="glass lvl-card group flex h-full items-center gap-4 rounded-2xl p-3"
                    style={{ ['--lvl' as string]: spectrumColor(a.spectrum) }}
                  >
                    <span className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-line sm:h-28 sm:w-36">
                      <Thumb article={a} sizes="144px" className="transition duration-500 group-hover:scale-105" />
                    </span>
                    <span className="min-w-0 pr-2">
                      <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-faint">
                        <span className="spectrum-text">0{i + 2}</span> {ENTRY_TYPE_LABELS[a.type].singular}
                      </span>
                      <span className="mt-1 block font-display text-xl font-bold leading-snug text-ink">{a.title}</span>
                      <span className="mt-1 line-clamp-2 text-sm text-muted">{a.summary}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* 02: something for today */}
      <section aria-labelledby="today" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <SectionHeader n="02" eyebrow="Today" id="today" title="A few minutes for today" blurb="A teaching to sit with and a short practice. Both change every day." href="/practice" link="All practices" />
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <DailyTeaching teachings={getTeachings()} />
          <TodayPractice practices={getPractices()} />
        </div>
      </section>

      {/* 03: the Dimension Viewer */}
      <section aria-labelledby="dimensions" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <SectionHeader
          n="03"
          eyebrow="Interactive"
          id="dimensions"
          title="The Dimension Viewer"
          blurb="Campton’s journey from the infinite, through the point, the line and the plane, into higher dimensions."
          href="/widgets"
          link="All widgets"
        />
        <div className="mt-8">
          <DimensionViewer height={460} />
        </div>
      </section>

      {/* 04: the spectrum */}
      <section aria-labelledby="spectrum" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <SectionHeader
          n="04"
          eyebrow="The spectrum of consciousness"
          id="spectrum"
          title="One scale, many maps"
          blurb="MetaWiki’s colours come from David R. Hawkins’ Map of Consciousness. We use it as a lens for reflection, not a measurement."
          href="/map"
          link="Explore the map"
        />
        <div className="mt-8">
          <SpectrumExplorer articles={placed} />
        </div>
      </section>

      {/* 05: recommended */}
      <section aria-labelledby="recommended" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <RecommendedTitles articles={articles} picks={picks} eyebrow={<SectionEyebrow n="05" label="For you" />} />
      </section>

      {/* 06: learning paths */}
      <section aria-labelledby="paths" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <SectionHeader n="06" eyebrow="Learn" id="paths" title="Learning paths" blurb="Short guided routes through the library, each ending in a quiz." href="/learn" link="All paths" />
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {paths.map((p) => {
            const steps = p.steps.map((s) => bySlug.get(s.slug)!).filter(Boolean);
            return (
              <Link key={p.id} href={`/learn/${p.id}`} className="glass lvl-card group flex min-w-0 flex-col gap-4 rounded-2xl p-5" style={{ ['--lvl' as string]: '#60a5fa' }}>
                <div className="flex items-start gap-4">
                  <div className="flex shrink-0 -space-x-4">
                    {steps.slice(0, 3).map((a) => (
                      <span key={a.slug} className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-bg">
                        <Thumb article={a} sizes="64px" />
                      </span>
                    ))}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-faint">
                      {p.level} · {p.steps.length} steps
                    </div>
                    <div className="font-display text-xl font-bold text-ink">{p.title}</div>
                    <p className="mt-1 text-sm text-muted">{p.blurb}</p>
                  </div>
                </div>
                <ol className="flex flex-wrap gap-1.5">
                  {steps.map((a, i) => (
                    <li key={a.slug} className="rounded-full border border-line bg-bg/60 px-2.5 py-1 text-xs font-medium text-muted">
                      <span className="text-faint">{i + 1}.</span> {a.title}
                    </li>
                  ))}
                </ol>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 07: by kind */}
      <section aria-labelledby="explore" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <SectionHeader n="07" eyebrow="Browse" id="explore" title="Explore by kind of entry" href="/wiki" link="Open the library" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ENTRY_TYPES.map((t) => {
            const count = articles.filter((a) => a.type === t).length;
            const cover = kindCover(t);
            if (!cover) return null;
            return (
              <Link key={t} href={`/wiki?type=${t}`} className="lvl-card group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-line" style={{ ['--lvl' as string]: spectrumColor(cover.spectrum) }}>
                <div className="absolute inset-0">
                  <Thumb article={cover} sizes="(min-width: 1024px) 300px, 50vw" className="transition duration-700 group-hover:scale-105" />
                </div>
                <div className="on-photo absolute inset-0" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-xl font-bold text-white">{ENTRY_TYPE_LABELS[t].plural}</span>
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold text-white/90">{count}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-white/80">{ENTRY_TYPE_LABELS[t].blurb}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 08: every area of the site */}
      <section aria-labelledby="areas" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <SectionHeader n="08" eyebrow="Everything here" id="areas" title="Explore MetaWiki" blurb="Read, learn, practise, and help build it." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AREAS.map((a) => (
            <Link key={a.href} href={a.href} className="glass lvl-card rounded-2xl p-5" style={{ ['--lvl' as string]: a.color }}>
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-line" style={{ color: a.color }}>
                <AreaIcon name={a.icon} />
              </span>
              <span className="mt-4 block font-display text-xl font-bold text-ink">{a.title}</span>
              <span className="mt-1 block text-sm text-muted">{a.blurb}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 09: how to read */}
      <section aria-labelledby="how-to-read" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <SectionHeader n="09" eyebrow="Reading guide" id="how-to-read" title="How to read MetaWiki" href="/standards" link="Editorial standards" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="glass rounded-2xl p-6">
            <h3 className="font-display text-xl font-bold">Five claim labels</h3>
            <p className="mt-2 text-muted">Every paragraph says what kind of statement it is, so believers and sceptics can both trust what they read.</p>
            <div className="mt-4">
              <ClaimLegend />
            </div>
          </div>
          <div className="glass rounded-2xl p-6">
            <h3 className="font-display text-xl font-bold">Three reading levels</h3>
            <p className="mt-2 text-muted">Switch levels at the top of any article. Your choice is remembered.</p>
            <ol className="mt-5 space-y-4">
              {READING_LEVELS.map((l, i) => (
                <li key={l.id} className="flex gap-4">
                  <span className="spectrum-text font-display text-3xl font-extrabold">{i + 1}</span>
                  <span>
                    <span className="font-semibold text-ink">{l.label}</span>
                    <span className="block text-sm text-muted">{l.blurb}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 10: traditions */}
      <section aria-labelledby="traditions" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <SectionHeader n="10" eyebrow="Index" id="traditions" title="Traditions and fields" />
        <div className="mt-6 flex flex-wrap gap-2">
          {traditions.map((t) => (
            <Link
              key={t}
              href={`/wiki?tradition=${encodeURIComponent(t)}`}
              className="rounded-full border border-line bg-bg/40 px-3.5 py-1.5 text-sm text-muted transition hover:border-line-strong hover:text-ink"
            >
              {t}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function SectionEyebrow({ n, label }: { n: string; label: string }) {
  return (
    <p className="eyebrow">
      <span className="spectrum-text">{n}</span>
      <span className="mx-2 text-line-strong">/</span>
      {label}
    </p>
  );
}
