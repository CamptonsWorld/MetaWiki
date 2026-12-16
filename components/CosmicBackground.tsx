'use client';

import { useEffect, useRef } from 'react';

function Mandala({ side }: { side: 'left' | 'right' }) {
  const circles: [number, number, number][] = [
    [250, 250, 220], [250, 250, 140], [250, 250, 70],
    [250, 110, 140], [250, 390, 140], [110, 250, 140], [390, 250, 140],
    [151, 151, 140], [349, 349, 140], [151, 349, 140], [349, 151, 140],
  ];
  return (
    <svg
      aria-hidden
      viewBox="0 0 500 500"
      fill="none"
      strokeWidth={1}
      className="sacred-geometry animate-spin-slow"
      style={side === 'left' ? { left: 'calc(-1 * min(26vw, 320px))' } : { right: 'calc(-1 * min(26vw, 320px))' }}
    >
      {circles.map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} />
      ))}
    </svg>
  );
}

/** A quiet star field and two slowly turning sacred-geometry mandalas, carried over from the original site. */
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
    const stars = Array.from({ length: 140 }, () => ({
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
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <Mandala side="left" />
      <Mandala side="right" />
    </div>
  );
}
