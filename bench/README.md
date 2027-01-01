# bminhtml benchmark

The [CLI benchmark guide](../docs/src/content/docs/bminhtml/benchmarks.md) contains the tool versions, reproduction commands, methodology, and results for the comparison with five other minifiers.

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
