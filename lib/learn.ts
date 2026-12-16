'use client';

import { EMPTY_LIST, HISTORY_KEY, useStore } from '@/lib/store';

export const LEARN_KEY = 'mw-learn';
export const QUIZ_KEY = 'mw-quiz';
export type LearnState = Record<string, string[]>;
export type QuizState = Record<string, { score: number; total: number }>;
const EMPTY_LEARN: LearnState = {};
const EMPTY_QUIZ: QuizState = {};

export function useLearn() {
  const [manual, setManual] = useStore<LearnState>(LEARN_KEY, EMPTY_LEARN);
  const [history] = useStore<string[]>(HISTORY_KEY, EMPTY_LIST);
  const [quiz, setQuiz] = useStore<QuizState>(QUIZ_KEY, EMPTY_QUIZ);
  /** A step counts as done if the reader ticked it or has opened the article. */
  const isDone = (pathId: string, slug: string) => (manual[pathId] ?? []).includes(slug) || history.includes(slug);
  const toggle = (pathId: string, slug: string) =>
    setManual((prev) => {
      const list = prev[pathId] ?? [];
      return { ...prev, [pathId]: list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug] };
    });
  return { isDone, toggle, quiz, setQuiz };
}
