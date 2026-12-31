# bminhtml

[Documentation](docs/src/content/docs/bminhtml/index.md) · [MIT license](LICENSE)

Compact generated HTML by removing ordinary comments between tags and collapsing whitespace in tag markup. Text, quoted attributes, and inline code are preserved. Foreign markup and ambiguous raw-text constructs are passed through from the point they are encountered.

## Command line

Build with [Blood 0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28) from this directory. The CLI reads at most 64 MiB from stdin.

```sh
blood build bminhtml_cli.main -o bminhtml
./bminhtml < page.html > page.min.html
```

## Use in another Blood project

Add the package at a pinned version.

```sh
blood pkg add https://github.com/DhairyaMajmudar/bminhtml.git --tag v0.1.0
```

```blood
let compact = bminhtml.minify(b"<b   class=tag>Hi</b>")
assert compact.view_of().eq(b"<b class=tag>Hi</b>")
```

The library accepts a byte slice and returns `std.bytes.Bytes` with zero host capabilities.

## Project guides

- [Language integration examples](docs/src/content/docs/bminhtml/interop.md)
- [SDK build and packaging guide](bindings/README.md)
- [Benchmark methodology and results](docs/src/content/docs/bminhtml/benchmarks.md)
- [Contributing and checking changes](CONTRIBUTING.md)
