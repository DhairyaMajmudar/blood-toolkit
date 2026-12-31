import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const repository = 'https://github.com/DhairyaMajmudar/bminhtml';

export default defineConfig({
  output: 'static',
  site: productionDomain ? `https://${productionDomain}` : undefined,
  redirects: {
    '/': '/bminhtml/',
    '/benchmarks': '/bminhtml/benchmarks/',
    '/interop': '/bminhtml/interop/',
  },
  integrations: [
    starlight({
      title: 'bminhtml',
      favicon: '/favicon-core-spark.png',
      social: [{ icon: 'github', label: 'GitHub', href: repository }],
      editLink: { baseUrl: `${repository}/edit/main/docs/` },
      sidebar: [
        {
          label: 'bminhtml',
          items: [
            { label: 'Quickstart', slug: 'bminhtml' },
            { label: 'Language integration', slug: 'bminhtml/interop' },
            { label: 'Benchmarks', slug: 'bminhtml/benchmarks' },
          ],
        },
      ],
    }),
  ],
});
