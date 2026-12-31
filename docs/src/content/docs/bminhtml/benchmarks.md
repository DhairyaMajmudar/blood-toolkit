---
title: Benchmarks
description: Reproduce the bminhtml comparison with five upstream HTML minifiers.
---

Six HTML minifiers compact two generated fragments. A section contains repeated whitespace between attributes, text, and an ordinary HTML comment. Every tool produced 1,740 bytes from the 2,200-byte fixture and 3,737,780 bytes from the 4,657,780-byte fixture.

## Comparators

| Tool | Version | Interface measured |
| --- | --- | --- |
| bminhtml | 0.1.0 | Blood CLI |
| [minify-html](https://github.com/wilsonzlin/minify-html) | 0.18.1 | Rust CLI |
| [tdewolff/minify](https://github.com/tdewolff/minify) | 2.25.1 | Go CLI in HTML mode |
| [html-minifier-terser](https://github.com/terser/html-minifier-terser) | 8.0.0 | Node.js API in a stdin/stdout wrapper |
| [@swc/html](https://github.com/swc-project/swc) | 1.16.32 | Native Rust fragment minifier via its Node.js API |
| [htmlnano](https://github.com/maltsev/htmlnano) | 4.0.0 | PostHTML minifier via its Node.js API |

## Reproduce

Put the [minify-html 0.18.1 release binary](https://github.com/wilsonzlin/minify-html/releases/tag/v0.18.1) on your PATH as `minhtml`. Install [Blood 0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28), Python 3, Node.js 24, and Go. Run from the repository root.

```sh
go install github.com/tdewolff/minify/v2/cmd/minify@v2.25.1
export PATH="$(go env GOPATH)/bin:$PATH"
npm ci --prefix bench
blood build bminhtml_cli.main -o bminhtml
python3 bench/compare.py
```

The harness checks parsed tags, attributes, and text against the input using Python’s HTML parser. Each tool gets its own process per run. The harness rotates tool order across six rounds and reports median wall time and observed range. Timings include startup, stdin, and writing stdout to the null device. Fixture generation and output checks run outside the timer.

The native upstream tools keep closing tags. The Node wrappers select comment removal and tag compaction. The fixtures contain no CSS, JavaScript, or text whitespace that calls for further minification. See [the commands](https://github.com/DhairyaMajmudar/bminhtml/blob/main/bench/compare.py) and [the Node settings](https://github.com/DhairyaMajmudar/bminhtml/blob/main/bench/node-baseline.mjs).

The Node packages are installed only for benchmarking. The harness supplies its own generated input, including to html-minifier-terser, which has published advisories. [Advisory](https://github.com/advisories/GHSA-8hjf-fpv2-qp3w)

## Results

Apple M5, macOS 27.3.1, Blood 0.0.28, Go 1.27.4, Node.js 24.14.0, Python 3.9.6. All times are in milliseconds.

| Tool | 2,200 bytes median | Range | 4,657,780 bytes median | Range |
| --- | ---: | ---: | ---: | ---: |
| bminhtml | 8.9 | 7.1–9.5 | 37.2 | 34.2–40.8 |
| minify-html | 10.6 | 9.5–12.1 | 86.8 | 83.3–104.3 |
| tdewolff/minify | 10.8 | 9.8–11.9 | 50.1 | 47.9–52.6 |
| html-minifier-terser | 60.9 | 59.0–64.6 | 265.7 | 263.2–275.6 |
| @swc/html | 33.6 | 32.2–34.7 | 5,124.6 | 5,080.9–5,229.9 |
| htmlnano | 42.1 | 41.7–45.4 | 202.1 | 189.4–219.0 |

The large fixture has 40,000 sibling sections, which is a narrow workload. Use these numbers for one-shot minification of these fixtures. Startup matters on the small fragment, and the table does not measure warm library calls, typical production pages, or the tools’ broader optimization features.
