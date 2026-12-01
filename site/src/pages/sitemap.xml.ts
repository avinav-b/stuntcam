import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

// Every page of the site, for search engines (robots.txt points here).
export const GET: APIRoute = async ({ site }) => {
  const docs = await getCollection('docs');
  const paths = ['/', ...docs.map((d) => (d.id === 'index' ? '/docs/' : `/docs/${d.id}/`)), '/llms.txt'];
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
