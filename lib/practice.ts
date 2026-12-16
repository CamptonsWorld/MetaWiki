'use client';

import { dayNumber, useStore } from '@/lib/store';

export const PRACTICE_LOG_KEY = 'mw-practice-log';
export type PracticeLog = Record<string, string[]>;
export const EMPTY_LOG: PracticeLog = {};

export function usePracticeLog() {
  return useStore<PracticeLog>(PRACTICE_LOG_KEY, EMPTY_LOG);
}

/** Consecutive days with at least one practice, counting back from today (or yesterday, if today is not done yet). */
export function streak(log: PracticeLog, today: string | null): number {
  if (!today) return 0;
  const days = new Set(Object.keys(log).filter((d) => log[d]?.length).map((d) => dayNumber(d)));
  let n = dayNumber(today);
  if (!days.has(n)) n -= 1;
  let count = 0;
  while (days.has(n)) {
    count += 1;
    n -= 1;
  }
  return count;
}
