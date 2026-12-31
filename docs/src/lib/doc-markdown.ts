import { getCollection, type CollectionEntry } from 'astro:content';

type Doc = CollectionEntry<'docs'>;
type MarkdownDoc = Doc & { body: string };

export function isMarkdownDoc(doc: Doc): doc is MarkdownDoc {
  return !doc.data.draft && doc.data.template === 'doc'
    && doc.filePath?.endsWith('.md') === true && typeof doc.body === 'string';
}

export async function markdownDocs() {
  const docs = await getCollection('docs');
  return docs.filter(isMarkdownDoc).sort((left, right) => left.id.localeCompare(right.id));
}

export function docsHref(path: string, site?: URL) {
  const href = import.meta.env.BASE_URL.replace(/\/$/, '') + path;
  return site ? new URL(href, site).href : href;
}

export function docMarkdown(doc: MarkdownDoc, site?: URL) {
  const intro = doc.data.description ? `\n> ${doc.data.description}\n` : '';
  return `# ${doc.data.title}\n${intro}\nSource: ${docsHref(`/${doc.id}/`, site)}\n\n${doc.body.trim()}\n`;
}
