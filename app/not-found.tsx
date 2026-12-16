import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wider text-faint">404</p>
      <h1 className="mt-3 font-heading text-4xl font-extrabold">This page is not in the library yet</h1>
      <p className="mt-4 text-muted">It may have moved, or it may not have been written. Try searching, or browse the library.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/wiki" className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-bg">Browse the library</Link>
        <Link href="/search" className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-muted hover:text-ink">Search</Link>
      </div>
    </div>
  );
}
