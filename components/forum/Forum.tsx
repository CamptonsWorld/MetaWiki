'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { lastActivity, useForum, type Category, type Thread } from '@/lib/forum';

export default function Forum({ categories, seed }: { categories: Category[]; seed: Thread[] }) {
  const forum = useForum(seed);
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const active = params.get('c');
  const [composing, setComposing] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState(active ?? categories[0].id);

  const shown = forum.threads.filter((t) => !active || t.category === active);
  const catOf = (id: string) => categories.find((c) => c.id === id);

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside className="space-y-2">
        <button
          type="button"
          onClick={() => router.replace(pathname, { scroll: false })}
          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${!active ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink'}`}
        >
          <span className="font-semibold">All discussions</span>
          <span className="text-faint">{forum.threads.length}</span>
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => router.replace(`${pathname}?c=${c.id}`, { scroll: false })}
            className={`block w-full rounded-xl px-3 py-2 text-left text-sm transition ${active === c.id ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink'}`}
          >
            <span className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color, boxShadow: `0 0 8px ${c.color}` }} />
                {c.name}
              </span>
              <span className="text-faint">{forum.threads.filter((t) => t.category === c.id).length}</span>
            </span>
            <span className="mt-0.5 block pl-[1.125rem] text-xs text-faint">{c.blurb}</span>
          </button>
        ))}
        <div className="glass mt-4 rounded-xl p-3 text-sm">
          <label htmlFor="forum-name" className="text-xs font-semibold uppercase tracking-wider text-faint">Your display name</label>
          <input
            id="forum-name"
            value={forum.name === 'Guest' ? '' : forum.name}
            placeholder="Guest"
            onChange={(e) => forum.setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-ink outline-none focus:border-line-strong"
          />
          <p className="mt-1 text-xs text-faint">Saved in this browser only.</p>
        </div>
      </aside>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-2xl font-bold">{active ? catOf(active)?.name : 'All discussions'}</h2>
          <button type="button" onClick={() => setComposing((c) => !c)} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg hover:opacity-90">
            {composing ? 'Cancel' : 'Start a thread'}
          </button>
        </div>

        {composing && (
          <form
            className="glass mt-4 space-y-3 rounded-2xl p-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim() || !body.trim()) return;
              const id = forum.createThread(category, title.trim(), body.trim());
              setTitle('');
              setBody('');
              setComposing(false);
              router.push(`/forum/thread?id=${id}`);
            }}
          >
            <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
              <label className="block text-sm">
                <span className="text-faint">Title</span>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 text-ink outline-none focus:border-line-strong" />
              </label>
              <label className="block text-sm">
                <span className="text-faint">Category</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 text-ink">
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block text-sm">
              <span className="text-faint">What would you like to discuss?</span>
              <textarea required value={body} onChange={(e) => setBody(e.target.value)} rows={5} maxLength={5000} className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 text-ink outline-none focus:border-line-strong" />
            </label>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-faint">Posting as {forum.name}. Saved in this browser only.</span>
              <button type="submit" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg">Post thread</button>
            </div>
          </form>
        )}

        <ul className="glass mt-4 divide-y divide-line rounded-2xl">
          {shown.length === 0 && <li className="p-5 text-sm text-muted">No threads here yet. Start the first one.</li>}
          {shown.map((t) => {
            const c = catOf(t.category);
            return (
              <li key={t.id}>
                <Link href={`/forum/thread?id=${t.id}`} className="flex items-start gap-4 p-4 transition hover:bg-surface-2">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c?.color }} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      {t.pinned && <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-muted">Pinned</span>}
                      {t.sample && <span className="rounded-full border border-dashed border-line-strong px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-faint">Sample</span>}
                      {t.local && <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-emerald-400">Yours</span>}
                      <span className="font-semibold text-ink">{t.title}</span>
                    </span>
                    <span className="mt-0.5 block text-xs text-faint">
                      {c?.name} · started by {t.author} · last activity {lastActivity(t)}
                    </span>
                  </span>
                  <span className="shrink-0 text-right text-xs text-faint">
                    <span className="block font-heading text-lg font-bold text-ink">{t.replies.length}</span>
                    {t.replies.length === 1 ? 'reply' : 'replies'}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
