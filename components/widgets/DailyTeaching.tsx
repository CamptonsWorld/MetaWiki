'use client';

import Link from 'next/link';
import { useState } from 'react';
import { dayNumber, useToday } from '@/lib/store';

export type TeachingItem = { text: string; author: string; source: string; article?: string };

export default function DailyTeaching({ teachings }: { teachings: TeachingItem[] }) {
  const today = useToday();
  const [offset, setOffset] = useState(0);
  const index = (((dayNumber(today) + offset) % teachings.length) + teachings.length) % teachings.length;
  const t = teachings[index];
  return (
    <figure className="glass relative flex h-full flex-col overflow-hidden rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <span className="eyebrow">{offset === 0 ? 'Teaching of the day' : 'Another teaching'}</span>
        <button
          type="button"
          onClick={() => setOffset((o) => o + 1)}
          className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted transition hover:border-line-strong hover:text-ink"
        >
          Next
        </button>
      </div>
      <span aria-hidden className="spectrum-text mt-3 font-heading text-6xl leading-none">“</span>
      <blockquote className="-mt-4 flex-1 font-heading text-xl leading-snug text-ink" aria-live="polite">
        {t.text}
      </blockquote>
      <figcaption className="mt-4 text-sm text-muted">
        <span className="font-semibold text-ink">{t.author}</span>
        <span className="block text-xs text-faint">{t.source}</span>
        {t.article && (
          <Link href={`/wiki/${t.article}`} className="mt-2 inline-block text-xs font-semibold text-muted hover:text-ink">
            Read the article →
          </Link>
        )}
      </figcaption>
    </figure>
  );
}
