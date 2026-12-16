'use client';

import { useState } from 'react';
import { SITE, formatDate } from '@/lib/site';

export default function CiteThis({ title, slug, updated }: { title: string; slug: string; updated: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  const url = `${SITE.url}/wiki/${slug}`;
  const [y, m, d] = updated.split('-').map(Number);
  const month = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' });
  const styles = {
    APA: `MetaWiki contributors. (${y}, ${month} ${d}). ${title}. MetaWiki. ${url}`,
    MLA: `“${title}.” MetaWiki, ${formatDate(updated)}, ${url.replace(/^https?:\/\//, '')}.`,
    Chicago: `MetaWiki contributors. “${title}.” MetaWiki. Last modified ${formatDate(updated)}. ${url}.`,
  };
  return (
    <div className="space-y-3">
      {Object.entries(styles).map(([name, text]) => (
        <div key={name} className="rounded-xl border border-line p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-faint">{name}</span>
            <button
              type="button"
              className="text-xs font-semibold text-muted hover:text-ink"
              onClick={() => {
                navigator.clipboard?.writeText(text).then(() => {
                  setCopied(name);
                  setTimeout(() => setCopied(null), 1500);
                });
              }}
            >
              {copied === name ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="mt-1.5 break-words text-sm text-muted">{text}</p>
        </div>
      ))}
    </div>
  );
}
