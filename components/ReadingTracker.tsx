'use client';

import { useEffect } from 'react';
import { HISTORY_KEY, readStore, writeStore, EMPTY_LIST } from '@/lib/store';

/** Remembers which articles this reader has opened, most recent first, in their own browser only. */
export default function ReadingTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const prev = readStore<string[]>(HISTORY_KEY, EMPTY_LIST);
    writeStore(HISTORY_KEY, [slug, ...prev.filter((s) => s !== slug)].slice(0, 50));
  }, [slug]);
  return null;
}
