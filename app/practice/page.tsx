import type { Metadata } from 'next';
import PracticeList from '@/components/PracticeList';
import TodayPractice from '@/components/widgets/TodayPractice';
import { getPractices } from '@/lib/content/extras';

export const metadata: Metadata = {
  title: 'Daily practice',
  description: 'Short daily exercises from contemplative traditions and psychology, each with its origin and an honest note on the evidence.',
};

export default function PracticePage() {
  const practices = getPractices();
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <p className="eyebrow">A few minutes a day</p>
      <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">Daily practice</h1>
      <p className="mt-4 max-w-3xl text-lg text-muted">
        Quick exercises to cultivate awareness, drawn from the world’s contemplative traditions and from psychology. Each one says
        where it comes from, which level of the spectrum it is traditionally said to cultivate, and how well it has been studied.
      </p>
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <TodayPractice practices={practices} showSteps />
        <div className="glass rounded-2xl p-6 text-sm leading-relaxed text-muted">
          <h2 className="font-heading text-xl font-bold text-ink">How to use this page</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>Do today’s practice, or pick any practice below. Five minutes done daily beats an hour done once.</li>
            <li>Press <strong className="text-ink">Mark as done</strong> to build a streak. Your log stays in this browser.</li>
            <li>
              <strong className="text-ink">Toward</strong> names the level on Hawkins’ Map that the practice is traditionally said to
              cultivate. It is a lens for reflection, not a promise or a measurement.
            </li>
            <li>
              <strong className="text-ink">Evidence</strong> says whether a practice has been tested in controlled research, has some
              early research, or is taught by a tradition with little research so far.
            </li>
            <li>These practices are not a substitute for medical or psychological care. Stop if a practice makes you feel worse.</li>
          </ul>
        </div>
      </div>
      <section aria-labelledby="quick-guide" className="mt-16">
        <h2 id="quick-guide" className="font-heading text-3xl font-bold">Quick guide: a daily routine in 11 minutes</h2>
        <p className="mt-2 max-w-3xl text-muted">Three small anchors that fit into any day. Swap in other practices as you find what suits you.</p>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { when: 'Morning · 5 min', what: 'Count ten breaths, or five minutes of slow coherent breathing with the breath pacer.', href: '#breath-counting', color: '#4ade80' },
            { when: 'During the day · 1 min', what: 'When a strong feeling arises, pause and name it: “this is fear”, “anger is here”.', href: '#name-it', color: '#a3e635' },
            { when: 'Evening · 5 min', what: 'Three good things, or an honest, kind evening review of the day.', href: '#three-good-things', color: '#22d3ee' },
          ].map((s, i) => (
            <li key={s.when} className="glass lvl-card rounded-2xl p-5" style={{ ['--lvl' as string]: s.color }}>
              <div className="flex items-center gap-3">
                <span className="spectrum-text font-heading text-3xl font-extrabold">{i + 1}</span>
                <span className="eyebrow">{s.when}</span>
              </div>
              <p className="mt-2 text-ink">{s.what}</p>
              <a href={s.href} className="mt-3 inline-block text-sm font-semibold text-muted hover:text-ink">How to do it →</a>
            </li>
          ))}
        </ol>
      </section>
      <PracticeList practices={practices} />
    </div>
  );
}
