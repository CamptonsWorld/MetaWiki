import type { Metadata } from 'next';
import { Suspense } from 'react';
import SearchResults from '@/components/SearchResults';

export const metadata: Metadata = { title: 'Search', robots: { index: false } };

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <h1 className="mb-6 font-heading text-4xl font-extrabold tracking-tight">Search</h1>
      <Suspense>
        <SearchResults />
      </Suspense>
    </div>
  );
}
