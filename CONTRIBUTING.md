# Contributing to bminhtml

Install Blood 0.0.28. The library is in `packages/bminhtml/src/`, behavior tests live alongside it in `*_tests.blood`, and the command-line wrapper is in `cli/`.

```sh
blood check
blood test
blood test --engine native
blood lint
blood build bminhtml_cli.main -o bminhtml
```

Keep input and output handling in the CLI so the library stays usable without host capabilities. Add a small test that demonstrates the behavior affected by your change. For performance work, include the fixture and upstream command, verify the output first, then report timings and output sizes. The [benchmark guide](docs/src/content/docs/bminhtml/benchmarks.md) show the current comparison.

## Report a bug

[Open a GitHub issue](https://github.com/DhairyaMajmudar/blood-toolkit/issues/new) with your bminhtml version, the CLI command or SDK call, and a small HTML sample with the expected and actual output.

## Documentation

The docs use Astro Starlight. Edit the Markdown pages in [docs/src/content/docs](docs/src/content/docs). Each package has its own folder. When adding a package, update the [homepage catalog](docs/src/components/PackageCatalog.astro) and the [sidebar](docs/astro.config.mjs). Keep the homepage benchmark summary in sync with the full benchmark guide.

Use Node.js 24 to run the docs locally.

```sh
cd docs
npm ci
npm run dev
```

Run `npm run build` from `docs/` to check the production build. Vercel builds the static pages into `dist/`.

The build generates `/llms.txt`, `/llms-full.txt`, and a `.md` URL for each published Markdown guide. Edit the guide itself to update both versions.

The playground and comparison import `bminhtml/wasm` from the npm dependency pinned in `docs/package.json`. After publishing a new SDK, update that pin and commit the npm lockfile with the docs changes.

### Vercel setup

Import the GitHub repository in Vercel and set the **Root Directory** to `docs`. Use the **Astro** framework preset and Node.js **24.x**. Keep the preset build and output settings. See [Astro on Vercel](https://docs.astro.build/en/guides/deploy/vercel/).

Enable **Analytics** in the Vercel project dashboard, then deploy to production. Keep Vercel's system environment variables enabled. The analytics component is included in Vercel production builds. The dashboard shows visitors, page views, referrers, and countries. See [Vercel Web Analytics setup](https://vercel.com/docs/analytics/quickstart).

## Release

The minifier version is in `packages/bminhtml/package.blood`. The compiler version is in `workspace.blood`. Tag Blood library releases as `bminhtml-v<version>`. The install command pins that tag and selects `packages/bminhtml`, so releases for future tools can use their own paths and tags.
