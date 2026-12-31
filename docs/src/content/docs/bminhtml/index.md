---
title: bminhtml quickstart
description: Build and use bminhtml, an HTML minifier written in Blood.
---

bminhtml is an HTML minifier for generated pages, written in Blood. It compacts tag markup and removes ordinary comments between tags while preserving text, quoted attributes, and inline code. When it encounters foreign or ambiguous markup, it preserves the rest of the input.

## Install the CLI

Install [Blood 0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28), then build from source.

```sh
git clone https://github.com/DhairyaMajmudar/bminhtml.git
cd bminhtml
blood build bminhtml_cli.main -o bminhtml
```

The CLI reads up to 64 MiB of HTML from stdin and writes the result to stdout.

```sh
./bminhtml < page.html > page.min.html
```

## Use the Blood library

```sh
blood pkg add https://github.com/DhairyaMajmudar/bminhtml.git --tag v0.1.0
```

```text
let compact = bminhtml.minify(b"<b   class=tag>Hi</b>")
assert compact.view_of().eq(b"<b class=tag>Hi</b>")
```

The library accepts a byte slice and returns `std.bytes.Bytes` with zero host capabilities.

## Use an SDK or call the CLI from another language

Import bminhtml into Node.js, TypeScript, Deno, a browser, Rust, or Java. Go and Python applications can call the CLI. The [language integration guide](/bminhtml/interop/) shows how to build the SDKs and use each interface.

## Contribute

Read the [contributor guide](https://github.com/DhairyaMajmudar/bminhtml/blob/main/CONTRIBUTING.md) or open a [GitHub issue](https://github.com/DhairyaMajmudar/bminhtml/issues) with a small HTML example. bminhtml is available under the [MIT license](https://github.com/DhairyaMajmudar/bminhtml/blob/main/LICENSE).
