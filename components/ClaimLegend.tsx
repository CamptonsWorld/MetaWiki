import { CLAIM_LABELS, CLAIM_TYPES } from '@/lib/content/schema';

export default function ClaimLegend({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={compact ? 'flex flex-wrap gap-2' : 'grid gap-3 sm:grid-cols-2'}>
      {CLAIM_TYPES.map((c) => (
        <li key={c} className={`claim-${c} ${compact ? '' : 'glass rounded-xl p-4'}`}>
          <span className="claim-tag" title={CLAIM_LABELS[c].description}>
            {CLAIM_LABELS[c].label}
          </span>
          {!compact && <p className="mt-2 text-sm text-muted">{CLAIM_LABELS[c].description}</p>}
        </li>
      ))}
    </ul>
  );
}
