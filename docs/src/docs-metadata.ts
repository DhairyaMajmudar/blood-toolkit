import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { docsHref, isMarkdownDoc } from './lib/doc-markdown';

export const onRequest = defineRouteMiddleware(({ locals, site }) => {
  const { entry, head } = locals.starlightRoute;
  if (site) {
    const image = docsHref('/share.jpg', site);
    const alt = 'Blood Packages, open-source developer tools built in Blood';
    head.push(
      { tag: 'meta', attrs: { property: 'og:image', content: image } },
      { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
      { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
      { tag: 'meta', attrs: { property: 'og:image:alt', content: alt } },
      { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
      { tag: 'meta', attrs: { name: 'twitter:image:alt', content: alt } },
    );
  }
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
