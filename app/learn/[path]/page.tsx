import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PathSteps } from '@/components/PathProgress';
import Quiz from '@/components/Quiz';
import { getArticle } from '@/lib/content';
import { getPaths } from '@/lib/content/extras';

export const dynamicParams = false;

export function generateStaticParams() {
  return getPaths().map((p) => ({ path: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ path: string }> }): Promise<Metadata> {
  const { path } = await params;
  const p = getPaths().find((x) => x.id === path);
  return p ? { title: `${p.title} · Learn`, description: p.blurb } : {};
}

export default async function PathPage({ params }: { params: Promise<{ path: string }> }) {
  const { path } = await params;
  const p = getPaths().find((x) => x.id === path);
  if (!p) notFound();
  const steps = p.steps.map((s) => {
    const a = getArticle(s.slug)!;
    return { slug: s.slug, note: s.note, title: a.title, summary: a.summary, minutes: a.levels[0] ? Math.max(1, Math.round(a.levels[0].wordCount / 220)) : a.readingMinutes };
  });
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <nav aria-label="Breadcrumb" className="text-sm text-faint">
        <Link href="/learn" className="hover:text-ink">Learn</Link>
      </nav>
      <p className="eyebrow mt-4">{p.level} path · {p.steps.length} steps</p>
      <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">{p.title}</h1>
      <p className="mt-3 text-lg text-muted">{p.blurb}</p>
      <p className="mt-2 text-sm text-faint">Each step’s time is for the Introduction level. Steps tick themselves off when you open the article, or tick them by hand.</p>
      <PathSteps pathId={p.id} steps={steps} />
      <div className="mt-12">
        <Quiz pathId={p.id} questions={p.quiz} />
      </div>
    </div>
  );
}
