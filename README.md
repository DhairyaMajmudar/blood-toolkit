# bminhtml

[Documentation](docs/src/content/docs/bminhtml/index.md) · [MIT license](LICENSE)

Compact generated HTML by removing ordinary comments between tags and collapsing whitespace in tag markup. By default, bminhtml preserves text, quoted attributes, and inline code. Foreign markup and ambiguous raw-text constructs are passed through from the point they are encountered.

Use `--compact` in a CLI built from this checkout, or `{ compact: true }` with the matching JavaScript SDK, to collapse extra text whitespace, trim indentation after common block tags, and omit optional attribute quotes. Use this mode for generated HTML that uses normal whitespace collapsing and block layout. It keeps explicit closing tags and preserves content inside `<pre>` and `<textarea>`.

## Command line

Run [bminhtml from npm](https://www.npmjs.com/package/bminhtml) with Node.js 18 or later.

```sh
npx bminhtml < page.html > page.min.html
```

To use it in a build, add it to your project and run the installed command.

```sh
npm install --save-dev bminhtml
npm exec -- bminhtml --version
npm exec -- bminhtml < page.html > page.min.html
```

The CLI reads up to 64 MiB of HTML from stdin. See the [CLI reference](docs/src/content/docs/bminhtml/cli.md) for flags and exit codes, or the [contributor guide](CONTRIBUTING.md) to build from source.

## Use in another Blood project

Add the package at a pinned version.

```sh
blood pkg add https://github.com/DhairyaMajmudar/bminhtml.git --tag v0.1.1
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
