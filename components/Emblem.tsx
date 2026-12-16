import type { EntryType } from '@/lib/content/schema';

/** Small deterministic random generator, so every article gets the same thumbnail on every build. */
function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const r2 = (n: number) => Math.round(n * 100) / 100;

function polar(cx: number, cy: number, radius: number, angle: number): [number, number] {
  return [r2(cx + radius * Math.cos(angle)), r2(cy + radius * Math.sin(angle))];
}

function Motif({ type, rand, stroke }: { type: EntryType; rand: () => number; stroke: string }) {
  const cx = 160;
  const cy = 90;
  const common = { stroke, fill: 'none', strokeWidth: 1.3, strokeLinecap: 'round' as const };
  switch (type) {
    case 'tradition': {
      const n = [6, 8, 12][Math.floor(rand() * 3)];
      const r = 26;
      return (
        <g {...common}>
          <circle cx={cx} cy={cy} r={r * 2} opacity={0.5} />
          <circle cx={cx} cy={cy} r={r} />
          {Array.from({ length: n }, (_, k) => {
            const [x, y] = polar(cx, cy, r, (k * 2 * Math.PI) / n);
            return <circle key={k} cx={x} cy={y} r={r} opacity={0.85} />;
          })}
        </g>
      );
    }
    case 'science': {
      const nodes = Array.from({ length: 11 }, (_, k) => {
        const a = (k / 11) * Math.PI * 2 + rand() * 0.5;
        const d = 18 + rand() * 48;
        return polar(cx, cy, d, a);
      });
      const edges: [number, number][] = [];
      nodes.forEach((_, i) => {
        const j = (i + 1 + Math.floor(rand() * 4)) % nodes.length;
        edges.push([i, j]);
        if (rand() > 0.5) edges.push([i, (i + 5) % nodes.length]);
      });
      return (
        <g {...common}>
          <circle cx={cx} cy={cy} r={70} opacity={0.35} strokeDasharray="2 5" />
          {edges.map(([a, b], k) => (
            <line key={k} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} opacity={0.55} />
          ))}
          {nodes.map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r={k % 3 === 0 ? 4 : 2.4} fill={stroke} />
          ))}
          <path d={`M ${cx - 110} ${cy + 62} q 12 -22 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0`} opacity={0.45} />
        </g>
      );
    }
    case 'person': {
      return (
        <g {...common}>
          <path d={`M ${cx - 46} ${cy + 70} V ${cy - 14} a 46 46 0 0 1 92 0 V ${cy + 70}`} opacity={0.7} />
          <circle cx={cx} cy={cy - 16} r={30} opacity={0.4} strokeDasharray="1 4" />
          <circle cx={cx} cy={cy - 12} r={14} />
          <path d={`M ${cx - 30} ${cy + 46} q 0 -30 30 -30 q 30 0 30 30`} />
          {Array.from({ length: 9 }, (_, k) => {
            const a = Math.PI + (k / 8) * Math.PI;
            const [x1, y1] = polar(cx, cy - 12, 36, a);
            const [x2, y2] = polar(cx, cy - 12, 44 + rand() * 6, a);
            return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} opacity={0.6} />;
          })}
        </g>
      );
    }
    case 'text': {
      const lines = 5;
      return (
        <g {...common}>
          <path d={`M ${cx} ${cy - 30} q -34 -12 -70 -4 v 74 q 36 -8 70 4 q 34 -12 70 -4 v -74 q -36 -8 -70 4 z`} />
          <line x1={cx} y1={cy - 30} x2={cx} y2={cy + 44} />
          {Array.from({ length: lines }, (_, k) => (
            <g key={k} opacity={0.55}>
              <line x1={cx - 58} y1={cy - 18 + k * 12} x2={cx - 12 - rand() * 10} y2={cy - 16 + k * 12} />
              <line x1={cx + 12 + rand() * 10} y1={cy - 16 + k * 12} x2={cx + 58} y2={cy - 18 + k * 12} />
            </g>
          ))}
          {Array.from({ length: 7 }, (_, k) => {
            const a = -Math.PI / 2 + (k - 3) * 0.32;
            const [x1, y1] = polar(cx, cy - 34, 10, a);
            const [x2, y2] = polar(cx, cy - 34, 26 + rand() * 10, a);
            return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} opacity={0.5} />;
          })}
        </g>
      );
    }
    case 'practice': {
      const petals = 8;
      return (
        <g {...common}>
          {[0, 1, 2].map((k) => (
            <ellipse key={k} cx={cx} cy={cy + 40} rx={60 + k * 22} ry={8 + k * 3} opacity={0.5 - k * 0.12} />
          ))}
          {Array.from({ length: petals }, (_, k) => {
            const a = Math.PI + (k / (petals - 1)) * Math.PI;
            const [tx, ty] = polar(cx, cy + 30, 56, a);
            const [lx, ly] = polar(cx, cy + 30, 20, a - 0.35);
            const [rx, ry] = polar(cx, cy + 30, 20, a + 0.35);
            return <path key={k} d={`M ${cx} ${cy + 30} Q ${lx} ${ly} ${tx} ${ty} Q ${rx} ${ry} ${cx} ${cy + 30}`} />;
          })}
          <circle cx={cx} cy={cy - 30} r={6} fill={stroke} />
        </g>
      );
    }
    case 'symbol': {
      const n = [5, 7, 8, 9][Math.floor(rand() * 4)];
      const k = n === 8 ? 3 : 2;
      const pts = Array.from({ length: n }, (_, i) => polar(cx, cy, 62, -Math.PI / 2 + (i * 2 * Math.PI) / n));
      const order = Array.from({ length: n }, (_, i) => pts[(i * k) % n]);
      return (
        <g {...common}>
          <circle cx={cx} cy={cy} r={70} opacity={0.5} />
          <polygon points={order.map((p) => p.join(',')).join(' ')} />
          <polygon points={pts.map((p) => p.join(',')).join(' ')} opacity={0.45} />
          <circle cx={cx} cy={cy} r={8} />
        </g>
      );
    }
    case 'concept':
    default: {
      const rot = Math.floor(rand() * 45);
      return (
        <g {...common}>
          <circle cx={cx - 22} cy={cy} r={44} />
          <circle cx={cx + 22} cy={cy} r={44} />
          <circle cx={cx} cy={cy} r={70} opacity={0.45} />
          <rect x={cx - 30} y={cy - 30} width={60} height={60} transform={`rotate(${rot} ${cx} ${cy})`} opacity={0.55} />
          <circle cx={cx} cy={cy} r={4} fill={stroke} />
        </g>
      );
    }
  }
}

/** A generated thumbnail for an article: a motif for its kind of entry, tinted with its level on the spectrum. */
export default function Emblem({ slug, type, color, className }: { slug: string; type: EntryType; color: string; className?: string }) {
  const rand = rng(slug);
  const gid = `emb-${slug}`;
  const stars = Array.from({ length: 26 }, () => [r2(rand() * 320), r2(rand() * 180), r2(rand() * 1.1 + 0.3), r2(rand() * 0.6 + 0.2)]);
  const glowX = 110 + Math.round(rand() * 100);
  return (
    <svg viewBox="0 0 320 180" className={className} role="img" aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`${gid}-bg`} cx={glowX / 320} cy="0.5" r="0.75">
          <stop offset="0" stopColor={color} stopOpacity="0.38" />
          <stop offset="0.55" stopColor={color} stopOpacity="0.08" />
          <stop offset="1" stopColor="#050507" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="180" fill="#07070b" />
      <rect width="320" height="180" fill={`url(#${gid}-bg)`} />
      {stars.map(([x, y, r, o], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={o} />
      ))}
      <Motif type={type} rand={rand} stroke={color} />
    </svg>
  );
}
