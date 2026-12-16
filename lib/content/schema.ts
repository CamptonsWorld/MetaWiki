import { z } from 'zod';

export const ENTRY_TYPES = ['concept', 'tradition', 'science', 'person', 'text', 'practice', 'symbol'] as const;
export type EntryType = (typeof ENTRY_TYPES)[number];

export const ENTRY_TYPE_LABELS: Record<EntryType, { singular: string; plural: string; blurb: string }> = {
  concept: { singular: 'Concept', plural: 'Concepts', blurb: 'Core ideas such as non-duality, the Forms and the collective unconscious.' },
  tradition: { singular: 'Tradition', plural: 'Traditions & schools', blurb: 'Lineages and schools of thought, from Hermeticism to Advaita Vedanta.' },
  science: { singular: 'Science', plural: 'Consciousness science', blurb: 'What neuroscience, psychology and philosophy of mind say about consciousness.' },
  person: { singular: 'Person', plural: 'People', blurb: 'Philosophers, mystics and psychologists who shaped the field.' },
  text: { singular: 'Text', plural: 'Texts', blurb: 'Scriptures and classics, with context on how to read them.' },
  practice: { singular: 'Practice', plural: 'Practices', blurb: 'Contemplative methods, explained historically and step by step.' },
  symbol: { singular: 'Symbol', plural: 'Symbols & art', blurb: 'Images and diagrams that carry a tradition’s teaching.' },
};

export const CLAIM_TYPES = ['history', 'evidence', 'teaching', 'interpretation', 'speculative'] as const;
export type ClaimType = (typeof CLAIM_TYPES)[number];

export const CLAIM_LABELS: Record<ClaimType, { label: string; description: string }> = {
  history: {
    label: 'Historical record',
    description: 'Dates, people, texts and events that historians broadly agree on.',
  },
  evidence: {
    label: 'Research finding',
    description: 'What controlled studies or careful observation have found. The text says how strong the evidence is.',
  },
  teaching: {
    label: 'Teaching',
    description: 'What a tradition, teacher or school of thought holds to be true, reported without endorsing or dismissing it.',
  },
  interpretation: {
    label: 'Interpretation',
    description: 'How scholars or later thinkers have read the material. Reasonable people disagree.',
  },
  speculative: {
    label: 'Speculative',
    description: 'Contested, fringe or untestable claims, including modern syntheses. Read with care.',
  },
};

export const READING_LEVELS = [
  { id: 'intro', heading: 'Introduction', label: 'Introduction', blurb: 'The essentials in a few minutes' },
  { id: 'deeper', heading: 'Deeper', label: 'Deeper', blurb: 'Ideas, history and practice in more depth' },
  { id: 'scholarly', heading: 'Scholarly', label: 'Scholarly', blurb: 'Debates, sources and open questions' },
] as const;
export type ReadingLevelId = (typeof READING_LEVELS)[number]['id'];

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a YYYY-MM-DD date');

export const sourceSchema = z.object({
  author: z.string().optional(),
  title: z.string().min(1),
  publisher: z.string().optional(),
  year: z.union([z.number().int(), z.string()]).optional(),
  url: z.url().optional(),
  note: z.string().optional(),
});
export type Source = z.infer<typeof sourceSchema>;

export const articleFrontmatterSchema = z.object({
  title: z.string().min(1),
  type: z.enum(ENTRY_TYPES),
  summary: z.string().min(40).max(360),
  traditions: z.array(z.string()).default([]),
  era: z.string().optional(),
  aliases: z.array(z.string()).default([]),
  related: z.array(z.string()).default([]),
  facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  featured: z.boolean().default(false),
  /** Title of the matching English Wikipedia article. Its lead image becomes the thumbnail (see scripts/wikipedia-images.mjs). */
  wikipedia: z.string().min(1).optional(),
  /** Optional Wikimedia Commons file to use instead of Wikipedia's lead image, e.g. "File:Plotinos.jpg". */
  image: z.string().regex(/^File:.+/, 'Use a Commons file name such as "File:Plotinos.jpg"').optional(),
  /** Thematic placement on Hawkins' Map of Consciousness (20–1000). A design and teaching device, not a measurement. */
  spectrum: z.number().int().min(20).max(1000).optional(),
  spectrumNote: z.string().optional(),
  status: z.enum(['draft', 'reviewed']),
  reviewedBy: z.string().optional(),
  updated: isoDate,
  sources: z.array(sourceSchema).min(3, 'Every article needs at least three sources'),
});
export type ArticleFrontmatter = z.infer<typeof articleFrontmatterSchema>;

/** One entry of content/images.json, written by scripts/wikipedia-images.mjs. */
export const wikiImageSchema = z.object({
  v: z.number().int().optional(),
  src: z.string().regex(/^\/images\/wiki\/[a-z0-9-]+\.jpg$/),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string(),
  file: z.string(),
  fileUrl: z.url(),
  artist: z.string(),
  licence: z.string(),
  licenceUrl: z.url().nullable(),
  attributionRequired: z.boolean(),
  wikipedia: z.url().nullable(),
  /** editor: named in the article; lead image: Wikipedia's own preview image; page image: the first picture on the Wikipedia page. */
  chosen: z.enum(['editor', 'wikipedia-lead-image', 'wikipedia-page-image']),
});
export type WikiImage = z.infer<typeof wikiImageSchema>;
export const wikiImagesSchema = z.record(z.string(), wikiImageSchema);

export const pageFrontmatterSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  updated: isoDate,
  sources: z.array(sourceSchema).default([]),
});
export type PageFrontmatter = z.infer<typeof pageFrontmatterSchema>;

export const glossaryEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  term: z.string().min(1),
  definition: z.string().min(20),
  aliases: z.array(z.string()).default([]),
  tradition: z.string().optional(),
  see: z.string().optional(),
});
export type GlossaryEntry = z.infer<typeof glossaryEntrySchema>;
export const glossarySchema = z.array(glossaryEntrySchema);
