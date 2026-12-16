'use client';

import { useEffect, useState } from 'react';
import type { RenderedLevel } from '@/lib/content/markdown';
import type { ReadingLevelId } from '@/lib/content/schema';

const STORAGE_KEY = 'mw-reading-level';
const BLURBS: Record<ReadingLevelId, string> = {
  intro: 'The essentials',
  deeper: 'Ideas and history in depth',
  scholarly: 'Debates and sources',
};

/**
 * Shows one reading level at a time. All levels are in the HTML (good for search engines
 * and for readers without JavaScript); the tabs only change which one is visible.
 */
export default function ArticleReader({ levels, aside }: { levels: RenderedLevel[]; aside?: React.ReactNode }) {
  const [active, setActive] = useState<ReadingLevelId>('intro');
  const [hideClaims, setHideClaims] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Restore the reader's preferred level, or follow a #deeper-… link.
    const fromHash = levels.find((l) => window.location.hash.startsWith(`#${l.id}-`) || window.location.hash === `#level-${l.id}`);
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    const choice = fromHash?.id ?? levels.find((l) => l.id === saved)?.id;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser-only state after mount
    if (choice) setActive(choice);
    setReady(true);
  }, [levels]);

  const choose = (id: ReadingLevelId) => {
    setActive(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {}
  };

  const current = levels.find((l) => l.id === active) ?? levels[0];

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-12">
    <div className="min-w-0">
      <div className="sticky top-16 z-20 -mx-4 mb-6 border-b border-line bg-bg/85 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-2xl sm:border sm:px-3">
        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Reading level" className="flex gap-1 rounded-full border border-line p-1">
            {levels.map((l) => (
              <button
                key={l.id}
                role="tab"
                type="button"
                id={`tab-${l.id}`}
                aria-selected={l.id === current.id}
                aria-controls={`level-${l.id}`}
                onClick={() => choose(l.id)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  l.id === current.id ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <span className="hidden text-sm text-faint md:inline">{BLURBS[current.id]}</span>
          <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={!hideClaims} onChange={(e) => setHideClaims(!e.target.checked)} className="accent-current" />
            Claim labels
          </label>
        </div>
      </div>

      {levels.map((l) => (
        <section
          key={l.id}
          id={`level-${l.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${l.id}`}
          hidden={ready ? l.id !== current.id : l.id !== 'intro'}
          data-hide-claims={hideClaims}
          className="mw-prose"
          dangerouslySetInnerHTML={{ __html: l.html }}
        />
      ))}

      {levels.length > 1 && (
        <nav aria-label="Continue reading" className="mt-10 flex flex-wrap gap-3">
          {levels
            .filter((l) => l.id !== current.id)
            .map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  choose(l.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="glass rounded-full px-4 py-2 text-sm font-medium text-muted transition hover:border-line-strong hover:text-ink"
              >
                Read the {l.label} level →
              </button>
            ))}
        </nav>
      )}
    </div>
    <aside className="mt-12 space-y-6 lg:mt-0">
      {current.toc.length > 0 && (
        <nav aria-label="On this page" className="glass rounded-2xl p-5 lg:sticky lg:top-24">
          <div className="text-xs font-semibold uppercase tracking-wider text-faint">On this page · {current.label}</div>
          <ol className="mt-3 space-y-2 text-sm">
            {current.toc.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`} className="text-muted transition hover:text-ink">
                  {t.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      {aside}
    </aside>
    </div>
  );
}
