'use client';

import { useState } from 'react';
import { LOGOS, type Family, type LogoConcept } from './logos';

const FAMILIES: (Family | 'All')[] = ['All', 'Sacred geometry', 'Spectrum', 'Symbol', 'Monogram', 'Wordmark', 'Emblem'];

export function LogoSvg({ logo, size = 120, tone = 'dark', className }: { logo: LogoConcept; size?: number; tone?: 'dark' | 'light'; className?: string }) {
  const gid = `lg-${logo.id}-${tone}-${size}`;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} style={{ color: tone === 'dark' ? '#f8fafc' : '#0f172a' }} aria-hidden>
      <defs>
        <linearGradient id={gid} x1="10" y1="110" x2="110" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={tone === 'dark' ? '#f59e0b' : '#d97706'} />
          <stop offset="0.35" stopColor={tone === 'dark' ? '#4ade80' : '#16a34a'} />
          <stop offset="0.65" stopColor={tone === 'dark' ? '#22d3ee' : '#0891b2'} />
          <stop offset="1" stopColor={tone === 'dark' ? '#a78bfa' : '#7c3aed'} />
        </linearGradient>
      </defs>
      {logo.draw(`url(#${gid})`)}
    </svg>
  );
}

export default function LogoSheet() {
  const [family, setFamily] = useState<Family | 'All'>('All');
  const shown = LOGOS.map((l, i) => ({ l, n: i + 1 })).filter(({ l }) => family === 'All' || l.family === family);
  return (
    <div>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by family">
        {FAMILIES.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={family === f}
            onClick={() => setFamily(f)}
            className={`rounded-full border px-3 py-1 text-sm transition ${family === f ? 'border-ink bg-ink text-bg' : 'border-line text-muted hover:text-ink'}`}
          >
            {f}
            {f !== 'All' && <span className="ml-1.5 text-xs opacity-60">{LOGOS.filter((l) => l.family === f).length}</span>}
          </button>
        ))}
      </div>
      <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="logo-sheet">
        {shown.map(({ l, n }) => (
          <li key={l.id} id={l.id} className="glass overflow-hidden rounded-2xl">
            <div className="relative grid grid-cols-[1fr_auto]">
              <div className="grid place-items-center bg-[#050507] p-6">
                <LogoSvg logo={l} size={128} />
              </div>
              <div className="flex w-20 flex-col">
                <div className="grid flex-1 place-items-center bg-[#fbfbfd]">
                  <LogoSvg logo={l} size={52} tone="light" />
                </div>
                <div className="grid flex-1 place-items-center gap-1 bg-[#15151c]">
                  <LogoSvg logo={l} size={16} />
                  <span className="text-[0.55rem] text-white/50">16 px</span>
                </div>
              </div>
              {n === 1 && <span className="absolute left-3 top-3 rounded-full bg-emerald-400 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-black">In use</span>}
            </div>
            <div className="border-t border-line p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-heading text-lg font-bold text-ink">
                  <span className="mr-2 text-faint">{String(n).padStart(2, '0')}</span>
                  {l.name}
                </span>
                <span className="shrink-0 text-xs text-faint">{l.family}</span>
              </div>
              <p className="mt-1 text-sm text-muted">{l.note}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
