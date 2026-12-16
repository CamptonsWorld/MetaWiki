const SEED = Array.from({ length: 6 }, (_, k) => {
  const a = (k * Math.PI) / 3;
  return [Math.round(60 * Math.cos(a) * 100) / 100, Math.round(60 * Math.sin(a) * 100) / 100] as const;
});
const RING = Array.from({ length: 6 }, (_, k) => {
  const a = (k * Math.PI) / 3 + Math.PI / 6;
  return [Math.round(103.92 * Math.cos(a) * 100) / 100, Math.round(103.92 * Math.sin(a) * 100) / 100] as const;
});
const TICKS = Array.from({ length: 17 }, (_, k) => (k * 2 * Math.PI) / 17);

/** A flower-of-life mandala that fits entirely inside its own box (radius 240 of 250). */
export default function Mandala({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="-250 -250 500 500" fill="none" strokeWidth={0.9} className={`sacred-geometry animate-spin-slow ${className}`}>
      <circle r={240} />
      <circle r={232} />
      <circle r={180} />
      <circle r={60} />
      {SEED.map(([x, y], i) => (
        <circle key={`s${i}`} cx={x} cy={y} r={60} />
      ))}
      {RING.map(([x, y], i) => (
        <circle key={`r${i}`} cx={x} cy={y} r={60} />
      ))}
      {TICKS.map((a, i) => (
        <line key={`t${i}`} x1={Math.cos(a) * 186} y1={Math.sin(a) * 186} x2={Math.cos(a) * 226} y2={Math.sin(a) * 226} />
      ))}
    </svg>
  );
}

