'use client';

import { useStore } from '@/lib/store';

export type Post = { id: string; author: string; date: string; body: string; local?: boolean };
export type Thread = Post & { category: string; title: string; pinned?: boolean; replies: Post[]; sample?: boolean };
export type Category = { id: string; name: string; blurb: string; color: string };

type LocalForum = { threads: Thread[]; replies: Record<string, Post[]>; votes: Record<string, boolean>; name: string };
const EMPTY: LocalForum = { threads: [], replies: {}, votes: {}, name: '' };
export const FORUM_KEY = 'mw-forum-v1';

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** The mock forum: sample threads from the site, plus anything this reader posts, kept in their browser. */
export function useForum(seed: Thread[]) {
  const [local, setLocal] = useStore<LocalForum>(FORUM_KEY, EMPTY);
  const threads: Thread[] = [...local.threads, ...seed].map((t) => ({ ...t, replies: [...t.replies, ...(local.replies[t.id] ?? [])] }));
  threads.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || lastActivity(b).localeCompare(lastActivity(a)));

  const name = local.name || 'Guest';
  return {
    threads,
    name,
    setName: (n: string) => setLocal((prev) => ({ ...EMPTY, ...prev, name: n.slice(0, 40) })),
    votes: local.votes,
    toggleVote: (id: string) => setLocal((prev) => ({ ...EMPTY, ...prev, votes: { ...prev.votes, [id]: !prev.votes?.[id] } })),
    createThread: (category: string, title: string, body: string) => {
      const id = `local-${Date.now().toString(36)}`;
      setLocal((prev) => ({
        ...EMPTY,
        ...prev,
        threads: [{ id, category, title: title.slice(0, 140), body: body.slice(0, 5000), author: prev.name || 'Guest', date: todayIso(), replies: [], local: true }, ...(prev.threads ?? [])],
      }));
      return id;
    },
    reply: (threadId: string, body: string) =>
      setLocal((prev) => ({
        ...EMPTY,
        ...prev,
        replies: {
          ...prev.replies,
          [threadId]: [...(prev.replies?.[threadId] ?? []), { id: `${threadId}#l${Date.now().toString(36)}`, author: prev.name || 'Guest', date: todayIso(), body: body.slice(0, 5000), local: true }],
        },
      })),
    deleteLocal: (threadId: string) =>
      setLocal((prev) => ({ ...EMPTY, ...prev, threads: prev.threads.filter((t) => t.id !== threadId) })),
  };
}

export function lastActivity(t: Thread): string {
  return t.replies.reduce((d, r) => (r.date > d ? r.date : d), t.date);
}
