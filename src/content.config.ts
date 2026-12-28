import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string().min(10).max(70),
    description: z.string().min(50).max(160),
    publishedDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.string().min(1),
    status: z.enum(['published', 'draft']),
    // Must be true before a piece can be published. Enforced again by scripts/prepublish-check.mjs.
    reviewed: z.boolean(),
    // Marks a sample piece so the site labels it as an example placeholder.
    example: z.boolean().optional().default(false),
    // Optional editorial cover art, a path under public/ (e.g. /images/writing/name.png).
    coverImage: z.string().startsWith('/').optional(),
    // Required whenever coverImage is set; checked by scripts/prepublish-check.mjs.
    coverAlt: z.string().optional(),
  }),
});

export const collections = { writing };
