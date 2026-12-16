import type { Metadata } from 'next';
import Link from 'next/link';
import Emblem from '@/components/Emblem';
import PathProgress from '@/components/PathProgress';
import TodayPractice from '@/components/widgets/TodayPractice';
import { getArticles } from '@/lib/content';
import { getPaths, getPractices } from '@/lib/content/extras';
import { spectrumColor } from '@/lib/hawkins';

export const metadata: Metadata = {
  title: 'Learn',
  description: 'Guided learning paths through consciousness science and the wisdom traditions, with progress tracking, quizzes and daily practice.',
};

export default function LearnPage() {
  const paths = getPaths();
  const bySlug = new Map(getArticles().map((a) => [a.slug, a]));
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <p className="eyebrow">Education</p>
      <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">Learn</h1>
      <p className="mt-4 max-w-3xl text-lg text-muted">
        Guided paths through the library, each a handful of articles in a sensible order with a short quiz at the end. Your progress is
        saved in this browser.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {paths.map((p) => (
          <Link key={p.id} href={`/learn/${p.id}`} className="glass lvl-card flex flex-col rounded-2xl p-6" style={{ ['--lvl' as string]: '#60a5fa' }}>
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                {p.steps.slice(0, 4).map((s) => {
                  const a = bySlug.get(s.slug)!;
                  return (
                    <span key={s.slug} className="h-12 w-12 overflow-hidden rounded-full border-2 border-bg">
                      <Emblem slug={a.slug} type={a.type} color={spectrumColor(a.spectrum)} className="h-full w-full" />
                    </span>
                  );
                })}
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-faint">
                {p.level} · {p.steps.length} steps · {p.quiz.length}-question quiz
              </div>
            </div>
            <h2 className="mt-4 font-heading text-2xl font-bold text-ink">{p.title}</h2>
            <p className="mt-1 flex-1 text-muted">{p.blurb}</p>
            <PathProgress pathId={p.id} slugs={p.steps.map((s) => s.slug)} />
          </Link>
        ))}
      </div>

      <section aria-labelledby="daily" className="mt-16 grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 id="daily" className="font-heading text-3xl font-bold">Practise every day</h2>
          <p className="mt-2 text-muted">
            Reading about consciousness is one half of learning. The other is attention, trained a few minutes at a time. Each day brings a
            new short practice from a contemplative tradition or from psychology, with an honest note on the evidence.
          </p>
          <Link href="/practice" className="mt-4 inline-block rounded-full border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-2">
            See all practices
          </Link>
        </div>
        <TodayPractice practices={getPractices()} />
      </section>

      <section aria-labelledby="more" className="mt-16 grid gap-4 md:grid-cols-3">
        <h2 id="more" className="sr-only">More ways to learn</h2>
        {[
          { href: '/glossary', title: 'Glossary', blurb: 'Plain definitions of key terms, from ātman to Φ.' },
          { href: '/map', title: 'The Map of Consciousness', blurb: 'Hawkins’ seventeen levels, explored and examined.' },
          { href: '/widgets', title: 'Widgets', blurb: 'Learn by playing: dimensions, spectrum, breath and the idea map.' },
        ].map((x) => (
          <Link key={x.href} href={x.href} className="glass lvl-card rounded-2xl p-5">
            <span className="font-heading text-lg font-bold text-ink">{x.title}</span>
            <span className="mt-1 block text-sm text-muted">{x.blurb}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
