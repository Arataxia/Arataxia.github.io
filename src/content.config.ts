import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const schema = z.object({
  title: z.string(),
  route: z.string().regex(/^\/(?:[^/]+\/)+$/),
  date: z.coerce.date(),
  wordpressId: z.number().optional(),
  categories: z.array(z.number()).default([]),
  tags: z.array(z.number()).default([]),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  translation: z.enum(['original', 'auto', 'manual']).default('original'),
});

export const collections = {
  posts: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/posts' }), schema }),
  postsEn: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/posts-en' }), schema }),
  postsJa: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/posts-ja' }), schema }),
  pages: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/pages' }), schema }),
  pagesEn: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/pages-en' }), schema }),
  pagesJa: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/pages-ja' }), schema }),
};
