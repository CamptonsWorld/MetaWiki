import Link from 'next/link';
import type { ArticleMeta } from '@/lib/content';
import { ENTRY_TYPE_LABELS } from '@/lib/content/schema';
import { levelFor, spectrumColor } from '@/lib/hawkins';
import Thumb from './Thumb';

export default function ArticleCard({ article, size = 'md' }: { article: ArticleMeta; size?: 'md' | 'sm' }) {
  const color = spectrumColor(article.spectrum);
  const level = article.spectrum ? levelFor(article.spectrum) : null;
  return (
    <Link
      href={`/wiki/${article.slug}`}
      className="glass lvl-card group flex h-full flex-col overflow-hidden rounded-2xl"
      style={{ ['--lvl' as string]: color }}
    >
      <div className="relative aspect-[16/9] overflow-hidden border-b border-line">
        <Thumb article={article} sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw" className="transition duration-500 group-hover:scale-[1.04]" />
        <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-white/90 backdrop-blur">
          {ENTRY_TYPE_LABELS[article.type].singular}
        </span>
        {level && (
          <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-0.5 text-[0.65rem] font-semibold text-white/90 backdrop-blur">
            <span className="lvl-dot" />
            {level.name}
          </span>
        )}
      </div>
      <div className={`flex flex-1 flex-col ${size === 'sm' ? 'p-4' : 'p-5'}`}>
        <h3 className={`font-heading font-bold leading-snug text-ink ${size === 'sm' ? 'text-lg' : 'text-xl'}`}>{article.title}</h3>
        <div className="mt-2 flex-1">
          <p className={`text-sm leading-relaxed text-muted ${size === 'sm' ? 'line-clamp-2' : 'line-clamp-3'}`}>{article.summary}</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs text-faint">
          <span>{article.readingMinutes} min</span>
          {article.traditions.slice(0, 2).map((t) => (
            <span key={t} className="rounded-full border border-line px-2 py-0.5 text-muted">
              {t}
            </span>
          ))}
          {article.status === 'draft' && <span className="rounded-full border border-dashed border-line-strong px-2 py-0.5">Draft</span>}
        </div>
      </div>
    </Link>
  );
}
