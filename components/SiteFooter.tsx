import Link from 'next/link';
import { SITE } from '@/lib/site';

export default function SiteFooter() {
  return (
    <footer className="relative z-10 mt-24 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-muted sm:grid-cols-3 sm:px-6">
        <div>
          <div className="font-heading text-lg font-bold text-ink">MetaWiki</div>
          <p className="mt-2 max-w-xs">{SITE.tagline}. Free to read, open to improve.</p>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/wiki" className="hover:text-ink">Library</Link>
          <Link href="/glossary" className="hover:text-ink">Glossary</Link>
          <Link href="/standards" className="hover:text-ink">Editorial standards</Link>
          <Link href="/lenses/map-of-consciousness" className="hover:text-ink">The Map of Consciousness</Link>
        </div>
        <div className="flex flex-col gap-2">
          <a href={`https://github.com/${SITE.repo}`} className="hover:text-ink" target="_blank" rel="noopener noreferrer">Source and edit history on GitHub</a>
          <a href={SITE.discord} className="hover:text-ink" target="_blank" rel="noopener noreferrer">Community Discord</a>
          <p className="text-faint">Articles marked Draft have not yet been reviewed by an editor.</p>
        </div>
      </div>
    </footer>
  );
}
