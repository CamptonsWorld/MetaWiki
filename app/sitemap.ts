import type { MetadataRoute } from 'next';
import { getArticles } from '@/lib/content';
import { SITE } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/wiki', '/learn', '/practice', '/map', '/widgets', '/forum', '/suggest', '/report-bug', '/brand/logos', '/glossary', '/standards', '/credits'].map((p) => ({ url: `${SITE.url}${p}` }));
  const articles = getArticles().map((a) => ({ url: `${SITE.url}/wiki/${a.slug}`, lastModified: a.updated }));
  return [...pages, ...articles];
}
