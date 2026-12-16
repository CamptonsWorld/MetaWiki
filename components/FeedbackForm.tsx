'use client';

import { useState } from 'react';
import { SITE } from '@/lib/site';
import { useStore } from '@/lib/store';

type Field = { id: string; label: string; kind: 'text' | 'textarea' | 'select'; options?: string[]; required?: boolean; placeholder?: string; rows?: number };
type Saved = { kind: string; title: string; date: string; body: string };
const EMPTY: Saved[] = [];

export default function FeedbackForm({ kind, label, fields, titleField, intro }: { kind: 'suggestion' | 'bug'; label: string; fields: Field[]; titleField: string; intro?: string }) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.id, f.options?.[0] ?? ''])));
  const [saved, setSaved] = useStore<Saved[]>('mw-feedback', EMPTY);
  const [ready, setReady] = useState<Saved | null>(null);
  const [copied, setCopied] = useState(false);

  const compose = (): Saved => {
    const title = `${kind === 'bug' ? 'Bug' : 'Suggestion'}: ${values[titleField] || 'Untitled'}`.slice(0, 120);
    const lines = fields.filter((f) => f.id !== titleField && values[f.id]).map((f) => `**${f.label}**\n${values[f.id]}`);
    if (kind === 'bug' && typeof window !== 'undefined') lines.push(`**Browser**\n${navigator.userAgent}`);
    return { kind, title, date: new Date().toISOString().slice(0, 10), body: `${lines.join('\n\n')}\n\n_Sent from the MetaWiki ${label.toLowerCase()}._` };
  };

  const issueUrl = (s: Saved) =>
    `https://github.com/${SITE.repo}/issues/new?${new URLSearchParams({ title: s.title, body: s.body, labels: kind === 'bug' ? 'bug' : 'enhancement' }).toString()}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <form
        className="glass space-y-4 rounded-2xl p-6"
        onSubmit={(e) => {
          e.preventDefault();
          const s = compose();
          setSaved((prev) => [s, ...prev].slice(0, 20));
          setReady(s);
          setCopied(false);
        }}
      >
        {intro && <p className="text-sm text-muted">{intro}</p>}
        {fields.map((f) => (
          <label key={f.id} className="block text-sm">
            <span className="font-semibold text-ink">
              {f.label}
              {f.required && <span className="text-faint"> (required)</span>}
            </span>
            {f.kind === 'textarea' ? (
              <textarea
                required={f.required}
                rows={f.rows ?? 4}
                placeholder={f.placeholder}
                value={values[f.id]}
                onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-line bg-bg px-3 py-2 text-ink outline-none focus:border-line-strong"
              />
            ) : f.kind === 'select' ? (
              <select
                value={values[f.id]}
                onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-line bg-bg px-3 py-2 text-ink"
              >
                {f.options!.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input
                required={f.required}
                placeholder={f.placeholder}
                value={values[f.id]}
                onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-line bg-bg px-3 py-2 text-ink outline-none focus:border-line-strong"
              />
            )}
          </label>
        ))}
        <button type="submit" className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-bg hover:opacity-90">
          Prepare {kind === 'bug' ? 'report' : 'suggestion'}
        </button>
      </form>

      <div className="space-y-4">
        {ready ? (
          <div className="glass rounded-2xl p-6" aria-live="polite">
            <h2 className="font-heading text-xl font-bold">Ready to send</h2>
            <p className="mt-1 text-sm text-muted">
              Choose where to send it. GitHub opens a new issue with everything filled in; you can review it before posting. Or copy it
              and paste it into the Discord.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={issueUrl(ready)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg">
                Open on GitHub ↗
              </a>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(`${ready.title}\n\n${ready.body}`);
                    setCopied(true);
                  } catch {}
                }}
                className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink"
              >
                {copied ? 'Copied ✓' : 'Copy for Discord'}
              </button>
              <a href={SITE.discord} target="_blank" rel="noopener noreferrer" className="rounded-full px-4 py-2 text-sm font-semibold text-muted hover:text-ink">
                Open Discord ↗
              </a>
            </div>
          </div>
        ) : (
          <div className="glass rounded-2xl p-6 text-sm text-muted">
            <h2 className="font-heading text-xl font-bold text-ink">How this works</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5">
              <li>Fill in the form and press Prepare.</li>
              <li>Send it as a GitHub issue (a free GitHub account is needed) or paste it into the community Discord.</li>
              <li>The editors review every message. Nothing is sent until you choose to send it.</li>
            </ol>
          </div>
        )}
        {saved.filter((s) => s.kind === kind).length > 0 && (
          <div className="glass rounded-2xl p-6">
            <h2 className="font-heading text-lg font-bold">Your recent {kind === 'bug' ? 'reports' : 'suggestions'}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {saved
                .filter((s) => s.kind === kind)
                .slice(0, 5)
                .map((s, i) => (
                  <li key={i} className="flex items-center justify-between gap-3">
                    <span className="truncate text-muted">{s.title}</span>
                    <a href={issueUrl(s)} target="_blank" rel="noopener noreferrer" className="shrink-0 text-xs font-semibold text-faint hover:text-ink">Send ↗</a>
                  </li>
                ))}
            </ul>
            <p className="mt-3 text-xs text-faint">Kept in this browser so you do not lose a draft.</p>
          </div>
        )}
      </div>
    </div>
  );
}
