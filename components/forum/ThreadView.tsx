'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForum, type Category, type Post, type Thread } from '@/lib/forum';

function Body({ text }: { text: string }) {
  return (
    <div className="space-y-3 text-[0.95rem] leading-relaxed text-ink">
      {text.split(/\n{2,}/).map((p, i) => (
        <p key={i} className="whitespace-pre-line">{p}</p>
      ))}
    </div>
  );
}

function PostCard({ post, voted, onVote, sample }: { post: Post; voted: boolean; onVote: () => void; sample?: boolean }) {
  return (
    <article className="glass rounded-2xl p-5">
      <header className="flex items-center gap-3 text-sm">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-surface-2 font-heading font-bold text-ink">{post.author.slice(0, 1).toUpperCase()}</span>
        <span>
          <span className="font-semibold text-ink">{post.author}</span>
          {sample && <span className="ml-2 rounded-full border border-dashed border-line-strong px-1.5 text-[0.6rem] font-bold uppercase tracking-wider text-faint">Sample</span>}
          {post.local && <span className="ml-2 rounded-full bg-emerald-400/15 px-1.5 text-[0.6rem] font-bold uppercase tracking-wider text-emerald-400">You</span>}
          <span className="block text-xs text-faint">{post.date}</span>
        </span>
      </header>
      <div className="mt-3">
        <Body text={post.body} />
      </div>
      <footer className="mt-3">
        <button
          type="button"
          onClick={onVote}
          aria-pressed={voted}
          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${voted ? 'border-emerald-400 text-emerald-400' : 'border-line text-muted hover:text-ink'}`}
        >
          ▲ {voted ? 'Helpful (you)' : 'Helpful'}
        </button>
      </footer>
    </article>
  );
}

export default function ThreadView({ categories, seed }: { categories: Category[]; seed: Thread[] }) {
  const id = useSearchParams().get('id');
  const forum = useForum(seed);
  const [reply, setReply] = useState('');
  const thread = forum.threads.find((t) => t.id === id);

  if (!thread) {
    return (
      <div className="glass rounded-2xl p-6 text-muted">
        <p>We could not find that thread. If someone shared it with you, remember that posts in this preview live only in the browser they were written in.</p>
        <Link href="/forum" className="mt-3 inline-block font-semibold text-ink">Back to the forum →</Link>
      </div>
    );
  }
  const c = categories.find((x) => x.id === thread.category);

  return (
    <div>
      <nav aria-label="Breadcrumb" className="text-sm text-faint">
        <Link href="/forum" className="hover:text-ink">Forum</Link>
        <span className="mx-2">/</span>
        <Link href={`/forum?c=${thread.category}`} className="hover:text-ink">{c?.name}</Link>
      </nav>
      <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{thread.title}</h1>
      <div className="mt-6 space-y-4">
        <PostCard post={thread} sample={thread.sample} voted={Boolean(forum.votes[thread.id])} onVote={() => forum.toggleVote(thread.id)} />
        {thread.replies.map((r) => (
          <div key={r.id} className="pl-4 sm:pl-10">
            <PostCard post={r} sample={thread.sample && !r.local} voted={Boolean(forum.votes[r.id])} onVote={() => forum.toggleVote(r.id)} />
          </div>
        ))}
      </div>
      <form
        className="glass mt-6 rounded-2xl p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!reply.trim()) return;
          forum.reply(thread.id, reply.trim());
          setReply('');
        }}
      >
        <label htmlFor="reply" className="text-sm font-semibold text-ink">Reply as {forum.name}</label>
        <textarea id="reply" value={reply} onChange={(e) => setReply(e.target.value)} rows={4} maxLength={5000} className="mt-2 w-full rounded-lg border border-line bg-bg px-3 py-2 text-ink outline-none focus:border-line-strong" />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-xs text-faint">Be kind, cite sources for factual claims. Saved in this browser only.</span>
          <button type="submit" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg">Post reply</button>
        </div>
      </form>
      {thread.local && (
        <button type="button" onClick={() => forum.deleteLocal(thread.id)} className="mt-4 text-xs text-faint hover:text-ink">
          Delete this thread from my browser
        </button>
      )}
    </div>
  );
}
