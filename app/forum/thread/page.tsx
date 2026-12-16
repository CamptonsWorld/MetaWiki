import type { Metadata } from 'next';
import { Suspense } from 'react';
import ForumBanner from '@/components/forum/ForumBanner';
import ThreadView from '@/components/forum/ThreadView';
import { forumData } from '../data';

export const metadata: Metadata = { title: 'Thread · Forum', robots: { index: false } };

export default function ThreadPage() {
  const { categories, seed } = forumData();
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <Suspense fallback={<p className="text-muted">Loading thread…</p>}>
        <ThreadView categories={categories} seed={seed} />
      </Suspense>
      <div className="mt-10">
        <ForumBanner />
      </div>
    </div>
  );
}
