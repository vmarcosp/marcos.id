import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'
import { getWriting } from '../lib/writing'

export const GET: APIRoute = async ({ site }) => {
  const snippets = await getCollection('snippets')
  const articles = await getWriting()
  const routes = [
    { path: '/', frequency: 'yearly', priority: 1 },
    { path: '/projects', frequency: 'monthly', priority: 0.6 },
    { path: '/featured', frequency: 'monthly', priority: 0.5 },
    { path: '/studio/snippets', frequency: 'monthly', priority: 0.6 },
    { path: '/writing', frequency: 'weekly', priority: 0.8 },
    ...snippets.map(({ id }) => ({ path: '/studio/snippets/' + id, frequency: 'yearly', priority: 0.4 })),
    ...articles.map(({ id, data }) => ({ path: '/writing/' + id, date: data.date, frequency: 'yearly', priority: 0.7 })),
  ]
  const urls = routes.map(route => {
    const modified = 'date' in route ? `<lastmod>${route.date}</lastmod>` : ''
    return `<url><loc>${new URL(route.path, site).href}</loc>${modified}<changefreq>${route.frequency}</changefreq><priority>${route.priority}</priority></url>`
  })
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`, {
    headers: { 'Content-Type': 'application/xml' },
  })
}
