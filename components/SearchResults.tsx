'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import HeaderSearch from './HeaderSearch';
import { createSearch, loadIndex, KIND_LABEL, type IndexDoc } from '@/lib/search';

export default function SearchResults() {
  const query = useSearchParams().get('q')?.trim() ?? '';
  const [docs, setDocs] = useState<IndexDoc[] | null>(null);

  useEffect(() => {
    loadIndex().then(setDocs);
  }, []);

  const results = useMemo(() => {
    if (!docs || !query) return [];
    const engine = createSearch(docs);
    const strict = engine.search(query);
    const hits = strict.length ? strict : engine.search(query, { combineWith: 'OR' });
    return hits as unknown as IndexDoc[];
  }, [docs, query]);

  return (
    <div>
      <HeaderSearch variant="hero" />
      {query && (
        <p className="mt-6 text-sm text-faint" aria-live="polite">
          {docs ? `${results.length} ${results.length === 1 ? 'result' : 'results'} for “${query}”` : 'Searching…'}
        </p>
      )}
      <ol className="mt-4 space-y-3">
        {results.map((r) => (
          <li key={r.key}>
            <Link href={r.href} className="glass block rounded-2xl p-5 transition hover:border-line-strong">
              <div className="text-[0.7rem] font-semibold uppercase tracking-wider text-faint">{KIND_LABEL[r.kind]}</div>
              <div className="mt-1 font-heading text-xl font-bold text-ink">{r.title}</div>
              <p className="mt-1.5 text-sm text-muted">{r.summary}</p>
            </Link>
          </li>
        ))}
      </ol>
      {docs && query && results.length === 0 && (
        <p className="mt-6 text-muted">
          Nothing matched. Try a broader word, or browse the <Link href="/wiki" className="underline underline-offset-2">Library</Link> and{' '}
          <Link href="/glossary" className="underline underline-offset-2">Glossary</Link>.
        </p>
      )}
    </div>
  );
}
