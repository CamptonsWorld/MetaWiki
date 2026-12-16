'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const NAV = [
  { href: '/wiki', label: 'Articles' },
  { href: '/learn', label: 'Learn' },
  { href: '/map', label: 'Map' },
  { href: '/widgets', label: 'Widgets' },
  { href: '/forum', label: 'Forum' },
];

export default function NavLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname() ?? '/';
  return (
    <>
      {NAV.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`relative shrink-0 rounded-full font-medium transition ${mobile ? 'px-3 py-1 text-sm' : 'px-3 py-1.5 text-sm'} ${
              active ? 'bg-surface-2 text-ink' : 'text-muted hover:bg-surface-2 hover:text-ink'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
