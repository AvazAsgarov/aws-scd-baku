import { EVENT } from '@/data/event';

// The pages change only when the site is built again
const today = new Date().toISOString().slice(0, 10);
const urls = ['', '/rules'].map((path) => `<url><loc>${EVENT.url}${path}</loc><lastmod>${today}</lastmod></url>`).join('');

export const GET = () =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`);
