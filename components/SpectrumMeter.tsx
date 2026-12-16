import Link from 'next/link';
import { HAWKINS_LEVELS, levelFor, MAP_DISCLAIMER, spectrumPosition } from '@/lib/hawkins';

/** Shows where an entry sits on the Map of Consciousness, with the disclaimer that it is a model, not a measurement. */
export default function SpectrumMeter({ loc, note, compact = false }: { loc: number; note?: string; compact?: boolean }) {
  const level = levelFor(loc);
  const pos = spectrumPosition(loc) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="eyebrow">Spectrum lens</span>
        <Link href={`/map#level-${level.loc}`} className="text-sm font-semibold" style={{ color: level.color }}>
          {level.name} · {loc}
        </Link>
      </div>
      <div className="relative mt-2 h-2 rounded-full" style={{ background: 'var(--spectrum)' }} role="img" aria-label={`Placed at ${loc}, ${level.name}, on a scale from 20 to 1000`}>
        {HAWKINS_LEVELS.map((l, i) => (
          <span key={l.loc} className="absolute top-0 h-2 w-px bg-black/30" style={{ left: `${(i / (HAWKINS_LEVELS.length - 1)) * 100}%` }} />
        ))}
        <span
          className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
          style={{ left: `${pos}%`, background: level.color, boxShadow: `0 0 14px ${level.color}` }}
        />
      </div>
      {!compact && (
        <>
          <div className="mt-1.5 flex justify-between text-[0.65rem] uppercase tracking-wider text-faint">
            <span>Force</span>
            <span>200 · Courage</span>
            <span>Transcendence</span>
          </div>
          {note && <p className="mt-2 text-xs text-muted">{note}</p>}
          <p className="mt-2 text-xs leading-relaxed text-faint">
            {MAP_DISCLAIMER}{' '}
            <Link href="/map" className="underline underline-offset-2 hover:text-ink">About the map</Link>
          </p>
        </>
      )}
    </div>
  );
}
