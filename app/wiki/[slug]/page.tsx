import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleReader from '@/components/ArticleReader';
import ArticleCard from '@/components/ArticleCard';
import CiteThis from '@/components/CiteThis';
import Emblem from '@/components/Emblem';
import Thumb from '@/components/Thumb';
import ReadingTracker from '@/components/ReadingTracker';
import SpectrumMeter from '@/components/SpectrumMeter';
import { spectrumColor } from '@/lib/hawkins';
import { getArticle, getArticles, toMeta } from '@/lib/content';
import { ENTRY_TYPE_LABELS, type Source } from '@/lib/content/schema';
import { editUrl, formatDate, historyUrl, SITE } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/wiki/${slug}` },
    openGraph: { title: article.title, description: article.summary, type: 'article', url: `/wiki/${slug}` },
  };
}

function SourceLine({ source }: { source: Source }) {
  const parts = [source.author, source.year ? `(${source.year})` : null].filter(Boolean).join(' ');
  return (
    <>
      {parts && <span>{parts}. </span>}
      {source.url ? (
        <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline decoration-line-strong underline-offset-2 hover:decoration-current">
          <cite className="not-italic">{source.title}</cite>
        </a>
      ) : (
        <cite className="font-medium not-italic text-ink">{source.title}</cite>
      )}
      {source.publisher && <span>. {source.publisher}</span>}
      {source.note && <span className="text-faint"> {source.note}</span>}
    </>
  );
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const related = article.related.map((r) => getArticle(r)).filter((a) => a !== undefined);
  const typeLabel = ENTRY_TYPE_LABELS[article.type];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.summary,
    dateModified: article.updated,
    url: `${SITE.url}/wiki/${slug}`,
    publisher: { '@type': 'Organization', name: SITE.name },
    citation: article.sources.map((s) => ({ '@type': 'CreativeWork', name: s.title, author: s.author, url: s.url })),
  };

  const color = spectrumColor(article.spectrum);
  const infobox = (
    <div className="glass overflow-hidden rounded-2xl">
      {article.thumb ? (
        <figure className="border-b border-line">
          <div className="overflow-hidden bg-black/40" style={{ aspectRatio: Math.min(16 / 9, Math.max(4 / 5, article.thumb.width / article.thumb.height)) }}>
            <Thumb article={article} sizes="(min-width: 1024px) 320px, 100vw" alt={article.thumb.alt} priority />
          </div>
          <figcaption className="px-5 pt-3 text-xs leading-relaxed text-faint">
            {article.thumb.chosen === 'editor' ? 'Image chosen by the editors' : 'The image Wikipedia shows for this topic'}.{' '}
            <a href={article.thumb.fileUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-ink">
              {article.thumb.artist}
            </a>
            ,{' '}
            {article.thumb.licenceUrl ? (
              <a href={article.thumb.licenceUrl} target="_blank" rel="noopener noreferrer license" className="underline decoration-line-strong underline-offset-2 hover:text-ink">
                {article.thumb.licence}
              </a>
            ) : (
              article.thumb.licence
            )}
            , via Wikimedia Commons.
          </figcaption>
        </figure>
      ) : (
        <div className="aspect-[16/9] border-b border-line">
          <Emblem slug={article.slug} type={article.type} color={color} className="h-full w-full" />
        </div>
      )}
      <div className="p-5">
      <div className="font-heading text-lg font-bold text-ink">{article.title}</div>
      <dl className="mt-3 divide-y divide-line text-sm">
        <div className="flex gap-3 py-2">
          <dt className="w-24 shrink-0 text-faint">Type</dt>
          <dd className="text-muted">
            <Link href={`/wiki?type=${article.type}`} className="hover:text-ink">{typeLabel.singular}</Link>
          </dd>
        </div>
        {article.traditions.length > 0 && (
          <div className="flex gap-3 py-2">
            <dt className="w-24 shrink-0 text-faint">Traditions</dt>
            <dd className="text-muted">
              {article.traditions.map((t, i) => (
                <span key={t}>
                  {i > 0 && ', '}
                  <Link href={`/wiki?tradition=${encodeURIComponent(t)}`} className="hover:text-ink">{t}</Link>
                </span>
              ))}
            </dd>
          </div>
        )}
        {article.era && (
          <div className="flex gap-3 py-2">
            <dt className="w-24 shrink-0 text-faint">Era</dt>
            <dd className="text-muted">{article.era}</dd>
          </div>
        )}
        {article.wikipedia && (
          <div className="flex gap-3 py-2">
            <dt className="w-24 shrink-0 text-faint">Wikipedia</dt>
            <dd className="text-muted">
              <a
                href={article.thumb?.wikipedia ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(article.wikipedia.replace(/ /g, '_'))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink"
              >
                {article.wikipedia} ↗
              </a>
            </dd>
          </div>
        )}
        {article.facts.map((f) => (
          <div key={f.label} className="flex gap-3 py-2">
            <dt className="w-24 shrink-0 text-faint">{f.label}</dt>
            <dd className="text-muted">{f.value}</dd>
          </div>
        ))}
      </dl>
      {article.spectrum && (
        <div className="mt-4 border-t border-line pt-4">
          <SpectrumMeter loc={article.spectrum} note={article.spectrumNote} />
        </div>
      )}
      </div>
    </div>
  );

  return (
    <article className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pt-12" style={{ ['--lvl' as string]: color }}>
      <ReadingTracker slug={article.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-faint">
        <Link href="/wiki" className="hover:text-ink">Articles</Link>
        <span className="mx-2">/</span>
        <Link href={`/wiki?type=${article.type}`} className="hover:text-ink">{typeLabel.plural}</Link>
      </nav>

      <header className="mt-4 max-w-3xl">
        <div className="mb-3 h-1 w-16 rounded-full" style={{ background: color, boxShadow: `0 0 18px ${color}` }} />
        <h1 className="font-heading text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{article.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{article.summary}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-faint">
          {article.status === 'reviewed' ? (
            <span className="rounded-full border border-line-strong px-2.5 py-0.5 font-semibold text-ink">Reviewed{article.reviewedBy ? ` by ${article.reviewedBy}` : ''}</span>
          ) : (
            <span className="rounded-full border border-dashed border-line-strong px-2.5 py-0.5 font-semibold text-muted">Draft</span>
          )}
          <span>Updated {formatDate(article.updated)}</span>
          <span>{article.readingMinutes} min read (all levels)</span>
          <a href={editUrl(article.sourcePath)} target="_blank" rel="noopener noreferrer" className="hover:text-ink">Suggest an edit</a>
          <a href={historyUrl(article.sourcePath)} target="_blank" rel="noopener noreferrer" className="hover:text-ink">History</a>
        </div>
        {article.status === 'draft' && (
          <p className="mt-5 rounded-xl border border-dashed border-line-strong px-4 py-3 text-sm text-muted">
            This article is a draft. It has not yet been checked against its sources by a MetaWiki editor. See the{' '}
            <Link href="/standards" className="underline underline-offset-2 hover:text-ink">editorial standards</Link>.
          </p>
        )}
      </header>

      <div className="mt-10">
        <ArticleReader levels={article.levels} aside={infobox} />
      </div>

      <section aria-labelledby="sources" className="mt-16 max-w-3xl">
        <h2 id="sources" className="border-b border-line pb-2 font-heading text-2xl font-bold">Sources and further reading</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-6 text-sm leading-relaxed text-muted marker:text-faint">
          {article.sources.map((s, i) => (
            <li key={i}><SourceLine source={s} /></li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="cite" className="mt-12 max-w-3xl">
        <h2 id="cite" className="border-b border-line pb-2 font-heading text-2xl font-bold">Cite this page</h2>
        <div className="mt-4">
          <CiteThis title={article.title} slug={article.slug} updated={article.updated} />
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-16">
          <h2 id="related" className="font-heading text-2xl font-bold">Read next</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ArticleCard key={r.slug} article={toMeta(r)} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
