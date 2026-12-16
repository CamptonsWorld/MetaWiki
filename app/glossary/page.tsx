import type { Metadata } from 'next';
import Link from 'next/link';
import { getArticle, getGlossary } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Glossary',
  description: 'Short, plain definitions of the key terms used across MetaWiki, from anamnesis to wu wei.',
};

const initial = (term: string) => term.normalize('NFKD')[0].toUpperCase();

export default function GlossaryPage() {
  const terms = getGlossary();
  const letters = [...new Set(terms.map((t) => initial(t.term)))];
  return (
    <div className="mx-auto max-w-4xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">Glossary</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Plain definitions of the terms used across MetaWiki. In articles, hover over a dotted link to see a definition without leaving the page.
      </p>
      <nav aria-label="Jump to letter" className="mt-6 flex flex-wrap gap-1.5">
        {letters.map((l) => (
          <a key={l} href={`#letter-${l}`} className="grid h-8 w-8 place-items-center rounded-full border border-line text-sm text-muted hover:border-line-strong hover:text-ink">
            {l}
          </a>
        ))}
      </nav>
      <div className="mt-6">
        {letters.map((letter) => (
          <section key={letter} aria-labelledby={`letter-${letter}`}>
            <h2 id={`letter-${letter}`} className="mb-3 mt-10 font-heading text-2xl font-bold text-faint">
              {letter}
            </h2>
            <dl className="space-y-2">
              {terms
                .filter((t) => initial(t.term) === letter)
                .map((t) => {
                  const see = t.see ? getArticle(t.see) : undefined;
                  return (
                    <div key={t.id} id={t.id} className="glass scroll-mt-28 rounded-xl p-4 target:border-line-strong">
                      <dt className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-heading text-lg font-bold text-ink">{t.term}</span>
                        {t.tradition && <span className="text-xs font-semibold uppercase tracking-wider text-faint">{t.tradition}</span>}
                      </dt>
                      <dd className="mt-1.5 text-muted">
                        {t.definition}
                        {see && (
                          <>
                            {' '}
                            <Link href={`/wiki/${see.slug}`} className="whitespace-nowrap font-medium text-ink underline decoration-line-strong underline-offset-2">
                              Read: {see.title}
                            </Link>
                          </>
                        )}
                      </dd>
                    </div>
                  );
                })}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
