import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const revisionLogSchema = z.object({
  version: z.string(),
  date: z.coerce.date(),
  changed: z.union([z.string(), z.array(z.string())]),
  reason: z.string(),
  previousArchive: z.string().optional(),
  previousVersion: z.string().optional(),
});

const schema = z.object({
  title: z.string(),
  route: z.string().regex(/^\/(?:[^/]+\/)+$/),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  version: z.string().default('v1'),
  revisions: z.array(revisionLogSchema).default([]),
  wordpressId: z.number().optional(),
  categories: z.array(z.number()).default([]),
  tags: z.array(z.number()).default([]),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  translation: z.enum(['original', 'auto', 'manual']).default('original'),
});

const revisionSnapshotSchema = z.object({
  title: z.string(),
  parentRoute: z.string().regex(/^\/(?:[^/]+\/)+$/),
  version: z.string(),
  date: z.coerce.date(),
  note: z.string().optional(),
});

export const collections = {
  posts: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/posts' }), schema }),
  postsEn: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/posts-en' }), schema }),
  postsJa: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/posts-ja' }), schema }),
  pages: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/pages' }), schema }),
  pagesEn: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/pages-en' }), schema }),
  pagesJa: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/pages-ja' }), schema }),
  revisions: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/revisions' }),
    schema: revisionSnapshotSchema,
  }),
};
