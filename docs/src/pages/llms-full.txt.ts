import type { APIRoute } from 'astro';
import { docMarkdown, markdownDocs } from '../lib/doc-markdown';

export const GET: APIRoute = async ({ site }) => {
  const guides = (await markdownDocs()).map((doc) => docMarkdown(doc, site));
  return new Response(`# Blood Packages documentation\n\n${guides.join('\n---\n\n')}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
