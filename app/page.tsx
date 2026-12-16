import Link from 'next/link';
import AreaIcon from '@/components/AreaIcon';
import ClaimLegend from '@/components/ClaimLegend';
import Emblem from '@/components/Emblem';
import RecommendedTitles from '@/components/RecommendedTitles';
import DailyTeaching from '@/components/widgets/DailyTeaching';
import DimensionViewer from '@/components/widgets/DimensionViewer';
import SpectrumExplorer from '@/components/widgets/SpectrumExplorer';
import TodayPractice from '@/components/widgets/TodayPractice';
import { allTraditions, getArticles, getGlossary, toMeta } from '@/lib/content';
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

export default function HomePage() {
  const articles = getArticles().map(toMeta);
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const { leading, picks } = getCollections();
  const leadingTitles = leading.map((s) => bySlug.get(s)!).filter(Boolean);
  const [first, ...rest] = leadingTitles;
  const traditions = allTraditions();
  const glossaryCount = getGlossary().length;
  const paths = getPaths();
  const placed = articles.filter((a) => a.spectrum).map((a) => ({ slug: a.slug, title: a.title, spectrum: a.spectrum! }));

  return (
    <div>
      {/* Hero: identity first, no search box (search lives in the header) */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 pt-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:pt-20">
        <div>
          <p className="eyebrow">{SITE.tagline}</p>
          <h1 className="mt-4 font-heading text-6xl font-extrabold leading-[0.95] tracking-tight text-ink sm:text-7xl lg:text-8xl">
            Meta<span className="spectrum-text">Wiki</span>
          </h1>
          <p className="mt-6 max-w-xl text-xl leading-relaxed text-muted">
            Where consciousness science meets the world’s wisdom traditions. Sourced, labelled and free, with every claim marked as history,
            research, teaching, interpretation or speculation.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/wiki" className="rounded-full bg-ink px-5 py-2.5 font-semibold text-bg transition hover:opacity-90">Start reading</Link>
            <Link href="/learn" className="rounded-full border border-line-strong px-5 py-2.5 font-semibold text-ink transition hover:bg-surface-2">Take a learning path</Link>
            <Link href="/practice" className="rounded-full px-5 py-2.5 font-semibold text-muted transition hover:text-ink">Today’s practice →</Link>
          </div>
          <dl className="mt-10 grid max-w-lg grid-cols-4 gap-4">
            {[
              [articles.length, 'entries'],
              [traditions.length, 'traditions'],
              [glossaryCount, 'terms'],
              [paths.length, 'paths'],
            ].map(([n, label]) => (
              <div key={label as string}>
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="block font-heading text-3xl font-bold text-ink">{n}</span>
                  <span className="text-sm text-faint">{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[420px]">
          <svg viewBox="-210 -210 420 420" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden>
            {HAWKINS_LEVELS.map((l, i) => {
              const a0 = (i / HAWKINS_LEVELS.length) * Math.PI * 2 - Math.PI / 2;
              const a1 = ((i + 1) / HAWKINS_LEVELS.length) * Math.PI * 2 - Math.PI / 2 - 0.03;
              const r = 200;
              return (
                <path
                  key={l.name}
                  d={`M ${Math.round(Math.cos(a0) * r * 100) / 100} ${Math.round(Math.sin(a0) * r * 100) / 100} A ${r} ${r} 0 0 1 ${Math.round(Math.cos(a1) * r * 100) / 100} ${Math.round(Math.sin(a1) * r * 100) / 100}`}
                  stroke={l.color}
                  strokeWidth={5}
                  fill="none"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
          <div className="absolute inset-[9%] rounded-full border border-line" />
          <div className="absolute inset-[14%] overflow-hidden rounded-full border border-line bg-black shadow-[0_0_120px_-10px_rgba(129,140,248,0.45)]">
            <video src="/media/logo.mp4" autoPlay loop muted playsInline aria-hidden className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* Leading titles + today */}
      <section aria-labelledby="leading" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 id="leading" className="font-heading text-3xl font-bold">Leading titles</h2>
                <p className="mt-1 text-muted">The library’s flagship entries, chosen by the editors.</p>
              </div>
              <Link href="/wiki" className="shrink-0 text-sm font-semibold text-muted hover:text-ink">Browse the library →</Link>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {first && (
                <Link
                  href={`/wiki/${first.slug}`}
                  className="glass lvl-card group relative overflow-hidden rounded-2xl md:row-span-3"
                  style={{ ['--lvl' as string]: spectrumColor(first.spectrum) }}
                >
                  <div className="aspect-[16/10] overflow-hidden border-b border-line md:aspect-auto md:h-64">
                    <Emblem slug={first.slug} type={first.type} color={spectrumColor(first.spectrum)} className="h-full w-full transition duration-500 group-hover:scale-[1.04]" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-faint">
                      <span className="spectrum-text font-heading text-2xl">#1</span>
                      {ENTRY_TYPE_LABELS[first.type].singular}
                    </div>
                    <h3 className="mt-1 font-heading text-2xl font-bold text-ink">{first.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm text-muted">{first.summary}</p>
                  </div>
                </Link>
              )}
              <ol className="glass divide-y divide-line rounded-2xl md:row-span-3">
                {rest.map((a, i) => {
                  const color = spectrumColor(a.spectrum);
                  return (
                    <li key={a.slug}>
                      <Link href={`/wiki/${a.slug}`} className="group flex items-center gap-3 px-4 py-3 transition hover:bg-surface-2" style={{ ['--lvl' as string]: color }}>
                        <span className="w-6 text-center font-heading text-lg font-bold text-faint group-hover:text-ink">{i + 2}</span>
                        <span className="h-10 w-16 shrink-0 overflow-hidden rounded-md border border-line">
                          <Emblem slug={a.slug} type={a.type} color={color} className="h-full w-full" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold text-ink">{a.title}</span>
                          <span className="flex items-center gap-1.5 text-xs text-faint">
                            {ENTRY_TYPE_LABELS[a.type].singular}
                            {a.spectrum && (
                              <>
                                <span className="lvl-dot ml-1" /> {levelFor(a.spectrum).name}
                              </>
                            )}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
          <div className="grid gap-6">
            <DailyTeaching teachings={getTeachings()} />
            <TodayPractice practices={getPractices()} />
          </div>
        </div>
      </section>

      <section aria-labelledby="recommended" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <RecommendedTitles articles={articles} picks={picks} />
      </section>

      {/* The spectrum */}
      <section aria-labelledby="spectrum" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">The spectrum of consciousness</p>
            <h2 id="spectrum" className="mt-2 font-heading text-3xl font-bold">One scale, many maps</h2>
            <p className="mt-3 text-muted">
              MetaWiki’s colours come from David R. Hawkins’ Map of Consciousness, a seventeen-level scale running from shame to
              enlightenment. We use it as a lens for reflection, not a measurement: each entry is placed thematically, and every
              placement links back to an honest account of where the scale came from.
            </p>
            <div className="mt-5 flex gap-3">
              <Link href="/map" className="rounded-full border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-2">Explore the map</Link>
              <Link href="/wiki/david-r-hawkins" className="rounded-full px-4 py-2 text-sm font-semibold text-muted hover:text-ink">Who was Hawkins? →</Link>
            </div>
          </div>
          <SpectrumExplorer articles={placed} />
        </div>
      </section>

      {/* Dimension viewer */}
      <section aria-labelledby="dimensions" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Interactive</p>
            <h2 id="dimensions" className="mt-2 font-heading text-3xl font-bold">The Dimension Viewer</h2>
            <p className="mt-1 max-w-2xl text-muted">Campton’s journey from the infinite, through the point, the line and the plane, into higher dimensions.</p>
          </div>
          <Link href="/widgets" className="text-sm font-semibold text-muted hover:text-ink">All widgets →</Link>
        </div>
        <div className="mt-6">
          <DimensionViewer height={440} />
        </div>
      </section>

      {/* Areas */}
      <section aria-labelledby="areas" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <h2 id="areas" className="font-heading text-3xl font-bold">Explore MetaWiki</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AREAS.map((a) => (
            <Link key={a.href} href={a.href} className="glass lvl-card rounded-2xl p-5" style={{ ['--lvl' as string]: a.color }}>
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-line" style={{ color: a.color }}>
                <AreaIcon name={a.icon} />
              </span>
              <span className="mt-4 block font-heading text-xl font-bold text-ink">{a.title}</span>
              <span className="mt-1 block text-sm text-muted">{a.blurb}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* By kind */}
      <section aria-labelledby="explore" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <h2 id="explore" className="font-heading text-3xl font-bold">Explore by kind of entry</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ENTRY_TYPES.map((t, i) => {
            const count = articles.filter((a) => a.type === t).length;
            const color = HAWKINS_LEVELS[8 + (i % 9)].color;
            return (
              <Link key={t} href={`/wiki?type=${t}`} className="glass lvl-card group overflow-hidden rounded-2xl" style={{ ['--lvl' as string]: color }}>
                <div className="aspect-[16/9] overflow-hidden border-b border-line">
                  <Emblem slug={`kind-${t}`} type={t} color={color} className="h-full w-full transition duration-500 group-hover:scale-105" />
                </div>
                <div className="p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="font-heading text-lg font-bold">{ENTRY_TYPE_LABELS[t].plural}</span>
                    <span className="text-sm text-faint">{count}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{ENTRY_TYPE_LABELS[t].blurb}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Learning paths */}
      <section aria-labelledby="paths" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 id="paths" className="font-heading text-3xl font-bold">Learning paths</h2>
          <Link href="/learn" className="text-sm font-semibold text-muted hover:text-ink">All paths →</Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {paths.map((p) => (
            <Link key={p.id} href={`/learn/${p.id}`} className="glass lvl-card flex gap-4 rounded-2xl p-5" style={{ ['--lvl' as string]: '#60a5fa' }}>
              <div className="flex -space-x-3">
                {p.steps.slice(0, 3).map((s) => {
                  const a = bySlug.get(s.slug)!;
                  return (
                    <span key={s.slug} className="h-12 w-12 overflow-hidden rounded-full border-2 border-bg">
                      <Emblem slug={a.slug} type={a.type} color={spectrumColor(a.spectrum)} className="h-full w-full" />
                    </span>
                  );
                })}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold uppercase tracking-wider text-faint">{p.level} · {p.steps.length} steps</div>
                <div className="font-heading text-lg font-bold text-ink">{p.title}</div>
                <p className="mt-1 text-sm text-muted">{p.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="how-to-read" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <h2 id="how-to-read" className="font-heading text-3xl font-bold">How to read MetaWiki</h2>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="glass rounded-2xl p-6">
            <h3 className="font-heading text-xl font-semibold">Five claim labels</h3>
            <p className="mt-2 text-muted">Every paragraph says what kind of statement it is, so believers and sceptics can both trust what they read.</p>
            <div className="mt-4">
              <ClaimLegend />
            </div>
          </div>
          <div className="glass rounded-2xl p-6">
            <h3 className="font-heading text-xl font-semibold">Three reading levels</h3>
            <p className="mt-2 text-muted">Switch levels at the top of any article. Your choice is remembered.</p>
            <ol className="mt-4 space-y-3">
              {READING_LEVELS.map((l, i) => (
                <li key={l.id} className="flex gap-4">
                  <span className="spectrum-text font-heading text-2xl font-bold">{i + 1}</span>
                  <span>
                    <span className="font-semibold text-ink">{l.label}</span>
                    <span className="block text-sm text-muted">{l.blurb}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted">
              Read more in the <Link href="/standards" className="underline underline-offset-2 hover:text-ink">editorial standards</Link>.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="traditions" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <h2 id="traditions" className="font-heading text-3xl font-bold">Traditions and fields</h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {traditions.map((t) => (
            <Link key={t} href={`/wiki?tradition=${encodeURIComponent(t)}`} className="rounded-full border border-line bg-bg/40 px-3.5 py-1.5 text-sm text-muted transition hover:border-line-strong hover:text-ink">
              {t}
            </Link>
          ))}
        </div>
      </section>

    </div>
  );
}
