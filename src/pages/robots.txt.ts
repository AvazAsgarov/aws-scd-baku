import { EVENT } from '@/data/event';

export const GET = () => new Response(`User-Agent: *\nAllow: /\n\nSitemap: ${EVENT.url}/sitemap.xml\n`);
