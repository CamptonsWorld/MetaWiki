import type { Metadata } from 'next';
import { Suspense } from 'react';
import Forum from '@/components/forum/Forum';
import ForumBanner from '@/components/forum/ForumBanner';
import { forumData } from './data';

export const metadata: Metadata = { title: 'Forum', description: 'Discuss consciousness science, traditions, texts and practice with other readers. A preview of the MetaWiki community.' };

export default function ForumPage() {
  const { categories, seed } = forumData();
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <p className="eyebrow">Community</p>
      <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">Forum</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">Ask questions, run reading groups and compare notes on practice. Believers and sceptics welcome.</p>
      <div className="mt-6">
        <ForumBanner />
      </div>
      <div className="mt-8">
        <Suspense fallback={<p className="text-muted">Loading discussions…</p>}>
          <Forum categories={categories} seed={seed} />
        </Suspense>
      </div>
    </div>
  );
}
