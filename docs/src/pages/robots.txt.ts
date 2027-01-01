import type { APIRoute } from 'astro';
import { docsHref } from '../lib/doc-markdown';

export const GET: APIRoute = ({ site }) => {
  const sitemap = site ? `\nSitemap: ${docsHref('/sitemap-index.xml', site)}\n` : '';
  return new Response(`User-agent: *\nAllow: /\n${sitemap}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
