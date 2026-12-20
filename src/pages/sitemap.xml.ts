import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'
import { skills } from '../lib/skills'

export const GET: APIRoute = async ({ site }) => {
  const snippets = await getCollection('snippets')
  const routes = [
    { path: '/', frequency: 'yearly', priority: 1 },
    { path: '/projects', frequency: 'monthly', priority: 0.6 },
    { path: '/featured', frequency: 'monthly', priority: 0.5 },
    { path: '/studio/goodies', frequency: 'monthly', priority: 0.6 },
    ...skills.map(({ slug }) => ({ path: '/studio/goodies/skills/' + slug, frequency: 'monthly', priority: 0.4 })),
    ...snippets.map(({ id }) => ({ path: '/studio/snippets/' + id, frequency: 'yearly', priority: 0.4 })),
  ]
  const urls = routes.map(route => {
    return `<url><loc>${new URL(route.path, site).href}</loc><changefreq>${route.frequency}</changefreq><priority>${route.priority}</priority></url>`
  })
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`, {
    headers: { 'Content-Type': 'application/xml' },
  })
}
