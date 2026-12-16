import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { z } from 'zod';
import { HAWKINS_LEVELS } from '@/lib/hawkins';

// Paths are written out in full so the bundler only traces the content folder.
const COLLECTIONS_FILE = path.join(process.cwd(), 'content', 'collections.yaml');
const TEACHINGS_FILE = path.join(process.cwd(), 'content', 'teachings.yaml');
const PRACTICES_FILE = path.join(process.cwd(), 'content', 'practices.yaml');
const PATHS_FILE = path.join(process.cwd(), 'content', 'paths.yaml');
const FORUM_FILE = path.join(process.cwd(), 'content', 'forum.yaml');

const slug = z.string().regex(/^[a-z0-9-]+$/);
const levelName = z.enum(HAWKINS_LEVELS.map((l) => l.name) as [string, ...string[]]);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const collectionsSchema = z.object({ leading: z.array(slug).min(3), picks: z.array(slug).min(3) });

export const teachingsSchema = z.array(
  z.object({ text: z.string().min(5), author: z.string(), source: z.string(), article: slug.optional() }),
);

export const EVIDENCE_LABELS = {
  studied: { label: 'Studied', blurb: 'Tested in controlled research.' },
  emerging: { label: 'Emerging', blurb: 'Some early research.' },
  traditional: { label: 'Traditional', blurb: 'Taught by a tradition; little research so far.' },
} as const;

export const practicesSchema = z.array(
  z.object({
    id: slug,
    title: z.string(),
    minutes: z.number().int().min(1).max(60),
    origin: z.string(),
    from: levelName.optional(),
    toward: levelName,
    evidence: z.enum(['studied', 'emerging', 'traditional']),
    summary: z.string(),
    steps: z.array(z.string()).min(2),
    article: slug.optional(),
  }),
);

export const pathsSchema = z.array(
  z.object({
    id: slug,
    title: z.string(),
    blurb: z.string(),
    level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
    steps: z.array(z.object({ slug, note: z.string() })).min(3),
    quiz: z
      .array(
        z
          .object({ q: z.string(), options: z.array(z.string()).min(2).max(5), answer: z.number().int().min(0), explain: z.string() })
          .refine((x) => x.answer < x.options.length, 'answer is out of range'),
      )
      .min(1),
  }),
);

const post = z.object({ author: z.string(), date: isoDate, body: z.string().min(1) });
export const forumSchema = z.object({
  categories: z.array(z.object({ id: slug, name: z.string(), blurb: z.string(), color: z.string() })).min(1),
  threads: z.array(
    post.extend({ id: slug, category: slug, title: z.string(), pinned: z.boolean().default(false), replies: z.array(post).default([]) }),
  ),
});

export type Teaching = z.infer<typeof teachingsSchema>[number];
export type Practice = z.infer<typeof practicesSchema>[number];
export type LearningPath = z.infer<typeof pathsSchema>[number];
export type ForumSeed = z.infer<typeof forumSchema>;

const read = (file: string) => YAML.parse(fs.readFileSync(file, 'utf8'));

export function getCollections() {
  return collectionsSchema.parse(read(COLLECTIONS_FILE));
}
export function getTeachings(): Teaching[] {
  return teachingsSchema.parse(read(TEACHINGS_FILE));
}
export function getPractices(): Practice[] {
  return practicesSchema.parse(read(PRACTICES_FILE));
}
export function getPaths(): LearningPath[] {
  return pathsSchema.parse(read(PATHS_FILE));
}
export function getForumSeed(): ForumSeed {
  return forumSchema.parse(read(FORUM_FILE));
}
