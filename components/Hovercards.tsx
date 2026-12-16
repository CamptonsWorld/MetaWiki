'use client';

import { useEffect, useRef, useState } from 'react';
import { loadIndex, KIND_LABEL, type IndexDoc } from '@/lib/search';

type Card = { doc: IndexDoc; x: number; y: number; above: boolean };

/** Shows a short preview card when hovering or focusing a [[wiki link]]. */
export default function Hovercards() {
  const [card, setCard] = useState<Card | null>(null);
  const docs = useRef<Map<string, IndexDoc> | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const show = async (el: HTMLElement) => {
      const key = el.dataset.preview;
      if (!key) return;
      if (!docs.current) {
        const list = await loadIndex();
        docs.current = new Map(list.map((d) => [d.key, d]));
      }
      const doc = docs.current.get(key);
      if (!doc) return;
      const rect = el.getBoundingClientRect();
      const above = rect.bottom + 180 > window.innerHeight;
      const x = Math.min(Math.max(rect.left, 12), window.innerWidth - 332);
      setCard({ doc, x, y: above ? rect.top - 8 : rect.bottom + 8, above });
    };
    const onOver = (e: Event) => {
      if (window.matchMedia('(hover: none)').matches) return;
      const el = (e.target as HTMLElement).closest<HTMLElement>('a[data-preview]');
      if (!el) return;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => show(el), 250);
    };
    const onOut = (e: Event) => {
      const el = (e.target as HTMLElement).closest('a[data-preview]');
      if (!el) return;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCard(null), 150);
    };
    const hide = () => setCard(null);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);
    document.addEventListener('focusin', onOver);
    document.addEventListener('focusout', onOut);
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
      document.removeEventListener('focusin', onOver);
      document.removeEventListener('focusout', onOut);
      window.removeEventListener('scroll', hide);
    };
  }, []);

  if (!card) return null;
  return (
    <div
      role="tooltip"
      className="glass pointer-events-none fixed z-[60] w-80 rounded-xl p-4 shadow-2xl"
      style={{ left: card.x, top: card.y, transform: card.above ? 'translateY(-100%)' : undefined }}
    >
      <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-faint">
        {KIND_LABEL[card.doc.kind]}
        {card.doc.type && card.doc.kind === 'article' ? ` · ${card.doc.type}` : ''}
      </div>
      <div className="mt-1 font-heading text-lg font-semibold text-ink">{card.doc.title}</div>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{card.doc.summary}</p>
    </div>
  );
}
