# bminhtml benchmark

## CLI benchmark

The [benchmark guide](../docs/src/content/docs/bminhtml/benchmarks.md) contains the published results.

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

## Node.js bindings

These medians compare two bindings built from the same Blood minifier on an Apple M5 with macOS 27.3.1, Node.js 24.14.0, and Blood 0.0.28. The Wasm baseline uses the same input and output rules with the previous intermediate output buffer. The fixtures are 2,200 bytes and 4,657,780 bytes of generated HTML.

| Binding | Cold import and first call, 2.2 KB | Warm call, 2.2 KB | Warm call, 4.66 MB |
| --- | ---: | ---: | ---: |
| Native Node.js | 2.28 ms | 2.52 µs | 4.48 ms |
| Wasm | 4.39 ms | 3.21 µs | 6.18 ms |
| Wasm before copy removal | 4.50 ms | 3.64 µs | 6.99 ms |

Each cold run uses a fresh Node process. Timing starts immediately before the import, after Node starts and the fixture is read. Warm runs reuse the loaded engine and supplied byte buffer. The benchmark rotates binding order across nine rounds and checks for byte-identical output. These results cover this host and these inputs.

Build the Node.js add-on and Wasm package for the same host. Pass the include directory from your Node.js installation and a fresh output directory.

```sh
python3 bindings/build.py --js-only --wasi-sdk /path/to/wasi-sdk \
  --node-include /path/to/node/include/node --output-dir dist/sdk-native
node bench/bindings.mjs dist/sdk-native/js
```

To show a baseline row, pass an earlier Wasm SDK directory as the second argument.
