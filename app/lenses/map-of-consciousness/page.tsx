import type { Metadata } from 'next';
import PageView from '@/components/PageView';
import { getPage } from '@/lib/content';

const page = getPage('map-of-consciousness');

export const metadata: Metadata = { title: page.title, description: page.summary };

export default function MapOfConsciousnessPage() {
  return (
    <PageView page={getPage('map-of-consciousness')}>
      <p className="mt-6 rounded-xl border border-dashed border-line-strong px-4 py-3 text-sm text-muted">
        This is an optional lens, not a measurement. The scale is popular in modern spirituality, but its method has not held up in
        controlled tests, so MetaWiki does not score articles with it.
      </p>
    </PageView>
  );
}
