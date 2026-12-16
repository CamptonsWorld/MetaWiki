import type { Metadata } from 'next';
import Link from 'next/link';
import SpectrumExplorer from '@/components/widgets/SpectrumExplorer';
import { getArticles, getPage } from '@/lib/content';
import { HAWKINS_LEVELS, levelFor } from '@/lib/hawkins';
import { editUrl, formatDate } from '@/lib/site';

const page = getPage('map-of-consciousness');

export const metadata: Metadata = { title: 'The Map of Consciousness', description: page.summary };

const BANDS = [
  { id: 'force', title: 'Force', blurb: 'Below 200: states Hawkins described as draining and destructive.' },
  { id: 'power', title: 'Power', blurb: '200 to 500: from courage and honesty to reason and love.' },
  { id: 'transcendent', title: 'Transcendence', blurb: '540 and above: joy, peace and the states mystics describe.' },
] as const;

export default function MapPage() {
  const articles = getArticles();
  const placed = articles.filter((a) => a.spectrum).map((a) => ({ slug: a.slug, title: a.title, spectrum: a.spectrum! }));
  const levels = [...HAWKINS_LEVELS].reverse();

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <p className="eyebrow">A lens, not a measurement</p>
      <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">
        The Map of <span className="spectrum-text">Consciousness</span>
      </h1>
      <p className="mt-4 max-w-3xl text-lg text-muted">{page.summary}</p>
      <p className="mt-2 text-sm text-faint">
        Updated {formatDate(page.updated)} ·{' '}
        <a href={editUrl(page.sourcePath)} target="_blank" rel="noopener noreferrer" className="hover:text-ink">Suggest an edit</a> ·{' '}
        <Link href="/wiki/david-r-hawkins" className="hover:text-ink">About David R. Hawkins</Link>
      </p>

      <div className="mt-10">
        <SpectrumExplorer articles={placed} />
      </div>

      <section aria-labelledby="levels" className="mt-16">
        <h2 id="levels" className="font-heading text-3xl font-bold">The seventeen levels</h2>
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          {BANDS.map((band) => (
            <div key={band.id}>
              <h3 className="font-heading text-xl font-bold">{band.title}</h3>
              <p className="mt-1 text-sm text-muted">{band.blurb}</p>
              <ol className="mt-4 space-y-2">
                {levels
                  .filter((l) => l.band === band.id)
                  .map((l) => {
                    const here = placed.filter((a) => levelFor(a.spectrum).name === l.name);
                    return (
                      <li key={l.name} id={`level-${l.loc}`} className="glass scroll-mt-24 rounded-xl p-3" style={{ ['--lvl' as string]: l.color }}>
                        <div className="flex items-center gap-3">
                          <span className="h-9 w-1.5 rounded-full" style={{ background: l.color, boxShadow: `0 0 12px ${l.color}` }} />
                          <span className="w-12 font-heading text-lg font-bold" style={{ color: l.color }}>{l.loc}</span>
                          <span className="flex-1">
                            <span className="block font-semibold text-ink">{l.name}</span>
                            <span className="text-xs text-faint">{l.emotion} · {l.view}</span>
                          </span>
                        </div>
                        {here.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5 pl-[4.5rem]">
                            {here.map((a) => (
                              <Link key={a.slug} href={`/wiki/${a.slug}`} className="rounded-full border border-line px-2 py-0.5 text-xs text-muted hover:border-line-strong hover:text-ink">
                                {a.title}
                              </Link>
                            ))}
                          </div>
                        )}
                      </li>
                    );
                  })}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <article className="mx-auto mt-16 max-w-3xl">
        <h2 className="font-heading text-3xl font-bold">Where the map comes from</h2>
        <div className="mw-prose mt-4" dangerouslySetInnerHTML={{ __html: page.body.html }} />
        {page.sources.length > 0 && (
          <section aria-labelledby="map-sources" className="mt-12">
            <h2 id="map-sources" className="border-b border-line pb-2 font-heading text-2xl font-bold">Sources</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm text-muted">
              {page.sources.map((s, i) => (
                <li key={i}>
                  {s.author && <span>{s.author}{s.year ? ` (${s.year})` : ''}. </span>}
                  <cite className="font-medium not-italic text-ink">{s.title}</cite>
                  {s.publisher && <span>. {s.publisher}</span>}
                </li>
              ))}
            </ol>
          </section>
        )}
      </article>
    </div>
  );
}
