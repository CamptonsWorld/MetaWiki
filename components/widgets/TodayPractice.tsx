'use client';

import Link from 'next/link';
import { levelFor, HAWKINS_LEVELS } from '@/lib/hawkins';
import { streak, usePracticeLog } from '@/lib/practice';
import { dayNumber, useToday } from '@/lib/store';

export type PracticeItem = { id: string; title: string; minutes: number; origin: string; toward: string; from?: string; summary: string; steps: string[] };

const colorOf = (name: string) => HAWKINS_LEVELS.find((l) => l.name === name)?.color ?? levelFor(200).color;

export default function TodayPractice({ practices, showSteps = false }: { practices: PracticeItem[]; showSteps?: boolean }) {
  const today = useToday();
  const [log, setLog] = usePracticeLog();
  const p = practices[dayNumber(today) % practices.length];
  const done = today ? (log[today] ?? []).includes(p.id) : false;
  const days = streak(log, today);
  const color = colorOf(p.toward);

  return (
    <section className="glass flex h-full flex-col rounded-2xl p-6" style={{ ['--lvl' as string]: color }} aria-label="Today's practice">
      <div className="flex items-center justify-between gap-3">
        <span className="eyebrow">Today&apos;s practice · {p.minutes} min</span>
        <span className="text-xs text-faint" title="Days in a row with a practice">
          {days > 0 ? `🔥 ${days}-day streak` : 'Start a streak'}
        </span>
      </div>
      <h3 className="mt-3 font-heading text-2xl font-bold text-ink">{p.title}</h3>
      <p className="mt-1 text-sm text-muted">{p.summary}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
        {p.from && (
          <>
            <span className="flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5">
              <span className="lvl-dot" style={{ ['--lvl' as string]: colorOf(p.from) }} />
              {p.from}
            </span>
            <span aria-hidden>→</span>
          </>
        )}
        <span className="flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5">
          <span className="lvl-dot" />
          toward {p.toward}
        </span>
        <span className="text-faint">{p.origin}</span>
      </div>
      {showSteps && (
        <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm text-muted marker:text-faint">
          {p.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
        <button
          type="button"
          disabled={!today}
          onClick={() =>
            today &&
            setLog((prev) => {
              const list = prev[today] ?? [];
              return { ...prev, [today]: done ? list.filter((x) => x !== p.id) : [...list, p.id] };
            })
          }
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${done ? 'border border-line text-muted' : 'bg-ink text-bg hover:opacity-90'}`}
          aria-pressed={done}
        >
          {done ? '✓ Done today' : 'Mark as done'}
        </button>
        <Link href={`/practice#${p.id}`} className="text-sm font-semibold text-muted hover:text-ink">
          {showSteps ? 'All practices →' : 'How to do it →'}
        </Link>
      </div>
    </section>
  );
}
