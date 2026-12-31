import type { APIRoute } from 'astro';
import { docsHref, markdownDocs } from '../lib/doc-markdown';

export const GET: APIRoute = async ({ site }) => {
  const index = [
    '# Blood Packages',
    '',
    '> Documentation for open-source tools written in Blood, starting with the bminhtml HTML minifier.',
    '',
    '## Documentation',
    '',
    ...(await markdownDocs()).map(({ id, data }) =>
      `- [${data.title}](${docsHref(`/${id}.md`, site)})${data.description ? `: ${data.description}` : ''}`
    ),
    '',
    '## Optional',
    '',
    `- [Full documentation](${docsHref('/llms-full.txt', site)}): All guides in a single Markdown file.`,
    '',
  ];
  return new Response(index.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
