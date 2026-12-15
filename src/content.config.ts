import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    category: z.enum(['Desarrollo de juegos', 'IA', 'Apps móviles', 'Consolas', 'Homebrew de Sony']),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    cover: z.string().optional(),
    type: z.enum(['article', 'guide']).default('article'),
    series: z.string().optional(),
  }),
});

export const collections = { blog };
