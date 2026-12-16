'use client';

import { useEffect, useRef } from 'react';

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
function Mandala() {
  return (
    <svg aria-hidden viewBox="-250 -250 500 500" fill="none" strokeWidth={0.9} className="sacred-geometry animate-spin-slow">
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

/** A quiet star field, a faint spectrum aurora and one slowly turning mandala, carried over from the original site. */
export default function CosmicBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    const stars = Array.from({ length: 160 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.1 + 0.3,
      speed: Math.random() * 0.00006 + 0.00002,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      const styles = getComputedStyle(document.documentElement);
      const rgb = styles.getPropertyValue('--mw-star').trim() || '255, 255, 255';
      const alpha = Number(styles.getPropertyValue('--mw-star-alpha')) || 0.7;
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        if (!reduced) s.y = (s.y - s.speed + 1) % 1;
        const twinkle = reduced ? 0.6 : 0.45 + 0.35 * Math.sin(t / 1400 + s.phase);
        ctx.fillStyle = `rgba(${rgb}, ${twinkle * alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) frame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="aurora" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <Mandala />
    </div>
  );
}
