'use client';

import { useEffect, useRef, useState } from 'react';

type Pattern = { id: string; name: string; note: string; phases: { label: string; seconds: number; scale: number }[] };

const PATTERNS: Pattern[] = [
  {
    id: 'coherent',
    name: 'Coherent breathing',
    note: 'About 5.5 breaths a minute, studied in heart-rate variability research.',
    phases: [
      { label: 'Breathe in', seconds: 5.5, scale: 1 },
      { label: 'Breathe out', seconds: 5.5, scale: 0.45 },
    ],
  },
  {
    id: 'box',
    name: 'Box breathing',
    note: 'Four equal sides: in, hold, out, hold.',
    phases: [
      { label: 'Breathe in', seconds: 4, scale: 1 },
      { label: 'Hold', seconds: 4, scale: 1 },
      { label: 'Breathe out', seconds: 4, scale: 0.45 },
      { label: 'Hold', seconds: 4, scale: 0.45 },
    ],
  },
  {
    id: '478',
    name: '4-7-8',
    note: 'A long, slow out-breath to settle before sleep.',
    phases: [
      { label: 'Breathe in', seconds: 4, scale: 1 },
      { label: 'Hold', seconds: 7, scale: 1 },
      { label: 'Breathe out', seconds: 8, scale: 0.45 },
    ],
  },
];

export default function BreathPacer() {
  const [pattern, setPattern] = useState(PATTERNS[0]);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [cycles, setCycles] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!running) return;
    timer.current = setTimeout(() => {
      const next = (phase + 1) % pattern.phases.length;
      if (next === 0) setCycles((c) => c + 1);
      setPhase(next);
    }, pattern.phases[phase].seconds * 1000);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [running, phase, pattern]);

  const current = pattern.phases[phase];
  const scale = running ? current.scale : 0.6;

  return (
    <div className="glass flex h-full flex-col rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="eyebrow">Breath pacer</span>
        <span className="text-xs text-faint">{cycles > 0 ? `${cycles} breath${cycles === 1 ? '' : 's'}` : ''}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Breathing pattern">
        {PATTERNS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={p.id === pattern.id}
            onClick={() => {
              setPattern(p);
              setPhase(0);
              setCycles(0);
            }}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${p.id === pattern.id ? 'border-line-strong bg-surface-2 text-ink' : 'border-line text-muted hover:text-ink'}`}
          >
            {p.name}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-faint">{pattern.note}</p>
      <div className="relative mx-auto my-6 grid aspect-square w-full max-w-[220px] place-items-center">
        <div className="absolute inset-0 rounded-full border border-line" />
        <div
          className="orb-ring absolute inset-0 rounded-full opacity-80 blur-[2px]"
          style={{
            transform: `scale(${scale})`,
            transition: `transform ${running ? current.seconds : 0.6}s ease-in-out`,
            maskImage: 'radial-gradient(circle, transparent 55%, black 57%)',
            WebkitMaskImage: 'radial-gradient(circle, transparent 55%, black 57%)',
          }}
        />
        <div
          className="absolute inset-[18%] rounded-full bg-gradient-to-br from-cyan-300/25 to-violet-400/25"
          style={{ transform: `scale(${scale})`, transition: `transform ${running ? current.seconds : 0.6}s ease-in-out` }}
        />
        <span className="relative font-heading text-lg font-semibold text-ink" aria-live="polite">
          {running ? current.label : 'Ready'}
        </span>
      </div>
      <button
        type="button"
        onClick={() => {
          setRunning((r) => !r);
          setPhase(0);
        }}
        className="mt-auto rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg transition hover:opacity-90"
      >
        {running ? 'Stop' : 'Start'}
      </button>
    </div>
  );
}
