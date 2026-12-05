import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    comments: z.boolean().default(true),
    tags: z.array(z.string()).default([]),
    link: z.url().optional(),
    takeaway: z.string().optional(),
    aiPolished: z.boolean().default(false),
    rawNote: z.string().optional(),
    relatedNotes: z.array(z.string()).default([]),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    comments: z.boolean().default(true),
    summary: z.string().optional(),
    tags: z.array(z.string()).default([]),
    relatedNotes: z.array(z.string()).default([]),
  }),
});

export const collections = { notes, blog };
