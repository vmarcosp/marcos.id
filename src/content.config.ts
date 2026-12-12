import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'

const text = z.string().trim().min(1)
const date = z.union([z.string(), z.date().transform(value => value.toISOString().slice(0, 10))])
  .pipe(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'))

const writing = defineCollection({
  loader: glob({
    base: './articles',
    pattern: '[!_.]*.{md,mdx}',
    generateId: ({ entry }) => {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.mdx?$/.test(entry)) {
        throw new Error(`${entry}: use a lowercase slug, like my-note.md`)
      }
      return entry
    },
  }),
  schema: z.object({ title: text, description: text, date }),
})

const snippets = defineCollection({
  loader: glob({ base: './src/content/snippets', pattern: '*.{md,mdx}' }),
  schema: z.object({
    name: text,
    title: text,
    description: text,
    category: text,
    date,
    order: z.number(),
  }),
})

export const collections = { writing, snippets }
