/**
 * David R. Hawkins' Map of Consciousness (Power vs. Force, 1995), used across MetaWiki as a design
 * language and as an optional lens. The numbers are Hawkins' own model, not scientific measurements.
 */
export type HawkinsLevel = {
  loc: number;
  name: string;
  emotion: string;
  view: string;
  color: string;
  band: 'force' | 'power' | 'transcendent';
};

export const HAWKINS_LEVELS: HawkinsLevel[] = [
  { loc: 20, name: 'Shame', emotion: 'Humiliation', view: 'Miserable', color: '#7f1d1d', band: 'force' },
  { loc: 30, name: 'Guilt', emotion: 'Blame', view: 'Evil', color: '#991b1b', band: 'force' },
  { loc: 50, name: 'Apathy', emotion: 'Despair', view: 'Hopeless', color: '#b91c1c', band: 'force' },
  { loc: 75, name: 'Grief', emotion: 'Regret', view: 'Tragic', color: '#c2410c', band: 'force' },
  { loc: 100, name: 'Fear', emotion: 'Anxiety', view: 'Frightening', color: '#ea580c', band: 'force' },
  { loc: 125, name: 'Desire', emotion: 'Craving', view: 'Disappointing', color: '#f59e0b', band: 'force' },
  { loc: 150, name: 'Anger', emotion: 'Hate', view: 'Antagonistic', color: '#eab308', band: 'force' },
  { loc: 175, name: 'Pride', emotion: 'Scorn', view: 'Demanding', color: '#facc15', band: 'force' },
  { loc: 200, name: 'Courage', emotion: 'Affirmation', view: 'Feasible', color: '#a3e635', band: 'power' },
  { loc: 250, name: 'Neutrality', emotion: 'Trust', view: 'Satisfactory', color: '#4ade80', band: 'power' },
  { loc: 310, name: 'Willingness', emotion: 'Optimism', view: 'Hopeful', color: '#34d399', band: 'power' },
  { loc: 350, name: 'Acceptance', emotion: 'Forgiveness', view: 'Harmonious', color: '#2dd4bf', band: 'power' },
  { loc: 400, name: 'Reason', emotion: 'Understanding', view: 'Meaningful', color: '#22d3ee', band: 'power' },
  { loc: 500, name: 'Love', emotion: 'Reverence', view: 'Benign', color: '#60a5fa', band: 'power' },
  { loc: 540, name: 'Joy', emotion: 'Serenity', view: 'Complete', color: '#818cf8', band: 'transcendent' },
  { loc: 600, name: 'Peace', emotion: 'Bliss', view: 'Perfect', color: '#a78bfa', band: 'transcendent' },
  { loc: 700, name: 'Enlightenment', emotion: 'Ineffable', view: 'Is', color: '#e9d5ff', band: 'transcendent' },
];

export const SPECTRUM_GRADIENT = `linear-gradient(90deg, ${HAWKINS_LEVELS.map((l) => l.color).join(', ')})`;

/** The level a calibration number falls in (the highest level at or below it). */
export function levelFor(loc: number): HawkinsLevel {
  let found = HAWKINS_LEVELS[0];
  for (const l of HAWKINS_LEVELS) if (loc >= l.loc) found = l;
  return found;
}

/** Position 0–1 along the spectrum, spacing the 17 levels evenly so every level is visible. */
export function spectrumPosition(loc: number): number {
  const i = HAWKINS_LEVELS.findIndex((l) => l === levelFor(loc));
  const level = HAWKINS_LEVELS[i];
  const next = HAWKINS_LEVELS[i + 1];
  const within = next ? Math.min(1, (loc - level.loc) / (next.loc - level.loc)) : Math.min(1, (loc - level.loc) / 300);
  return (i + within) / (HAWKINS_LEVELS.length - 1);
}

export const MAP_DISCLAIMER =
  "Thematic placement on David R. Hawkins' Map of Consciousness, a spiritual model. It is not a scientific measurement.";

/** The accent colour for anything placed on the spectrum; unplaced entries get a neutral silver. */
export const NEUTRAL_COLOR = '#cbd5e1';
export function spectrumColor(loc?: number | null): string {
  return loc ? levelFor(loc).color : NEUTRAL_COLOR;
}
