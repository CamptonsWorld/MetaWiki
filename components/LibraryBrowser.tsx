'use client';

import { useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import ArticleCard from './ArticleCard';
import type { ArticleMeta } from '@/lib/content';
import { ENTRY_TYPES, ENTRY_TYPE_LABELS, type EntryType } from '@/lib/content/schema';

export default function LibraryBrowser({ articles, traditions }: { articles: ArticleMeta[]; traditions: string[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const type = params.get('type') as EntryType | null;
  const tradition = params.get('tradition');
  const sort = params.get('sort') === 'spectrum' ? 'spectrum' : 'title';

  const setFilter = (key: 'type' | 'tradition' | 'sort', value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const filtered = useMemo(
    () =>
      articles
        .filter((a) => (!type || a.type === type) && (!tradition || a.traditions.includes(tradition)))
        .sort((a, b) => (sort === 'spectrum' ? (b.spectrum ?? 0) - (a.spectrum ?? 0) || a.title.localeCompare(b.title) : a.title.localeCompare(b.title))),
    [articles, type, tradition, sort],
  );

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm transition ${active ? 'border-ink bg-ink text-bg' : 'border-line text-muted hover:border-line-strong hover:text-ink'}`;

  return (
    <div>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          <button type="button" className={chip(!type)} aria-pressed={!type} onClick={() => setFilter('type', null)}>
            All types
          </button>
          {ENTRY_TYPES.filter((t) => articles.some((a) => a.type === t)).map((t) => (
            <button key={t} type="button" className={chip(type === t)} aria-pressed={type === t} onClick={() => setFilter('type', type === t ? null : t)}>
              {ENTRY_TYPE_LABELS[t].plural}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by tradition">
          {traditions.map((t) => (
            <button key={t} type="button" className={`${chip(tradition === t)} text-xs`} aria-pressed={tradition === t} onClick={() => setFilter('tradition', tradition === t ? null : t)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-faint" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
          {type ? ` · ${ENTRY_TYPE_LABELS[type].plural}` : ''}
          {tradition ? ` · ${tradition}` : ''}
        </p>
        <div className="flex items-center gap-1 text-sm" role="group" aria-label="Sort">
          <span className="mr-1 text-faint">Sort</span>
          <button type="button" className={chip(sort === 'title')} aria-pressed={sort === 'title'} onClick={() => setFilter('sort', null)}>A–Z</button>
          <button type="button" className={chip(sort === 'spectrum')} aria-pressed={sort === 'spectrum'} onClick={() => setFilter('sort', 'spectrum')}>
            <span className="spectrum-text font-semibold">Spectrum</span>
          </button>
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((a) => (
          <ArticleCard key={a.slug} article={a} />
        ))}
      </div>
    </div>
  );
}
