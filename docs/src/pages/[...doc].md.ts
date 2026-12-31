import type { APIRoute, InferGetStaticPropsType } from 'astro';
import { docMarkdown, markdownDocs } from '../lib/doc-markdown';

export async function getStaticPaths() {
  return (await markdownDocs()).map((doc) => ({ params: { doc: doc.id }, props: { doc } }));
}

export const GET: APIRoute<InferGetStaticPropsType<typeof getStaticPaths>> = ({ props, site }) =>
  new Response(docMarkdown(props.doc, site), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
