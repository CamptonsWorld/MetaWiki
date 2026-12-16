import type { Metadata } from 'next';
import PageView from '@/components/PageView';
import { getPage } from '@/lib/content';

const page = getPage('standards');

export const metadata: Metadata = { title: page.title, description: page.summary };

export default function StandardsPage() {
  return <PageView page={getPage('standards')} />;
}
