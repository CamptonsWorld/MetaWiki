'use client';

import Link from 'next/link';
import { HAWKINS_LEVELS } from '@/lib/hawkins';
import { usePracticeLog } from '@/lib/practice';
import { useToday } from '@/lib/store';
import type { PracticeItem } from './widgets/TodayPractice';

type Full = PracticeItem & { evidence: 'studied' | 'emerging' | 'traditional'; article?: string };

const EVIDENCE = {
  studied: 'Studied in controlled research',
  emerging: 'Some early research',
  traditional: 'Traditional; little research so far',
} as const;

const colorOf = (name: string) => HAWKINS_LEVELS.find((l) => l.name === name)?.color ?? '#cbd5e1';
const rank = (name: string) => HAWKINS_LEVELS.findIndex((l) => l.name === name);

export default function PracticeList({ practices }: { practices: Full[] }) {
  const today = useToday();
  const [log, setLog] = usePracticeLog();
  const done = today ? log[today] ?? [] : [];
  const sorted = [...practices].sort((a, b) => rank(a.toward) - rank(b.toward));
  const total = Object.values(log).reduce((n, l) => n + l.length, 0);

  return (
    <section aria-labelledby="all-practices" className="mt-16">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="all-practices" className="font-heading text-3xl font-bold">All practices, along the spectrum</h2>
        <p className="text-sm text-faint">{total > 0 ? `${total} practice${total === 1 ? '' : 's'} logged in this browser` : 'Nothing logged yet'}</p>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sorted.map((p) => {
          const isDone = done.includes(p.id);
          return (
            <article key={p.id} id={p.id} className="glass lvl-card flex scroll-mt-24 flex-col rounded-2xl p-5" style={{ ['--lvl' as string]: colorOf(p.toward) }}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-muted">
                  <span className="lvl-dot" />
                  {p.from ? `${p.from} → ${p.toward}` : `Toward ${p.toward}`}
                </span>
                <span className="text-faint">{p.minutes} min</span>
              </div>
              <h3 className="mt-2 font-heading text-xl font-bold text-ink">{p.title}</h3>
              <p className="mt-1 text-sm text-muted">{p.summary}</p>
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-muted marker:text-faint">
                {p.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <div className="mt-auto pt-4 text-xs text-faint">
                <div>{p.origin}</div>
                <div className="mt-0.5">{EVIDENCE[p.evidence]}</div>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  disabled={!today}
                  aria-pressed={isDone}
                  onClick={() =>
                    today &&
                    setLog((prev) => {
                      const list = prev[today] ?? [];
                      return { ...prev, [today]: isDone ? list.filter((x) => x !== p.id) : [...list, p.id] };
                    })
                  }
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${isDone ? 'border border-line text-muted' : 'bg-ink text-bg'}`}
                >
                  {isDone ? '✓ Done today' : 'Mark as done'}
                </button>
                {p.article && (
                  <Link href={`/wiki/${p.article}`} className="text-xs font-semibold text-muted hover:text-ink">Background →</Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
