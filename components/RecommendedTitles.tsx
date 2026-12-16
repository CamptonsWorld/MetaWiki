'use client';

import type { ArticleMeta } from '@/lib/content';
import { recommend } from '@/lib/recommend';
import { EMPTY_LIST, HISTORY_KEY, useStore } from '@/lib/store';
import ArticleCard from './ArticleCard';

export default function RecommendedTitles({ articles, picks, count = 4 }: { articles: ArticleMeta[]; picks: string[]; count?: number }) {
  const [history, setHistory] = useStore<string[]>(HISTORY_KEY, EMPTY_LIST);
  const { list, personal } = recommend(articles, history, picks, count);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="recommended" className="font-heading text-3xl font-bold">Recommended for you</h2>
          <p className="mt-1 text-muted">
            {personal ? 'Based on what you have read here. Your history stays in this browser.' : 'Editor picks to start with. Read a few entries and this list will adapt to you.'}
          </p>
        </div>
        {personal && (
          <button type="button" onClick={() => setHistory([])} className="text-sm font-semibold text-faint hover:text-ink">
            Clear my history
          </button>
        )}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((a) => (
          <ArticleCard key={a.slug} article={a} size="sm" />
        ))}
      </div>
    </div>
  );
}
