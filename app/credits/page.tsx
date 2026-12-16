import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getArticles } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Image credits',
  description: 'Who made each picture on MetaWiki, under what licence, and where it comes from.',
  alternates: { canonical: '/credits' },
};

const CHOSEN = {
  'wikipedia-lead-image': 'The lead image of the Wikipedia article',
  'wikipedia-page-image': 'The first picture in the Wikipedia article',
  editor: 'Chosen by the editors from Wikimedia Commons',
} as const;

export default function CreditsPage() {
  const withImages = getArticles().filter((a) => a.thumb);
  const without = getArticles().filter((a) => !a.thumb);
  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-12 sm:px-6">
      <p className="eyebrow">About the pictures</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Image credits</h1>
      <p className="mt-4 max-w-3xl text-lg text-muted">
        Each entry shows the picture Wikipedia uses for the same topic, so what you see here matches what you would see there. Every picture
        comes from Wikimedia Commons and is in the public domain or under a Creative Commons licence that allows reuse. The list below names
        each author and licence. Pictures under a ShareAlike licence stay under that licence here.
      </p>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        {withImages.map((a) => {
          const t = a.thumb!;
          return (
            <li key={a.slug} className="flex gap-5 py-5">
              <Link href={`/wiki/${a.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line">
                <Image src={t.src} alt="" width={t.width} height={t.height} sizes="96px" className="h-full w-full object-cover" />
              </Link>
              <div className="min-w-0 text-sm">
                <Link href={`/wiki/${a.slug}`} className="font-display text-lg font-bold text-ink hover:underline">
                  {a.title}
                </Link>
                <p className="mt-1 text-muted">
                  <a href={t.fileUrl} target="_blank" rel="noopener noreferrer" className="text-ink underline decoration-line-strong underline-offset-2 hover:decoration-current">
                    {t.file.replace(/_/g, ' ')}
                  </a>{' '}
                  by {t.artist}.{' '}
                  {t.licenceUrl ? (
                    <a href={t.licenceUrl} target="_blank" rel="noopener noreferrer license" className="underline decoration-line-strong underline-offset-2 hover:text-ink">
                      {t.licence}
                    </a>
                  ) : (
                    t.licence
                  )}
                  .
                </p>
                <p className="mt-1 text-faint">
                  {CHOSEN[t.chosen]}
                  {t.wikipedia && (
                    <>
                      {' '}
                      <a href={t.wikipedia} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-ink">
                        {decodeURIComponent(t.wikipedia.split('/wiki/')[1] ?? '').replace(/_/g, ' ')}
                      </a>
                    </>
                  )}
                  .
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      {without.length > 0 && (
        <p className="mt-8 text-sm text-muted">
          These entries show a drawn emblem because Wikipedia has no freely licensed picture for them yet:{' '}
          {without.map((a, i) => (
            <span key={a.slug}>
              {i > 0 && ', '}
              <Link href={`/wiki/${a.slug}`} className="text-ink hover:underline">
                {a.title}
              </Link>
            </span>
          ))}
          .
        </p>
      )}
      <p className="mt-8 text-sm text-faint">
        Pictures are fetched by a script (<code>npm run images</code>) that a GitHub Action runs whenever an article changes. See the{' '}
        <a href="https://github.com/CamptonsWorld/MetaWiki/blob/main/docs/content-guide.md" className="underline underline-offset-2 hover:text-ink">
          content guide
        </a>{' '}
        to choose a different picture for an entry.
      </p>
    </div>
  );
}
