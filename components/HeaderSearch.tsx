'use client';

import { useMemo, useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createSearch, loadIndex, KIND_LABEL, type IndexDoc } from '@/lib/search';

type Props = { variant?: 'header' | 'hero'; autoFocus?: boolean };

export default function HeaderSearch({ variant = 'header', autoFocus = false }: Props) {
  const router = useRouter();
  const [docs, setDocs] = useState<IndexDoc[] | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  const engine = useMemo(() => (docs ? createSearch(docs) : null), [docs]);
  const results = useMemo(() => {
    if (!engine || query.trim().length < 2) return [];
    return engine.search(query.trim()).slice(0, 7) as unknown as IndexDoc[];
  }, [engine, query]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const ensureIndex = () => {
    if (!docs) loadIndex().then(setDocs);
  };

  const go = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  const hero = variant === 'hero';

  return (
    <div ref={boxRef} className={`relative ${hero ? 'w-full max-w-2xl' : 'w-full max-w-xs'}`}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (results[active] && open) go(results[active].href);
          else if (query.trim()) go(`/search?q=${encodeURIComponent(query.trim())}`);
        }}
      >
        <label htmlFor={`search-${variant}`} className="sr-only">
          Search MetaWiki
        </label>
        <input
          id={`search-${variant}`}
          type="search"
          autoComplete="off"
          autoFocus={autoFocus}
          value={query}
          placeholder={hero ? 'Search concepts, traditions, people, texts…' : 'Search MetaWiki'}
          onFocus={() => {
            ensureIndex();
            setOpen(true);
          }}
          onChange={(e) => {
            ensureIndex();
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((i) => Math.min(i + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((i) => Math.max(i - 1, 0));
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={`search-${variant}-results`}
          aria-activedescendant={results[active] ? `search-${variant}-${results[active].key}` : undefined}
          className={
            hero
              ? 'glass w-full rounded-full px-6 py-4 text-base text-ink placeholder:text-faint shadow-[0_0_40px_rgba(255,255,255,0.06)] outline-none transition focus:border-line-strong'
              : 'w-full rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink placeholder:text-faint outline-none transition focus:border-line-strong'
          }
        />
      </form>
      {open && results.length > 0 && (
        <ul
          id={`search-${variant}-results`}
          role="listbox"
          className="glass absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl py-1 text-left shadow-2xl"
        >
          {results.map((r, i) => (
            <li key={r.key} id={`search-${variant}-${r.key}`} role="option" aria-selected={i === active}>
              <Link
                href={r.href}
                onClick={() => setOpen(false)}
                onMouseEnter={() => setActive(i)}
                className={`block px-4 py-2.5 ${i === active ? 'bg-surface-2' : ''}`}
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold text-ink">{r.title}</span>
                  <span className="shrink-0 text-[0.7rem] font-semibold uppercase tracking-wider text-faint">{KIND_LABEL[r.kind]}</span>
                </span>
                <span className="mt-0.5 line-clamp-1 block text-sm text-muted">{r.summary}</span>
              </Link>
            </li>
          ))}
          <li className="border-t border-line">
            <Link href={`/search?q=${encodeURIComponent(query.trim())}`} onClick={() => setOpen(false)} className="block px-4 py-2 text-sm text-muted hover:text-ink">
              See all results for “{query.trim()}”
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}
