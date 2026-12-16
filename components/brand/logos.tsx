/* Fifty logo concepts for MetaWiki. Each mark draws in a 120 × 120 box centred on (60, 60). */
import type { ReactNode } from 'react';

export const SPECTRUM = ['#b91c1c', '#ea580c', '#f59e0b', '#facc15', '#a3e635', '#4ade80', '#2dd4bf', '#22d3ee', '#60a5fa', '#818cf8', '#a78bfa', '#e9d5ff'];
const r2 = (n: number) => Math.round(n * 100) / 100;
const pt = (r: number, a: number, cx = 60, cy = 60): [number, number] => [r2(cx + r * Math.cos(a)), r2(cy + r * Math.sin(a))];
const poly = (n: number, r: number, rot = -Math.PI / 2, cx = 60, cy = 60) =>
  Array.from({ length: n }, (_, i) => pt(r, rot + (i * 2 * Math.PI) / n, cx, cy).join(',')).join(' ');
const ring = (n: number, r: number, rot = -Math.PI / 2) => Array.from({ length: n }, (_, i) => pt(r, rot + (i * 2 * Math.PI) / n));
const arc = (r: number, a0: number, a1: number, cx = 60, cy = 60) => {
  const [x0, y0] = pt(r, a0, cx, cy);
  const [x1, y1] = pt(r, a1, cx, cy);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
};

export type Family = 'Sacred geometry' | 'Spectrum' | 'Symbol' | 'Monogram' | 'Wordmark' | 'Emblem';
type Draw = (g: string) => ReactNode;
export type LogoConcept = { id: string; name: string; family: Family; note: string; draw: Draw };

