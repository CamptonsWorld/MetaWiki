import Link from 'next/link';
import { SITE } from '@/lib/site';
import LogoMark from './LogoMark';

const COLUMNS = [
  {
    title: 'Read',
    links: [
      { href: '/wiki', label: 'Articles' },
      { href: '/learn', label: 'Learning paths' },
      { href: '/map', label: 'Map of Consciousness' },
      { href: '/glossary', label: 'Glossary' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { href: '/widgets', label: 'Widgets' },
      { href: '/forum', label: 'Forum' },
      { href: '/brand/logos', label: 'Logo concepts' },
      { href: '/standards', label: 'Editorial standards' },
      { href: '/credits', label: 'Image credits' },
    ],
  },
  {
    title: 'Help build it',
    links: [
      { href: '/suggest', label: 'Suggestion box' },
      { href: '/report-bug', label: 'Report a bug' },
      { href: `https://github.com/${SITE.repo}`, label: 'Source on GitHub', external: true },
      { href: SITE.discord, label: 'Community Discord', external: true },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="relative z-10 mt-24">
      <div className="spectrum-line opacity-60" />
      <div className="bg-bg/70 backdrop-blur">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 text-sm text-muted sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2 text-ink">
              <LogoMark size={28} id="mw-mark-footer" />
              <span className="font-heading text-lg font-bold">MetaWiki</span>
            </div>
            <p className="mt-3 max-w-xs">{SITE.tagline}. Free to read, open to improve.</p>
            <p className="mt-3 max-w-xs text-xs text-faint">
              Articles marked Draft have not yet been reviewed by an editor. Spectrum placements are a thematic lens, not a measurement.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <div className="eyebrow">{col.title}</div>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    {'external' in l ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="hover:text-ink">{l.label}</a>
                    ) : (
                      <Link href={l.href} className="hover:text-ink">{l.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
