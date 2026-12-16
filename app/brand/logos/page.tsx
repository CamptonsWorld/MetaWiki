import type { Metadata } from 'next';
import LogoSheet from '@/components/brand/LogoSheet';
import { LOGOS } from '@/components/brand/logos';

export const metadata: Metadata = {
  title: 'Logo concepts',
  description: 'Fifty logo concepts for MetaWiki, from sacred geometry to wordmarks, all drawn in the spectrum of consciousness.',
};

export default function LogosPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <p className="eyebrow">Brand</p>
      <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">
        {LOGOS.length} logo concepts
      </h1>
      <p className="mt-4 max-w-3xl text-lg text-muted">
        Every mark is drawn in code, so it stays sharp at any size and can be changed in one place. Concept 01, the Spectrum Seed, is in
        use as the site logo and browser icon. Each tile shows the mark on dark and light backgrounds and at favicon size.
      </p>
      <LogoSheet />
    </div>
  );
}