const S = (g: string, w = 3) => ({ stroke: g, strokeWidth: w, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

export const LOGOS: LogoConcept[] = [
  {
    id: 'spectrum-seed',
    name: 'Spectrum Seed',
    family: 'Sacred geometry',
    note: 'The seed of life inside an open ring, drawn in the spectrum. Chosen as the site mark and browser icon.',
    draw: (g) => (
      <g {...S(g, 3)}>
        <circle cx={60} cy={60} r={50} strokeDasharray="276 38" transform="rotate(-62 60 60)" />
        <circle cx={60} cy={60} r={20} />
        {ring(6, 20).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20} />)}
        <circle cx={60} cy={60} r={4.5} fill="currentColor" stroke="none" />
      </g>
    ),
  },
  {
    id: 'flower-of-life',
    name: 'Flower of Life',
    family: 'Sacred geometry',
    note: 'Nineteen interlocking circles, the classic pattern found from Egypt to China.',
    draw: (g) => {
      const r = 14;
      const centres: [number, number][] = [[60, 60], ...ring(6, r), ...ring(6, r * 2), ...ring(6, r * Math.sqrt(3), -Math.PI / 2 + Math.PI / 6)];
      return (
        <g {...S(g, 1.8)}>
          <clipPath id={`${g.slice(5, -1)}-clip`}>
            <circle cx={60} cy={60} r={44} />
          </clipPath>
          <g clipPath={`url(#${g.slice(5, -1)}-clip)`}>
            {centres.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r} />)}
          </g>
          <circle cx={60} cy={60} r={44} strokeWidth={3} />
          <circle cx={60} cy={60} r={50} strokeWidth={1.5} />
        </g>
      );
    },
  },
  {
    id: 'metatron',
    name: 'Metatron’s Cube',
    family: 'Sacred geometry',
    note: 'Thirteen circles joined by every straight line: all five Platonic solids hide inside.',
    draw: (g) => {
      const pts: [number, number][] = [[60, 60], ...ring(6, 22), ...ring(6, 44)];
      const lines: [number, number][] = [];
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) lines.push([i, j]);
      return (
        <g {...S(g, 0.9)}>
          {lines.map(([a, b], i) => <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} opacity={0.6} />)}
          {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} strokeWidth={2} />)}
        </g>
      );
    },
  },
  {
    id: 'vesica',
    name: 'Vesica',
    family: 'Sacred geometry',
    note: 'Two circles overlapping at their centres; the shared almond is where two worlds meet.',
    draw: (g) => (
      <g>
        <path d="M 60 29.7 A 35 35 0 0 1 60 90.3 A 35 35 0 0 1 60 29.7 Z" fill={g} opacity={0.9} />
        <circle cx={42.5} cy={60} r={35} {...S(g, 2.5)} />
        <circle cx={77.5} cy={60} r={35} {...S(g, 2.5)} />
      </g>
    ),
  },
  {
    id: 'inner-eye',
    name: 'Inner Eye',
    family: 'Symbol',
    note: 'An almond eye whose iris is the full spectrum: seeing inward.',
    draw: (g) => (
      <g>
        <path d="M 12 60 Q 60 14 108 60 Q 60 106 12 60 Z" {...S(g, 3.5)} />
        <circle cx={60} cy={60} r={20} fill={g} />
        <circle cx={60} cy={60} r={8} fill="#050507" />
        <circle cx={55} cy={55} r={3} fill="#fff" />
      </g>
    ),
  },
  {
    id: 'spectrum-ring',
    name: 'Seventeen',
    family: 'Spectrum',
    note: 'The seventeen levels of the Map of Consciousness as a ring of arcs, rising clockwise.',
    draw: () => (
      <g fill="none" strokeWidth={9} strokeLinecap="round">
        {Array.from({ length: 17 }, (_, i) => {
          const a0 = -Math.PI / 2 + (i / 17) * Math.PI * 2 + 0.06;
          const a1 = -Math.PI / 2 + ((i + 1) / 17) * Math.PI * 2 - 0.06;
          return <path key={i} d={arc(44, a0, a1)} stroke={SPECTRUM[Math.floor((i / 17) * SPECTRUM.length)]} />;
        })}
        <circle cx={60} cy={60} r={6} fill="currentColor" stroke="none" />
      </g>
    ),
  },
  {
    id: 'golden-spiral',
    name: 'Golden Spiral',
    family: 'Sacred geometry',
    note: 'Quarter arcs growing by the golden ratio, the curve of shells and galaxies.',
    draw: (g) => {
      let d = 'M 60 60';
      let r = 2.2;
      let a = 0;
      let [cx, cy] = [60, 60];
      for (let i = 0; i < 8; i++) {
        const [ex, ey] = pt(r, a + Math.PI / 2, cx, cy);
        d += ` A ${r2(r)} ${r2(r)} 0 0 1 ${ex} ${ey}`;
        const nr = r * 1.618;
        const [ncx, ncy] = pt(nr - r, a + Math.PI / 2 + Math.PI, ex, ey);
        [cx, cy] = [ncx, ncy];
        r = nr;
        a += Math.PI / 2;
      }
      return <path d={d} {...S(g, 3)} transform="translate(-6 -4)" />;
    },
  },
  {
    id: 'infinity',
    name: 'Infinite Loop',
    family: 'Symbol',
    note: 'A lemniscate: the endless return of inquiry, and the ∞ stage of the Dimension Viewer.',
    draw: (g) => <path d="M 60 60 C 75 38, 104 38, 104 60 C 104 82, 75 82, 60 60 C 45 38, 16 38, 16 60 C 16 82, 45 82, 60 60 Z" {...S(g, 6)} />,
  },
  {
    id: 'peaks-m',
    name: 'Twin Peaks M',
    family: 'Monogram',
    note: 'An M drawn as two mountains: the ascent of the soul in many traditions.',
    draw: (g) => <path d="M 18 94 L 42 34 L 60 70 L 78 34 L 102 94" {...S(g, 8)} />,
  },
  {
    id: 'mw-ligature',
    name: 'MW Diamond',
    family: 'Monogram',
    note: 'An M above and its mirror W below, meeting as a diamond: as above, so below.',
    draw: (g) => (
      <g {...S(g, 5)}>
        <path d="M 22 56 L 22 22 L 60 50 L 98 22 L 98 56" />
        <path d="M 22 64 L 22 98 L 60 70 L 98 98 L 98 64" />
      </g>
    ),
  },
  {
    id: 'tree-nodes',
    name: 'Tree of Nodes',
    family: 'Symbol',
    note: 'Ten nodes and their paths, after the Kabbalistic Tree of Life, read as a knowledge graph.',
    draw: (g) => {
      const n: [number, number][] = [[60, 12], [86, 26], [34, 26], [86, 52], [34, 52], [60, 64], [86, 80], [34, 80], [60, 92], [60, 112]];
      const e = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 6], [4, 7], [5, 6], [5, 7], [6, 7], [6, 8], [7, 8], [5, 8], [8, 9], [0, 5]];
      return (
        <g>
          {e.map(([a, b], i) => <line key={i} x1={n[a][0]} y1={n[a][1]} x2={n[b][0]} y2={n[b][1]} {...S(g, 1.5)} opacity={0.75} />)}
          {n.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} {...S(g, 2.5)} fill="#050507" />)}
        </g>
      );
    },
  },
  {
    id: 'orbit',
    name: 'Orbit',
    family: 'Symbol',
    note: 'Three orbits around a bright centre: matter and mind circling the same question.',
    draw: (g) => (
      <g {...S(g, 2.5)}>
        {[0, 60, 120].map((r) => <ellipse key={r} cx={60} cy={60} rx={48} ry={17} transform={`rotate(${r} 60 60)`} />)}
        <circle cx={60} cy={60} r={8} fill={g} />
      </g>
    ),
  },
  {
    id: 'lotus',
    name: 'Lotus',
    family: 'Symbol',
    note: 'A lotus rising from still water, a symbol of awakening across Asia.',
    draw: (g) => (
      <g {...S(g, 2.8)}>
        <path d="M 60 30 C 72 46, 72 70, 60 84 C 48 70, 48 46, 60 30 Z" />
        <path d="M 60 84 C 52 64, 34 52, 22 50 C 24 68, 38 82, 60 84 Z" />
        <path d="M 60 84 C 68 64, 86 52, 98 50 C 96 68, 82 82, 60 84 Z" />
        <path d="M 60 84 C 44 76, 22 74, 10 78 C 22 88, 42 90, 60 84 Z" opacity={0.7} />
        <path d="M 60 84 C 76 76, 98 74, 110 78 C 98 88, 78 90, 60 84 Z" opacity={0.7} />
        <path d="M 30 98 H 90 M 42 106 H 78" opacity={0.6} />
      </g>
    ),
  },
  {
    id: 'ouroboros',
    name: 'Ouroboros',
    family: 'Symbol',
    note: 'The serpent eating its tail: the alchemical emblem of eternity and self-renewal.',
    draw: (g) => (
      <g {...S(g, 7)}>
        <path d={arc(40, -Math.PI / 2 + 0.45, Math.PI * 1.5 - 0.2)} />
        <path d="M 60 13 l 13 7 l -13 7" strokeWidth={4} />
        <circle cx={66} cy={18} r={1.5} fill="#050507" stroke="none" />
      </g>
    ),
  },
  {
    id: 'sunrise',
    name: 'Sunrise',
    family: 'Symbol',
    note: 'A sun breaking the horizon: illumination, and the first light of understanding.',
    draw: (g) => (
      <g {...S(g, 3)}>
        <path d="M 30 78 A 30 30 0 0 1 90 78" fill={g} stroke="none" />
        {Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI + (i / 8) * Math.PI;
          const [x1, y1] = pt(38, a, 60, 78);
          const [x2, y2] = pt(50, a, 60, 78);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
        <path d="M 12 86 H 108 M 28 96 H 92" />
      </g>
    ),
  },
  {
    id: 'crescent',
    name: 'Crescent and Star',
    family: 'Symbol',
    note: 'A waxing crescent and a single star: reflection, and light in the dark.',
    draw: (g) => (
      <g>
        <path d="M 74 18 A 44 44 0 1 0 74 102 A 34 34 0 1 1 74 18 Z" fill={g} />
        <polygon points={poly(5, 10, -Math.PI / 2, 88, 60).split(' ').map((p, i, arr) => arr[(i * 2) % 5]).join(' ')} fill={g} />
      </g>
    ),
  },
  {
    id: 'triangle-eye',
    name: 'Eye in the Triangle',
    family: 'Symbol',
    note: 'The radiant eye within a triangle, recast in the spectrum.',
    draw: (g) => (
      <g {...S(g, 3.5)}>
        <polygon points="60,14 108,98 12,98" />
        <path d="M 38 72 Q 60 52 82 72 Q 60 92 38 72 Z" />
        <circle cx={60} cy={72} r={6} fill={g} />
      </g>
    ),
  },
  {
    id: 'concentric',
    name: 'Ripples',
    family: 'Spectrum',
    note: 'Seven concentric rings in spectrum colours, like waves of awareness spreading out.',
    draw: () => (
      <g fill="none" strokeWidth={3.5}>
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={60} cy={60} r={8 + i * 7} stroke={SPECTRUM[11 - i]} />)}
      </g>
    ),
  },
  {
    id: 'torus',
    name: 'Torus',
    family: 'Sacred geometry',
    note: 'Circles turned around an axis, forming the doughnut shape of self-sustaining flow.',
    draw: (g) => (
      <g {...S(g, 1.4)}>
        {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={60 + 18 * Math.cos((i / 18) * Math.PI * 2)} cy={60 + 18 * Math.sin((i / 18) * Math.PI * 2)} r={28} opacity={0.85} />)}
      </g>
    ),
  },
  {
    id: 'merkaba',
    name: 'Merkaba',
    family: 'Sacred geometry',
    note: 'Two interlaced triangles, the chariot of light of Jewish mysticism.',
    draw: (g) => (
      <g {...S(g, 3)}>
        <polygon points={poly(3, 48)} />
        <polygon points={poly(3, 48, Math.PI / 2)} />
        <polygon points={poly(6, 24, 0)} opacity={0.6} strokeWidth={1.5} />
        <circle cx={60} cy={60} r={5} fill={g} />
      </g>
    ),
  },
  {
    id: 'wiki-brackets',
    name: '[[M]]',
    family: 'Monogram',
    note: 'An M inside the double brackets that make a wiki link: everything connects.',
    draw: (g) => (
      <g {...S(g, 5)}>
        <path d="M 22 24 H 12 V 96 H 22 M 30 24 H 20" />
        <path d="M 98 24 H 108 V 96 H 98 M 90 24 H 100" />
        <path d="M 30 82 V 38 L 60 66 L 90 38 V 82" strokeWidth={7} />
      </g>
    ),
  },
  {
    id: 'open-book',
    name: 'Radiant Book',
    family: 'Symbol',
    note: 'An open book giving off light: the encyclopedia as illumination.',
    draw: (g) => (
      <g {...S(g, 3)}>
        <path d="M 60 56 Q 38 46 14 52 V 96 Q 38 90 60 100 Q 82 90 106 96 V 52 Q 82 46 60 56 Z" />
        <path d="M 60 56 V 100" />
        {[-0.9, -0.45, 0, 0.45, 0.9].map((o) => {
          const a = -Math.PI / 2 + o * 0.6;
          const [x1, y1] = pt(12, a, 60, 44);
          const [x2, y2] = pt(30, a, 60, 44);
          return <line key={o} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
    ),
  },
  {
    id: 'keyhole',
    name: 'Keyhole',
    family: 'Symbol',
    note: 'A keyhole full of light: the hidden made accessible.',
    draw: (g) => (
      <g>
        <circle cx={60} cy={60} r={50} fill="none" stroke="currentColor" strokeOpacity={0.25} strokeWidth={2} />
        <path d="M 60 24 A 16 16 0 0 1 70 52 L 76 92 H 44 L 50 52 A 16 16 0 0 1 60 24 Z" fill={g} />
      </g>
    ),
  },
  {
    id: 'portal',
    name: 'Portal',
    family: 'Symbol',
    note: 'An arched doorway glowing with the spectrum, after the original site’s doorway art.',
    draw: (g) => (
      <g>
        <path d="M 34 106 V 50 A 26 26 0 0 1 86 50 V 106 Z" fill={g} opacity={0.9} />
        <path d="M 24 110 V 48 A 36 36 0 0 1 96 48 V 110" {...S('currentColor', 2.5)} />
        <path d="M 14 110 H 106" {...S('currentColor', 2.5)} />
      </g>
    ),
  },
  {
    id: 'ascending-bars',
    name: 'Ascent',
    family: 'Spectrum',
    note: 'Seven bars rising through the spectrum: growth as a staircase of levels.',
    draw: () => (
      <g>
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={14 + i * 13.5} y={96 - (i + 1) * 11} width={9} height={(i + 1) * 11} rx={4.5} fill={SPECTRUM[2 + i]} />)}
      </g>
    ),
  },
  {
    id: 'prism',
    name: 'Prism',
    family: 'Spectrum',
    note: 'One white beam in, a spectrum out: one reality, many traditions.',
    draw: () => (
      <g strokeLinecap="round">
        <line x1={6} y1={70} x2={46} y2={60} stroke="currentColor" strokeWidth={3} />
        {SPECTRUM.slice(2, 11).map((c, i) => <line key={c} x1={68} y1={58 + i * 1.5} x2={114} y2={34 + i * 7.5} stroke={c} strokeWidth={3} />)}
        <polygon points="60,22 92,84 28,84" fill="#050507" stroke="currentColor" strokeWidth={3} strokeLinejoin="round" />
      </g>
    ),
  },
  {
    id: 'constellation-m',
    name: 'Constellation M',
    family: 'Monogram',
    note: 'Five stars joined into an M, a constellation for the night sky of the original site.',
    draw: (g) => {
      const p: [number, number][] = [[18, 92], [34, 30], [60, 70], [86, 30], [102, 92]];
      return (
        <g>
          <polyline points={p.map((x) => x.join(',')).join(' ')} {...S(g, 1.8)} strokeDasharray="1 5" />
          {p.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 2 ? 6 : 4.5} fill={g} />)}
        </g>
      );
    },
  },
  {
    id: 'circumpunct',
    name: 'Circumpunct',
    family: 'Symbol',
    note: 'A circle with a point: the ancient sign for the sun, the monad and the self.',
    draw: (g) => (
      <g>
        <circle cx={60} cy={60} r={44} {...S(g, 7)} />
        <circle cx={60} cy={60} r={10} fill={g} />
      </g>
    ),
  },
  {
    id: 'enso',
    name: 'Ensō',
    family: 'Symbol',
    note: 'The Zen circle drawn in one breath, left open: enlightenment and imperfection together.',
    draw: (g) => <path d="M 82 22 C 50 6, 14 30, 16 62 C 18 94, 54 112, 84 96 C 104 84, 108 58, 96 40 C 92 46, 98 62, 90 78 C 78 98, 46 100, 30 80 C 16 62, 26 30, 50 22 C 62 18, 74 20, 82 22 Z" fill={g} />,
  },
  {
    id: 'hex-lattice',
    name: 'Hex Lattice',
    family: 'Sacred geometry',
    note: 'A honeycomb of hexagons: knowledge as a structure built cell by cell.',
    draw: (g) => (
      <g {...S(g, 2)}>
        {[[60, 60], ...ring(6, 30.3, -Math.PI / 2 + Math.PI / 6)].map(([x, y], i) => <polygon key={i} points={poly(6, 17, 0, x, y)} opacity={i === 0 ? 1 : 0.8} />)}
      </g>
    ),
  },
  {
    id: 'pixel-stars',
    name: 'Pixel M',
    family: 'Monogram',
    note: 'An M built from glowing pixels, for small screens and app icons.',
    draw: () => {
      const map = ['10001', '11011', '10101', '10001', '10001'];
      return (
        <g>
          {map.flatMap((row, y) => [...row].map((c, x) => (c === '1' ? <rect key={`${x}-${y}`} x={17 + x * 18} y={17 + y * 18} width={14} height={14} rx={3} fill={SPECTRUM[4 + x + y]} /> : null)))}
        </g>
      );
    },
  },
  {
    id: 'wave',
    name: 'Wave',
    family: 'Spectrum',
    note: 'A single wave passing through the spectrum: vibration, frequency, breath.',
    draw: (g) => <path d="M 8 60 C 20 20, 34 20, 46 60 S 72 100, 84 60 S 108 20, 112 40" {...S(g, 7)} />,
  },
  {
    id: 'spectrum-wordmark',
    name: 'Spectrum Wordmark',
    family: 'Wordmark',
    note: 'The name set in Outfit Extra Bold with the spectrum running through it.',
    draw: (g) => (
      <text x={60} y={68} textAnchor="middle" fontFamily="Outfit Variable, sans-serif" fontWeight={800} fontSize={22} fill={g} letterSpacing={-0.5}>
        MetaWiki
      </text>
    ),
  },
  {
    id: 'stacked',
    name: 'Stacked',
    family: 'Wordmark',
    note: 'META over WIKI, tightly stacked, with a spectrum rule between.',
    draw: (g) => (
      <g fontFamily="Outfit Variable, sans-serif" fontWeight={800} textAnchor="middle" fill="currentColor">
        <text x={60} y={52} fontSize={28} letterSpacing={3}>META</text>
        <rect x={22} y={58} width={76} height={3} rx={1.5} fill={g} />
        <text x={60} y={90} fontSize={28} letterSpacing={3}>WIKI</text>
      </g>
    ),
  },
  {
    id: 'serif',
    name: 'Scholar Serif',
    family: 'Wordmark',
    note: 'A classical serif, for print, citations and the scholarly side of the brand.',
    draw: (g) => (
      <g textAnchor="middle">
        <text x={60} y={64} fontFamily="Georgia, 'Times New Roman', serif" fontSize={22} fill="currentColor" fontStyle="italic">MetaWiki</text>
        <rect x={40} y={74} width={40} height={2} fill={g} />
      </g>
    ),
  },
  {
    id: 'mono',
    name: 'meta.wiki',
    family: 'Wordmark',
    note: 'A monospaced, domain-style mark for developers and the open-source side.',
    draw: (g) => (
      <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize={17} textAnchor="middle">
        <text x={60} y={66} fill="currentColor">
          meta<tspan fill={g}>.</tspan>wiki
        </text>
        <rect x={93} y={70} width={9} height={2.5} fill={g} />
      </g>
    ),
  },
  {
    id: 'seal',
    name: 'Seal',
    family: 'Emblem',
    note: 'A circular seal with the motto around the rim, for certificates and reviewed articles.',
    draw: (g) => (
      <g>
        <defs>
          <path id={`seal-path-${g.slice(5, -1)}`} d="M 60 60 m -40 0 a 40 40 0 1 1 80 0 a 40 40 0 1 1 -80 0" />
        </defs>
        <circle cx={60} cy={60} r={54} {...S(g, 2.5)} />
        <circle cx={60} cy={60} r={28} {...S(g, 1.5)} />
        <text fontFamily="Outfit Variable, sans-serif" fontWeight={700} fontSize={9.4} letterSpacing={2.2} fill="currentColor">
          <textPath href={`#seal-path-${g.slice(5, -1)}`}>METAWIKI · SCIENCE · SPIRIT · SOURCES ·</textPath>
        </text>
        {ring(6, 10).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} {...S(g, 1.4)} />)}
      </g>
    ),
  },
  {
    id: 'crest',
    name: 'Crest',
    family: 'Emblem',
    note: 'A shield carrying the seed of life, for the formal, institutional voice.',
    draw: (g) => (
      <g>
        <path d="M 60 10 L 100 24 V 58 C 100 84, 82 100, 60 110 C 38 100, 20 84, 20 58 V 24 Z" {...S(g, 3.5)} />
        <g {...S(g, 1.8)}>
          <circle cx={60} cy={58} r={12} />
          {ring(6, 12).map(([x, y], i) => <circle key={i} cx={x} cy={y - 2} r={12} />)}
        </g>
      </g>
    ),
  },
  {
    id: 'neuron',
    name: 'Neuron',
    family: 'Symbol',
    note: 'A nerve cell with branching dendrites: the science of the mind.',
    draw: (g) => (
      <g {...S(g, 3)}>
        <circle cx={46} cy={52} r={12} fill={g} />
        <path d="M 36 44 L 18 28 M 26 36 L 14 38 M 38 62 L 20 80 M 28 70 L 16 66 M 44 40 L 40 16 M 42 26 L 30 20" />
        <path d="M 57 58 C 72 66, 84 70, 100 92 M 92 80 L 106 82 M 98 88 L 96 104" />
        {[66, 76, 86].map((x, i) => <ellipse key={x} cx={x} cy={63 + i * 7} rx={5} ry={3} transform={`rotate(32 ${x} ${63 + i * 7})`} />)}
      </g>
    ),
  },
  {
    id: 'mandala-8',
    name: 'Eight-fold Mandala',
    family: 'Sacred geometry',
    note: 'Eight petals in two layers, a balanced, meditative emblem.',
    draw: (g) => (
      <g {...S(g, 2)}>
        {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={60} cy={36} rx={9} ry={24} transform={`rotate(${i * 45} 60 60)`} />)}
        {Array.from({ length: 8 }, (_, i) => <ellipse key={`b${i}`} cx={60} cy={30} rx={5} ry={22} transform={`rotate(${i * 45 + 22.5} 60 60)`} opacity={0.6} />)}
        <circle cx={60} cy={60} r={7} fill={g} />
      </g>
    ),
  },
  {
    id: 'labyrinth',
    name: 'Labyrinth',
    family: 'Symbol',
    note: 'Nested paths leading to a centre: one way in, no dead ends.',
    draw: (g) => (
      <g {...S(g, 3.5)}>
        {[46, 36, 26, 16].map((r, i) => <path key={r} d={arc(r, -Math.PI / 2 + 0.35 + (i % 2) * 0.5, Math.PI * 1.5 - 0.35 + (i % 2) * 0.5)} />)}
        <line x1={60} y1={14} x2={60} y2={34} />
        <circle cx={60} cy={60} r={4} fill={g} />
      </g>
    ),
  },
  {
    id: 'compass',
    name: 'Compass Rose',
    family: 'Symbol',
    note: 'An eight-pointed star for orientation: MetaWiki as a guide.',
    draw: (g) => (
      <g>
        <polygon points="60,6 68,52 114,60 68,68 60,114 52,68 6,60 52,52" fill={g} />
        <polygon points="60,26 64,56 94,60 64,64 60,94 56,64 26,60 56,56" fill="#050507" transform="rotate(45 60 60)" opacity={0.85} />
        <circle cx={60} cy={60} r={4} fill="#fff" />
      </g>
    ),
  },
  {
    id: 'stairs-sun',
    name: 'Steps to the Sun',
    family: 'Spectrum',
    note: 'Coloured steps climbing to a circle of light, Plato’s ascent out of the cave.',
    draw: (g) => (
      <g>
        {Array.from({ length: 5 }, (_, i) => <rect key={i} x={10 + i * 15} y={100 - (i + 1) * 12} width={15} height={(i + 1) * 12} fill={SPECTRUM[i * 2 + 1]} />)}
        <circle cx={96} cy={26} r={15} fill={g} />
      </g>
    ),
  },
  {
    id: 'gradient-m',
    name: 'Solid M',
    family: 'Monogram',
    note: 'A heavy, rounded M filled with the spectrum, for app icons and stickers.',
    draw: (g) => <path d="M 16 98 V 30 Q 16 20 26 24 L 60 52 L 94 24 Q 104 20 104 30 V 98 H 84 V 56 L 60 76 L 36 56 V 98 Z" fill={g} />,
  },
  {
    id: 'eclipse',
    name: 'Eclipse',
    family: 'Symbol',
    note: 'A dark disc with a spectrum corona: the unknown, ringed with light.',
    draw: (g) => (
      <g>
        <circle cx={60} cy={60} r={40} fill={g} style={{ filter: 'blur(4px)' }} />
        <circle cx={60} cy={60} r={36} fill={g} />
        <circle cx={64} cy={57} r={35} fill="#050507" />
      </g>
    ),
  },
  {
    id: 'quote-orb',
    name: 'Teaching',
    family: 'Symbol',
    note: 'An opening quotation mark beside an orb: a voice from the traditions.',
    draw: (g) => (
      <g>
        <path d="M 22 70 Q 22 40 44 30 L 48 38 Q 36 46 36 56 H 46 V 80 H 22 Z M 54 70 Q 54 40 76 30 L 80 38 Q 68 46 68 56 H 78 V 80 H 54 Z" fill="currentColor" />
        <circle cx={96} cy={78} r={12} fill={g} />
      </g>
    ),
  },
  {
    id: 'moon-phases',
    name: 'Phases',
    family: 'Symbol',
    note: 'The moon from new to full: growth in stages, the rhythm of practice.',
    draw: (g) => (
      <g>
        {[0, 5, 9, 14, 99].map((off, i) => (
          <g key={i}>
            <circle cx={16 + i * 22} cy={60} r={9} fill={i === 0 ? 'none' : g} stroke={g} strokeWidth={1.5} />
            {i > 0 && off < 99 && <circle cx={16 + i * 22 - off} cy={60} r={9} fill="#050507" />}
          </g>
        ))}
      </g>
    ),
  },
  {
    id: 'dot-matrix',
    name: 'Nine Points',
    family: 'Spectrum',
    note: 'A three-by-three grid in spectrum order, the centre brightest: many views, one focus.',
    draw: () => (
      <g>
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={30 + (i % 3) * 30} cy={30 + Math.floor(i / 3) * 30} r={i === 4 ? 13 : 9} fill={SPECTRUM[i + 2]} />)}
      </g>
    ),
  },
  {
    id: 'chakra-column',
    name: 'Column of Lights',
    family: 'Spectrum',
    note: 'Seven lights stacked on a line, red to violet: the energy centres of yogic tradition.',
    draw: () => (
      <g>
        <line x1={60} y1={10} x2={60} y2={110} stroke="currentColor" strokeOpacity={0.3} strokeWidth={2} />
        {[1, 2, 3, 5, 7, 9, 11].map((c, i) => <circle key={c} cx={60} cy={100 - i * 13.5} r={i === 6 ? 7 : 5.5} fill={SPECTRUM[c]} />)}
      </g>
    ),
  },
  {
    id: 'm-orb',
    name: 'Orb and Arc',
    family: 'Monogram',
    note: 'A single arc over a glowing orb: the minimal mark, for when there is almost no room.',
    draw: (g) => (
      <g>
        <path d="M 20 86 A 40 40 0 0 1 100 86" {...S(g, 8)} />
        <circle cx={60} cy={72} r={14} fill={g} />
      </g>
    ),
  },
];
