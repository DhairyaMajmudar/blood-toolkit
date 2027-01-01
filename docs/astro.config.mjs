import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const repository = 'https://github.com/DhairyaMajmudar/bminhtml';

export default defineConfig({
  output: 'static',
  vite: { worker: { format: 'es' } },
  site: productionDomain ? `https://${productionDomain}` : undefined,
  redirects: {
    '/benchmarks': '/bminhtml/benchmarks/',
    '/interop': '/bminhtml/interop/',
  },
  integrations: [
    starlight({
      title: 'Blood Packages',
      favicon: '/favicon-core-spark.png',
      logo: { src: './src/assets/core-spark.png' },
      social: [{ icon: 'github', label: 'GitHub', href: repository }],
      editLink: { baseUrl: `${repository}/edit/main/docs/` },
      customCss: ['./src/styles/theme.css'],
      expressiveCode: { defaultProps: { wrap: true } },
      components: {
        Hero: './src/components/HomeHero.astro',
        Header: './src/components/PackageHeader.astro',
        PageTitle: './src/components/DocPageTitle.astro',
        ...(process.env.VERCEL_ENV === 'production' && {
          Footer: './src/components/AnalyticsFooter.astro',
        }),
      },
      routeMiddleware: './src/docs-metadata.ts',
      sidebar: [
        {
          label: 'bminhtml',
          items: [
            { label: 'Quickstart', slug: 'bminhtml' },
            { label: 'CLI reference', slug: 'bminhtml/cli' },
            { label: 'Use from code', slug: 'bminhtml/interop' },
          ],
        },
        {
          label: 'Evaluate',
          items: [
            { label: 'Compare minifiers', slug: 'bminhtml/compare' },
            { label: 'Migration guide', slug: 'bminhtml/migrate' },
            { label: 'Benchmarks', slug: 'bminhtml/benchmarks' },
          ],
        },
        {
          label: 'Community',
          items: [
            { label: 'Contribute', link: `${repository}/blob/main/CONTRIBUTING.md` },
            { label: 'Report an issue', link: `${repository}/issues` },
          ],
        },
      ],
    }),
  ],
});
