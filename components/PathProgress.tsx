'use client';

import Link from 'next/link';
import { useLearn } from '@/lib/learn';

/** A small progress bar for a learning path card. */
export default function PathProgress({ pathId, slugs }: { pathId: string; slugs: string[] }) {
  const { isDone, quiz } = useLearn();
  const done = slugs.filter((s) => isDone(pathId, s)).length;
  const pct = Math.round((done / slugs.length) * 100);
  const q = quiz[pathId];
  return (
    <div className="mt-4">
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: 'var(--spectrum)' }} />
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-faint">
        <span>{done === 0 ? 'Not started' : `${done} of ${slugs.length} read`}</span>
        {q && <span>Quiz {q.score}/{q.total}</span>}
      </div>
    </div>
  );
}

export function PathSteps({ pathId, steps }: { pathId: string; steps: { slug: string; note: string; title: string; summary: string; minutes: number }[] }) {
  const { isDone, toggle } = useLearn();
  return (
    <ol className="relative mt-6 space-y-4 border-l border-line pl-6">
      {steps.map((s, i) => {
        const done = isDone(pathId, s.slug);
        return (
          <li key={s.slug} className="relative">
            <button
              type="button"
              onClick={() => toggle(pathId, s.slug)}
              aria-pressed={done}
              aria-label={done ? `Mark step ${i + 1} as not done` : `Mark step ${i + 1} as done`}
              className={`absolute -left-[2.15rem] top-4 grid h-6 w-6 place-items-center rounded-full border text-xs font-bold transition ${
                done ? 'border-transparent bg-emerald-400 text-black' : 'border-line-strong bg-bg text-muted hover:text-ink'
              }`}
            >
              {done ? '✓' : i + 1}
            </button>
            <div className={`glass rounded-2xl p-5 transition ${done ? 'opacity-75' : ''}`}>
              <div className="text-xs font-bold uppercase tracking-wider text-faint">Step {i + 1} · {s.minutes} min</div>
              <Link href={`/wiki/${s.slug}`} className="mt-1 block font-heading text-xl font-bold text-ink hover:underline">
                {s.title}
              </Link>
              <p className="mt-1 text-sm text-muted">{s.note}</p>
              <p className="mt-2 line-clamp-2 text-sm text-faint">{s.summary}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
