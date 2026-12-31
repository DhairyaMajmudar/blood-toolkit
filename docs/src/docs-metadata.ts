import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { docsHref, isMarkdownDoc } from './lib/doc-markdown';

export const onRequest = defineRouteMiddleware(({ locals }) => {
  const { entry, head } = locals.starlightRoute;
  head.push({
    tag: 'link',
    attrs: { rel: 'alternate', type: 'text/plain', href: docsHref('/llms.txt'), title: 'AI documentation index' },
  });
  if (isMarkdownDoc(entry)) {
    head.push({
      tag: 'link',
      attrs: { rel: 'alternate', type: 'text/markdown', href: docsHref(`/${entry.id}.md`), title: 'Markdown' },
    });
  }
});
