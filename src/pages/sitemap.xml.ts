import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'
import { skills } from '../lib/skills'

export const GET: APIRoute = async ({ site }) => {
  const snippets = await getCollection('snippets')
  const paths = [
    '/', '/projects/', '/featured/', '/books/', '/studio/goodies/',
    ...skills.map(({ slug }) => `/studio/goodies/skills/${slug}/`),
    ...snippets.map(({ id }) => `/studio/snippets/${id}/`),
  ]
  const urls = paths.map(path => `<url><loc>${new URL(path, site).href}</loc></url>`)
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`, {
    headers: { 'Content-Type': 'application/xml' },
  })
}
