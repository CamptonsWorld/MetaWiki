import MiniSearch from 'minisearch';
import type { IndexDoc } from './content';

export type { IndexDoc };

export function createSearch(docs: IndexDoc[]) {
  const search = new MiniSearch<IndexDoc>({
    idField: 'key',
    fields: ['title', 'aliasText', 'summary', 'traditionText', 'text'],
    storeFields: ['key', 'kind', 'title', 'href', 'summary', 'type'],
    extractField: (doc, field) => {
      if (field === 'aliasText') return (doc.aliases ?? []).join(' ');
      if (field === 'traditionText') return (doc.traditions ?? []).join(' ');
      return (doc as Record<string, unknown>)[field] as string;
    },
    processTerm: (term) =>
      term
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase(),
    searchOptions: {
      boost: { title: 5, aliasText: 4, summary: 2, traditionText: 1.5, text: 1 },
      prefix: true,
      fuzzy: 0.2,
      combineWith: 'AND',
    },
  });
  search.addAll(docs);
  return search;
}

let indexPromise: Promise<IndexDoc[]> | null = null;

/** Loads the static search index once per page view. */
export function loadIndex(): Promise<IndexDoc[]> {
  indexPromise ??= fetch('/search-index.json')
    .then((r) => (r.ok ? (r.json() as Promise<{ docs: IndexDoc[] }>) : { docs: [] }))
    .then((d) => d.docs)
    .catch(() => {
      indexPromise = null;
      return [];
    });
  return indexPromise;
}

export const KIND_LABEL: Record<IndexDoc['kind'], string> = {
  article: 'Article',
  glossary: 'Glossary',
  page: 'Guide',
};
