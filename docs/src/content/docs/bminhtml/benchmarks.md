---
title: Benchmarks
description: Reproduce the bminhtml comparison with five upstream HTML minifiers.
---

We ran six HTML minifiers on two samples of generated HTML. Each sample repeats a section with extra spaces between attributes, some text, and a regular HTML comment. Every tool produced 1,740 bytes from the smaller sample of 2,200 bytes. Every tool also produced 3,737,780 bytes from the larger sample of 4,657,780 bytes.

## Tools we tested

| Tool | Version | How we ran it |
| --- | --- | --- |
| bminhtml | 0.1.0 | Blood CLI |
| [minify-html](https://github.com/wilsonzlin/minify-html) | 0.18.1 | Rust CLI |
| [tdewolff/minify](https://github.com/tdewolff/minify) | 2.25.1 | Go CLI in HTML mode |
| [html-minifier-terser](https://github.com/terser/html-minifier-terser) | 8.0.0 | Node.js API called by a small command that reads input and writes output |
| [@swc/html](https://github.com/swc-project/swc) | 1.16.32 | Rust HTML minifier called from Node.js |
| [htmlnano](https://github.com/maltsev/htmlnano) | 4.0.0 | PostHTML minifier called from Node.js |

## Run the same test

Download the [minify-html 0.18.1 release binary](https://github.com/wilsonzlin/minify-html/releases/tag/v0.18.1) for your machine. Put it on your PATH with the name `minhtml` so your shell can find it. Install [Blood 0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28), Python 3, Node.js 24, and Go. Run these commands from the top-level folder of the bminhtml repository.

```sh
go install github.com/tdewolff/minify/v2/cmd/minify@v2.25.1
export PATH="$(go env GOPATH)/bin:$PATH"
npm ci --prefix bench
blood build bminhtml_cli.main -o bminhtml
python3 bench/compare.py
```

The test script uses Python’s HTML parser to check that the output has the same tags, attributes, and text as the input. It then starts each tool as a new process for each run. There are six rounds, and the order of tools changes each round. The table shows the median and the range from the fastest run to the slowest. With six runs, the median is the average of the two middle times after sorting them. The timer includes starting the process, reading the input, and sending the output somewhere the system can discard it. The script creates the sample HTML and checks the output outside the timer.

We ask the upstream command-line tools to keep closing tags. We configure the Node.js tools to remove comments and make tags smaller. The samples have no CSS, JavaScript, or extra spaces in their text for the tools to remove. Read [the commands](https://github.com/DhairyaMajmudar/bminhtml/blob/main/bench/compare.py) and [the Node settings](https://github.com/DhairyaMajmudar/bminhtml/blob/main/bench/node-baseline.mjs) for the exact settings.

The Node.js packages are installed only to run this test. The test script creates the HTML it sends to every tool. That includes html-minifier-terser, which has published security advisories. [Advisory](https://github.com/advisories/GHSA-8hjf-fpv2-qp3w)

## Results

We ran the test on an Apple M5 using macOS 27.3.1, Blood 0.0.28, Go 1.27.4, Node.js 24.14.0, and Python 3.9.6. All times are in milliseconds.

| Tool | 2,200 bytes median | Range | 4,657,780 bytes median | Range |
| --- | ---: | ---: | ---: | ---: |
| bminhtml | 8.9 | 7.1–9.5 | 37.2 | 34.2–40.8 |
| minify-html | 10.6 | 9.5–12.1 | 86.8 | 83.3–104.3 |
| tdewolff/minify | 10.8 | 9.8–11.9 | 50.1 | 47.9–52.6 |
| html-minifier-terser | 60.9 | 59.0–64.6 | 265.7 | 263.2–275.6 |
| @swc/html | 33.6 | 32.2–34.7 | 5,124.6 | 5,080.9–5,229.9 |
| htmlnano | 42.1 | 41.7–45.4 | 202.1 | 189.4–219.0 |

The large sample has 40,000 sections at the same level, so it represents one specific kind of HTML. These numbers measure what happens when each tool starts fresh and minifies one sample. On a small sample, the time to start the tool can take up much of the total time. Use your own test if you need to measure repeated library calls inside a running app, real pages from your site, or other features like shrinking inline CSS and JavaScript.
