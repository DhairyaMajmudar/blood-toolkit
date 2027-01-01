---
title: Benchmarks
description: Reproduce the bminhtml comparison with five upstream HTML minifiers.
---

## Results

We ran six HTML minifiers on two samples of generated HTML. Each sample repeats a section with extra spaces between attributes, some text, and an HTML comment. All six tools produced the same output size for each sample.

<details>
<summary>Exact times and run ranges</summary>

We ran the test on an Apple M5 using macOS 27.3.1, Blood 0.0.28, Go 1.27.4, Node.js 24.14.0, and Python 3.9.6. All times are in milliseconds.

| Tool | Small sample median | Range | Large sample median | Range |
| --- | ---: | ---: | ---: | ---: |
| bminhtml | 10.3 | 4.9–12.3 | 38.2 | 33.1–54.5 |
| minify-html | 11.1 | 7.6–12.3 | 85.1 | 82.3–101.7 |
| tdewolff/minify | 11.5 | 8.2–12.9 | 50.5 | 48.4–80.6 |
| html-minifier-terser | 59.6 | 56.9–60.6 | 268.3 | 259.3–300.4 |
| @swc/html | 32.5 | 29.2–34.8 | 5,094.3 | 5,066.9–5,193.0 |
| htmlnano | 41.9 | 40.1–45.7 | 207.0 | 204.7–240.7 |

</details>

The larger sample has 40,000 sections at the same level. The chart shows how long each tool took to start and minify that sample. Startup can account for much of the time on the smaller sample. Use your own test to measure repeated library calls, real pages, or features such as shrinking inline CSS and JavaScript.

## Tools we tested

| Tool | Version | How we ran it |
| --- | --- | --- |
| bminhtml | 0.2.0 | Native CLI built from the tagged Blood source |
| [minify-html](https://github.com/wilsonzlin/minify-html) | 0.18.1 | Rust CLI |
| [tdewolff/minify](https://github.com/tdewolff/minify) | 2.25.1 | Go CLI in HTML mode |
| [html-minifier-terser](https://github.com/terser/html-minifier-terser) | 8.0.0 | Node.js API called by a small command that reads input and writes output |
| [@swc/html](https://github.com/swc-project/swc) | 1.16.32 | Rust HTML minifier called from Node.js |
| [htmlnano](https://github.com/maltsev/htmlnano) | 4.0.0 | PostHTML minifier called from Node.js |

## Run the same test

Download the [minify-html 0.18.1 release binary](https://github.com/wilsonzlin/minify-html/releases/tag/v0.18.1) for your machine. Put it on your PATH with the name `minhtml` so your shell can find it. Install [Blood 0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28), Python 3, Node.js 24, and Go. Run these commands from the top-level folder of the bminhtml repository.

The measured Blood CLI was built from [tag `v0.2.0`](https://github.com/DhairyaMajmudar/blood-toolkit/tree/v0.2.0). Check out that tag to reproduce the compiler input.

```sh
go install github.com/tdewolff/minify/v2/cmd/minify@v2.25.1
export PATH="$(go env GOPATH)/bin:$PATH"
npm ci --prefix bench
blood build bminhtml_cli.main -o bminhtml
python3 bench/compare.py
```

The test script uses Python’s HTML parser to check that the output has the same tags, attributes, and text as the input. It then starts each tool as a new process for each run. There are six rounds, and the order of tools changes each round. The table shows the median and the range from the fastest run to the slowest. With six runs, the median is the average of the two middle times after sorting them. The timer includes starting the process, reading the input, and sending the output somewhere the system can discard it. The script creates the sample HTML and checks the output outside the timer.

We ask the upstream command-line tools to keep closing tags. We configure the Node.js tools to remove comments and make tags smaller. The samples have no CSS, JavaScript, or extra spaces in their text for the tools to remove. Read [the commands](https://github.com/DhairyaMajmudar/blood-toolkit/blob/main/bench/compare.py) and [the Node settings](https://github.com/DhairyaMajmudar/blood-toolkit/blob/main/bench/node-baseline.mjs) for the exact settings.

The Node.js packages are installed only to run this test. The test script creates the HTML it sends to every tool. That includes html-minifier-terser, which has published security advisories. [Advisory](https://github.com/advisories/GHSA-8hjf-fpv2-qp3w)
