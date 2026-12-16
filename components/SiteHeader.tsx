import Link from 'next/link';
import HeaderSearch from './HeaderSearch';
import ThemeToggle from './ThemeToggle';

const NAV = [
  { href: '/wiki', label: 'Library' },
  { href: '/glossary', label: 'Glossary' },
  { href: '/standards', label: 'Standards' },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="font-heading text-xl font-extrabold tracking-tight text-ink" aria-label="MetaWiki home">
          MetaWiki
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-full px-3 py-1.5 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex flex-1 items-center justify-end gap-2">
          <HeaderSearch />
          <ThemeToggle />
        </div>
      </div>
      <nav aria-label="Main (mobile)" className="flex items-center gap-1 overflow-x-auto px-4 pb-2 sm:hidden">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className="rounded-full px-3 py-1 text-sm font-medium text-muted hover:text-ink">
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
