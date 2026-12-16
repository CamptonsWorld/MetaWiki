'use client';

import Link from 'next/link';
import { useState } from 'react';
import { HAWKINS_LEVELS, levelFor, MAP_DISCLAIMER } from '@/lib/hawkins';

export type SpectrumArticle = { slug: string; title: string; spectrum: number };

const BAND_LABEL = { force: 'Force (below 200)', power: 'Power (200 to 500)', transcendent: 'Transcendence (540 and above)' } as const;

/** Walk the 17 levels of the Map of Consciousness and see which entries MetaWiki places at each. */
export default function SpectrumExplorer({ articles, initial = 'Reason', compact = false }: { articles: SpectrumArticle[]; initial?: string; compact?: boolean }) {
  const [index, setIndex] = useState(Math.max(0, HAWKINS_LEVELS.findIndex((l) => l.name === initial)));
  const level = HAWKINS_LEVELS[index];
  const here = articles.filter((a) => levelFor(a.spectrum).name === level.name);

  return (
    <div className="glass rounded-2xl p-5 sm:p-6" style={{ ['--lvl' as string]: level.color }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="eyebrow">Spectrum explorer</span>
        <span className="text-xs text-faint">{BAND_LABEL[level.band]}</span>
      </div>
      <div className="mt-4 grid grid-cols-[repeat(17,minmax(0,1fr))] gap-[3px]" role="radiogroup" aria-label="Level of consciousness">
        {HAWKINS_LEVELS.map((l, i) => {
          const count = articles.filter((a) => levelFor(a.spectrum).name === l.name).length;
          return (
            <button
              key={l.name}
              type="button"
              role="radio"
              aria-checked={i === index}
              aria-label={`${l.name}, ${l.loc}${count ? `, ${count} entries` : ''}`}
              title={`${l.name} · ${l.loc}`}
              onClick={() => setIndex(i)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') setIndex((x) => Math.min(HAWKINS_LEVELS.length - 1, x + 1));
                if (e.key === 'ArrowLeft') setIndex((x) => Math.max(0, x - 1));
              }}
              className="group relative h-12 rounded-md transition sm:h-14"
              style={{ background: l.color, opacity: i === index ? 1 : 0.55, outline: i === index ? '2px solid var(--mw-ink)' : undefined, outlineOffset: 2 }}
            >
              {count > 0 && <span className="absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-black/60" />}
            </button>
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-[0.65rem] uppercase tracking-wider text-faint">
        <span>Shame · 20</span>
        <span>Courage · 200</span>
        <span>Enlightenment · 700+</span>
      </div>

      <div className={`mt-5 grid gap-5 ${compact ? '' : 'md:grid-cols-[1fr_1.2fr]'}`}>
        <div>
          <div className="flex items-baseline gap-3">
            <span className="font-heading text-4xl font-extrabold" style={{ color: level.color }}>{level.loc}</span>
            <span className="font-heading text-2xl font-bold text-ink">{level.name}</span>
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div>
              <dt className="text-faint">Emotion</dt>
              <dd className="text-ink">{level.emotion}</dd>
            </div>
            <div>
              <dt className="text-faint">View of life</dt>
              <dd className="text-ink">{level.view}</dd>
            </div>
          </dl>
        </div>
        <div>
          <div className="text-sm text-faint">{here.length ? 'Entries placed here' : 'No entries placed here yet'}</div>
          <ul className="mt-2 flex flex-wrap gap-2">
            {here.map((a) => (
              <li key={a.slug}>
                <Link href={`/wiki/${a.slug}`} className="lvl-card flex items-center gap-2 rounded-full border border-line px-3 py-1 text-sm text-ink">
                  <span className="lvl-dot" />
                  {a.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-5 text-xs leading-relaxed text-faint">
        {MAP_DISCLAIMER} <Link href="/map" className="underline underline-offset-2 hover:text-ink">Read about the map</Link>
      </p>
    </div>
  );
}
