# Contributing to bminhtml

Install Blood 0.0.28. The library is in `src/`, behavior tests live alongside it in `*_tests.blood`, and the command-line wrapper is in `cli/`.

```sh
blood check
blood test
blood test --engine native
blood lint
blood build bminhtml_cli.main -o bminhtml
```

Keep input and output handling in the CLI so the library stays usable without host capabilities. Add a small test that demonstrates the behavior affected by your change. For performance work, include the fixture and upstream command, verify the output first, then report timings and output sizes. The [benchmark instructions](bench/README.md) show the current comparison.

## Documentation

Edit [docs/index.html](docs/index.html) and [docs/site.css](docs/site.css). Open `docs/index.html` in a browser to preview locally. GitHub Pages serves the `docs/` directory from `main` with no build step. If you update the benchmark table, record the full run in [bench/README.md](bench/README.md) and copy the medians to the documentation page.

## Release

The package version is in `package.blood` and the compiler version is in `workspace.blood`. Tag the release commit so consumers can pin it with `blood pkg add`.
