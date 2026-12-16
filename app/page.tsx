import Link from 'next/link';
import ArticleCard from '@/components/ArticleCard';
import ClaimLegend from '@/components/ClaimLegend';
import HeaderSearch from '@/components/HeaderSearch';
import { allTraditions, getArticles, getGlossary, toMeta } from '@/lib/content';
import { ENTRY_TYPES, ENTRY_TYPE_LABELS, READING_LEVELS } from '@/lib/content/schema';
import { SITE } from '@/lib/site';

export default function HomePage() {
  const articles = getArticles();
  const featured = articles.filter((a) => a.featured).map(toMeta);
  const traditions = allTraditions();
  const glossaryCount = getGlossary().length;

  return (
    <div>
      <section className="mx-auto flex max-w-4xl flex-col items-center px-4 pb-16 pt-14 text-center sm:px-6 sm:pt-20">
        <div className="relative h-40 w-40 overflow-hidden rounded-full border border-line bg-black shadow-[0_0_80px_rgba(255,255,255,0.12)] sm:h-52 sm:w-52">
          <video src="/media/logo.mp4" autoPlay loop muted playsInline aria-hidden className="h-full w-full object-cover" />
        </div>
        <h1 className="mt-8 font-heading text-6xl font-extrabold tracking-tight text-ink sm:text-7xl">MetaWiki</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted sm:text-xl">{SITE.tagline}.</p>
        <p className="mt-2 max-w-2xl text-sm text-faint">
          Sourced articles at three reading levels, with every paragraph labelled as history, teaching, interpretation or speculation.
        </p>
        <div className="mt-8 flex w-full justify-center">
          <HeaderSearch variant="hero" />
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-faint">
          <span>{articles.length} entries</span>
          <span>{glossaryCount} glossary terms</span>
          <span>{traditions.length} traditions</span>
        </div>
      </section>

      <section aria-labelledby="start-here" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="start-here" className="font-heading text-3xl font-bold">Start here</h2>
            <p className="mt-1 text-muted">Six entries that open onto the rest of the library.</p>
          </div>
          <Link href="/wiki" className="shrink-0 text-sm font-semibold text-muted hover:text-ink">Browse the library →</Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      </section>

      <section aria-labelledby="explore" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
        <h2 id="explore" className="font-heading text-3xl font-bold">Explore by kind of entry</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ENTRY_TYPES.map((t) => {
            const count = articles.filter((a) => a.type === t).length;
            return (
              <Link key={t} href={`/wiki?type=${t}`} className="glass rounded-2xl p-5 transition hover:border-line-strong">
                <div className="flex items-baseline justify-between">
                  <span className="font-heading text-xl font-bold">{ENTRY_TYPE_LABELS[t].plural}</span>
                  <span className="text-sm text-faint">{count}</span>
                </div>
                <p className="mt-2 text-sm text-muted">{ENTRY_TYPE_LABELS[t].blurb}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="how-to-read" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
        <h2 id="how-to-read" className="font-heading text-3xl font-bold">How to read MetaWiki</h2>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="font-heading text-xl font-semibold">Four claim labels</h3>
            <p className="mt-2 text-muted">
              Every paragraph says what kind of statement it is, so believers and sceptics can both trust what they read.
            </p>
            <div className="mt-4">
              <ClaimLegend />
            </div>
          </div>
          <div>
            <h3 className="font-heading text-xl font-semibold">Three reading levels</h3>
            <p className="mt-2 text-muted">Switch levels at the top of any article. Your choice is remembered.</p>
            <ol className="mt-4 space-y-3">
              {READING_LEVELS.map((l, i) => (
                <li key={l.id} className="glass flex gap-4 rounded-xl p-4">
                  <span className="font-heading text-2xl font-bold text-faint">{i + 1}</span>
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

      <section aria-labelledby="traditions" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
        <h2 id="traditions" className="font-heading text-3xl font-bold">Traditions</h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {traditions.map((t) => (
            <Link key={t} href={`/wiki?tradition=${encodeURIComponent(t)}`} className="rounded-full border border-line px-3.5 py-1.5 text-sm text-muted transition hover:border-line-strong hover:text-ink">
              {t}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
