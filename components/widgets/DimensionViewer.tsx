'use client';

import { useRef, useState } from 'react';

/**
 * Campton's Dimension Viewer, an interactive journey from the infinite through 0D, 1D, 2D, 3D and beyond.
 * It runs in its own frame so its styles stay separate, loads only when scrolled into view, and plays itself every five
 * seconds until the reader hovers over it.
 */
export default function DimensionViewer({ height = 420, title = 'Dimension Viewer' }: { height?: number; title?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  const fullscreen = () => {
    const el = wrap.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.().catch(() => window.open('/widgets/dimension-viewer/index.html', '_blank'));
  };

  return (
    <div>
      <div
        ref={wrap}
        className="relative overflow-hidden rounded-2xl border border-line bg-black shadow-[0_0_60px_-10px_rgba(129,140,248,0.35)]"
        style={{ height }}
      >
        <div className="spectrum-line absolute inset-x-0 top-0 z-10" />
        {!loaded && (
          <div className="absolute inset-0 grid place-items-center text-sm text-white/60">
            <span className="animate-pulse">Opening the dimensions…</span>
          </div>
        )}
        <iframe
          src="/widgets/dimension-viewer/index.html?mode=mini&autoplay=1"
          title={`${title}, an interactive journey through dimensions`}
          loading="lazy"
          allow="fullscreen"
          onLoad={() => setLoaded(true)}
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted">
          Scroll inside the viewer to travel between dimensions. It plays by itself and pauses while you hover.
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={fullscreen} className="rounded-full border border-line px-3.5 py-1.5 font-semibold text-ink transition hover:border-line-strong">
            Full screen ⛶
          </button>
          <a href="https://campton.live" target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-3.5 py-1.5 text-muted transition hover:border-line-strong hover:text-ink">
            campton.live ↗
          </a>
        </div>
      </div>
    </div>
  );
}
