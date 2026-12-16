import type { Page } from '@/lib/content';
import { editUrl, formatDate } from '@/lib/site';

export default function PageView({ page, children }: { page: Page; children?: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">{page.title}</h1>
      <p className="mt-3 text-lg text-muted">{page.summary}</p>
      <p className="mt-3 text-sm text-faint">
        Updated {formatDate(page.updated)} ·{' '}
        <a href={editUrl(page.sourcePath)} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
          Suggest an edit
        </a>
      </p>
      {children}
      <div className="mw-prose mt-8" dangerouslySetInnerHTML={{ __html: page.body.html }} />
      {page.sources.length > 0 && (
        <section aria-labelledby="page-sources" className="mt-12">
          <h2 id="page-sources" className="border-b border-line pb-2 font-heading text-2xl font-bold">Sources</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm text-muted">
            {page.sources.map((s, i) => (
              <li key={i}>
                {s.author && <span>{s.author}{s.year ? ` (${s.year})` : ''}. </span>}
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline decoration-line-strong underline-offset-2">{s.title}</a>
                ) : (
                  <cite className="font-medium not-italic text-ink">{s.title}</cite>
                )}
                {s.publisher && <span>. {s.publisher}</span>}
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}
