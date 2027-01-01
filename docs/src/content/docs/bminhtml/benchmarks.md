---
title: Benchmarks
description: Compare bminhtml with four other HTML minifiers.
---

## Results

Five HTML minifiers are shown for two samples of generated HTML. Each sample repeats an HTML section with extra spaces between attributes, some text, and a comment. The tools produced the same output size for each sample.

<details>
<summary>Exact times and run ranges</summary>

We ran the test on an Apple M5 using macOS 27.3.1, Blood 0.0.28, Go 1.27.4, Node.js 24.14.0, and Python 3.9.6. All times are in milliseconds.

| Tool | Small sample median | Range | Large sample median | Range |
| --- | ---: | ---: | ---: | ---: |
| bminhtml | 10.3 | 4.9–12.3 | 38.2 | 33.1–54.5 |
| minify-html | 11.1 | 7.6–12.3 | 85.1 | 82.3–101.7 |
| tdewolff/minify | 11.5 | 8.2–12.9 | 50.5 | 48.4–80.6 |
| html-minifier-terser | 59.6 | 56.9–60.6 | 268.3 | 259.3–300.4 |
| htmlnano | 41.9 | 40.1–45.7 | 207.0 | 204.7–240.7 |

The benchmark checked parsed tags, attributes, and text before timing. Each tool ran six times as a fresh process. Times include startup, reading stdin, and writing stdout. [Benchmark script and setup](https://github.com/DhairyaMajmudar/blood-toolkit/tree/main/bench#cli-benchmark)

</details>

The larger sample has 40,000 sections at the same level. The chart shows how long each tool took to start and minify that sample. Startup can account for much of the time on the smaller sample. Use your own test to measure repeated library calls, real pages, or features such as shrinking inline CSS and JavaScript.

## Tools we tested

| Tool | Version | How we ran it |
| --- | --- | --- |
| bminhtml | 0.2.0 | Native CLI built from the tagged Blood source |
| [minify-html](https://github.com/wilsonzlin/minify-html) | 0.18.1 | Rust CLI |
| [tdewolff/minify](https://github.com/tdewolff/minify) | 2.25.1 | Go CLI in HTML mode |
| [html-minifier-terser](https://github.com/terser/html-minifier-terser) | 8.0.0 | Node.js API called by a small command that reads input and writes output |
| [htmlnano](https://github.com/maltsev/htmlnano) | 4.0.0 | PostHTML minifier called from Node.js |
