import Link from 'next/link';
import type { ArticleMeta } from '@/lib/content';
import { ENTRY_TYPE_LABELS } from '@/lib/content/schema';

export default function ArticleCard({ article }: { article: ArticleMeta }) {
  return (
    <Link
      href={`/wiki/${article.slug}`}
      className="glass group flex h-full flex-col rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-line-strong"
    >
      <div className="flex items-center justify-between gap-2 text-[0.7rem] font-semibold uppercase tracking-wider text-faint">
        <span>{ENTRY_TYPE_LABELS[article.type].singular}</span>
        <span>{article.readingMinutes} min</span>
      </div>
      <h3 className="mt-2 font-heading text-xl font-bold leading-snug text-ink">{article.title}</h3>
      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{article.summary}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {article.traditions.slice(0, 2).map((t) => (
          <span key={t} className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">
            {t}
          </span>
        ))}
        {article.status === 'draft' && <span className="rounded-full border border-dashed border-line-strong px-2 py-0.5 text-xs text-faint">Draft</span>}
      </div>
    </Link>
  );
}
