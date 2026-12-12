import { getCollection } from 'astro:content'

const formatter = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
})

export const formatDate = (date: string) => formatter.format(new Date(date + 'T00:00:00Z'))

export function readingTime(body = '') {
  const words = body.replace(/```[\s\S]*?```/g, ' ').trim().split(/\s+/).filter(Boolean)
  return `${Math.max(1, Math.round(words.length / 200))} min`
}

export async function getWriting() {
  const entries = await getCollection('writing')
  const sourceIds = new Set(entries.map(entry => entry.id))
  return entries
    .filter(entry => !sourceIds.has(entry.id + 'x'))
    .map(entry => ({ ...entry, source: entry, id: entry.id.replace(/\.mdx?$/, '') }))
    .sort((a, b) => b.data.date.localeCompare(a.data.date) || a.data.title.localeCompare(b.data.title))
}
