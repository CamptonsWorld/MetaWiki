'use client';

import { useState } from 'react';
import { useLearn } from '@/lib/learn';

type Question = { q: string; options: string[]; answer: number; explain: string };

export default function Quiz({ pathId, questions }: { pathId: string; questions: Question[] }) {
  const { quiz, setQuiz } = useLearn();
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const answered = picked.filter((p) => p !== null).length;
  const score = picked.filter((p, i) => p === questions[i].answer).length;
  const best = quiz[pathId];

  const choose = (qi: number, oi: number) => {
    if (picked[qi] !== null) return;
    const next = picked.map((p, i) => (i === qi ? oi : p));
    setPicked(next);
    if (next.every((p) => p !== null)) {
      const final = next.filter((p, i) => p === questions[i].answer).length;
      setQuiz((prev) => ({ ...prev, [pathId]: { score: Math.max(final, prev[pathId]?.score ?? 0), total: questions.length } }));
    }
  };

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="quiz" className="font-heading text-2xl font-bold">Check your understanding</h2>
        <span className="text-sm text-faint">
          {answered === questions.length ? `You scored ${score} of ${questions.length}` : `${answered} of ${questions.length} answered`}
          {best ? ` · best ${best.score}/${best.total}` : ''}
        </span>
      </div>
      <ol className="mt-5 space-y-6">
        {questions.map((q, qi) => {
          const p = picked[qi];
          return (
            <li key={q.q}>
              <p className="font-semibold text-ink">
                {qi + 1}. {q.q}
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2" role="group" aria-label={`Answers for question ${qi + 1}`}>
                {q.options.map((o, oi) => {
                  const state = p === null ? 'idle' : oi === q.answer ? 'right' : oi === p ? 'wrong' : 'idle';
                  return (
                    <button
                      key={o}
                      type="button"
                      disabled={p !== null}
                      onClick={() => choose(qi, oi)}
                      className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                        state === 'right'
                          ? 'border-emerald-400 bg-emerald-400/15 text-ink'
                          : state === 'wrong'
                            ? 'border-rose-400 bg-rose-400/10 text-ink'
                            : 'border-line text-muted enabled:hover:border-line-strong enabled:hover:text-ink'
                      }`}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
              {p !== null && (
                <p className="mt-2 text-sm text-muted" aria-live="polite">
                  <strong className={p === q.answer ? 'text-emerald-400' : 'text-rose-400'}>{p === q.answer ? 'Correct.' : 'Not quite.'}</strong> {q.explain}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {answered === questions.length && (
        <button type="button" onClick={() => setPicked(questions.map(() => null))} className="mt-6 rounded-full border border-line px-4 py-2 text-sm font-semibold text-muted hover:text-ink">
          Try again
        </button>
      )}
    </div>
  );
}
