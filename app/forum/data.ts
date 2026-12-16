import { getForumSeed } from '@/lib/content/extras';
import type { Category, Thread } from '@/lib/forum';

export function forumData(): { categories: Category[]; seed: Thread[] } {
  const { categories, threads } = getForumSeed();
  return {
    categories,
    seed: threads.map((t) => ({
      ...t,
      sample: true,
      replies: t.replies.map((r, i) => ({ ...r, id: `${t.id}#${i}` })),
    })),
  };
}
