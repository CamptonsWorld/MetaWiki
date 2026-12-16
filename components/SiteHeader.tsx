import Link from 'next/link';
import HeaderSearch from './HeaderSearch';
import LogoMark from './LogoMark';
import NavLinks from './NavLinks';
import ThemeToggle from './ThemeToggle';

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-bg/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-ink" aria-label="MetaWiki home">
          <LogoMark size={30} id="mw-mark-header" />
          <span className="font-heading text-xl font-extrabold tracking-tight">MetaWiki</span>
        </Link>
        <nav aria-label="Main" className="ml-2 hidden items-center gap-0.5 md:flex">
          <NavLinks />
        </nav>
        <div className="ml-auto flex flex-1 items-center justify-end gap-2">
          <HeaderSearch />
          <ThemeToggle />
        </div>
      </div>
      <nav aria-label="Main (mobile)" className="flex items-center gap-1 overflow-x-auto px-4 pb-2 md:hidden">
        <NavLinks mobile />
      </nav>
      <div className="spectrum-line" />
    </header>
  );
}
