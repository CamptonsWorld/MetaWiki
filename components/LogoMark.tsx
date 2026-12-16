/**
 * The MetaWiki mark: a seed of life drawn in the consciousness spectrum, inside an open ring.
 * Concept 01 on the logo sheet (/brand/logos).
 */
export default function LogoMark({ size = 32, id = 'mw-mark', className }: { size?: number; id?: string; className?: string }) {
  const petals = Array.from({ length: 6 }, (_, k) => {
    const a = (k * Math.PI) / 3 - Math.PI / 2;
    return [Math.cos(a) * 9, Math.sin(a) * 9];
  });
  return (
    <svg width={size} height={size} viewBox="-24 -24 48 48" fill="none" aria-hidden className={className}>
      <defs>
        <linearGradient id={id} x1="-20" y1="20" x2="20" y2="-20" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f59e0b" />
          <stop offset="0.35" stopColor="#4ade80" />
          <stop offset="0.65" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <circle r="21" stroke={`url(#${id})`} strokeWidth="2" strokeDasharray="118 14" strokeLinecap="round" transform="rotate(-62)" />
      <circle r="9" stroke={`url(#${id})`} strokeWidth="1.6" />
      {petals.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="9" stroke={`url(#${id})`} strokeWidth="1.6" opacity="0.9" />
      ))}
      <circle r="2.2" fill="currentColor" />
    </svg>
  );
}
