import type { Metadata } from 'next';
import { Suspense } from 'react';
import LibraryBrowser from '@/components/LibraryBrowser';
import ArticleCard from '@/components/ArticleCard';
import { allTraditions, getArticles, toMeta } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Library',
  description: 'Browse every MetaWiki entry by type and tradition: concepts, traditions, people, texts, practices and symbols.',
};

export default function LibraryPage() {
  const articles = getArticles().map(toMeta);
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">Library</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Every entry has an Introduction for newcomers and deeper levels for serious study. Filter by the kind of entry or by tradition.
      </p>
      <div className="mt-8">
        <Suspense
          fallback={
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((a) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          }
        >
          <LibraryBrowser articles={articles} traditions={allTraditions()} />
        </Suspense>
      </div>
    </div>
  );
}
