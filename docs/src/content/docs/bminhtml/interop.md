---
title: Use bminhtml in your application
description: Import bminhtml in JavaScript, Rust, or Java, or run the CLI from Go and Python.
---

An SDK is a package you can call from your own code. Use it if your program has the HTML as text or bytes. It runs the same Blood minifier as the command-line tool, directly inside your program. Each call can handle up to 64 MiB of HTML. If your project is written in Blood, follow the [Blood library quickstart](/bminhtml/#use-the-blood-library).

## Node.js and TypeScript

With Node.js 18 or later, install [bminhtml from npm](https://www.npmjs.com/package/bminhtml). Use `minify` for text or `minifyBytes` if your application works with bytes.

```sh
npm install bminhtml
```

```ts
import { minify, minifyBytes } from "bminhtml";

const html = minify("<p   class=note>Hello</p>");
const bytes = minifyBytes(new TextEncoder().encode(html));
```

The bminhtml 0.2.0 npm package includes a native add-on for ARM64 Node.js on macOS. Linux, Windows, Intel Macs, and Apple Silicon Macs running x64 Node.js under Rosetta use WebAssembly. ARM64 Node.js also falls back to WebAssembly if the add-on fails to load. Import from `bminhtml/wasm` to choose WebAssembly explicitly.

Pass `{ compact: true }` to enable extra shortening, including removing quotes around safe attribute values.

### Preserve HTML comments

Starting with the npm release 0.1.1, pass `{ keepComments: true }` to `minify` or `minifyBytes` to keep every HTML comment. bminhtml keeps WordPress block markers and Knockout bindings by default.

```ts
const html = minify("<p   class=note>Hello</p><!-- template marker -->", {
  keepComments: true,
});
```

## Astro and Vite

Versions after 0.2.0 include plugins for Astro and Vite. Install bminhtml as a development dependency and add the plugin for your tool. Both run only when you build for production.

```js
// astro.config.mjs
import { defineConfig } from "astro/config";
import bminhtml from "bminhtml/astro";

export default defineConfig({
  integrations: [bminhtml()],
});
```

Put it last in `integrations` so that it runs after the others. It minifies the HTML files Astro writes and does not change pages rendered on request.

```js
// vite.config.js
import { defineConfig } from "vite";
import bminhtml from "bminhtml/vite";

export default defineConfig({
  plugins: [bminhtml()],
});
```

The Vite plugin handles the HTML entry pages of your build. Frameworks that render their own pages through Vite may not use them. If yours does not, run [the CLI on the output folder](/bminhtml/cli/#minify-a-folder) instead.

Pass `{ compact: true }` or `{ keepComments: true }` to either plugin. Compact mode changes whitespace in text, so test it first on pages where React, Vue, or a similar framework hydrates HTML from the server.

## Build the SDKs

Build the SDKs locally for Deno, browsers, Rust, and Java. Install Blood 0.0.28, Python 3.9 or later, Clang with WebAssembly support, the WASI SDK, Rust, and JDK 17 or later. Set `JAVA_HOME` to your JDK folder and run this command from the repository root.

```sh
python3 bindings/build.py --wasi-sdk /path/to/wasi-sdk --jdk "$JAVA_HOME"
```

The command puts the SDK projects in `dist/sdk/`. The Rust and Java packages contain code built for the operating system and CPU of the machine that ran the build. We tested importing the packaged SDKs on a Mac with Apple Silicon.

## Deno

Import the JavaScript module from `dist/sdk/js/`. Put the example below in a file at the top level of your local bminhtml repository so the import points to the right place.

```ts
import { minify } from "./dist/sdk/js/index.js";

console.log(minify("<p   class=note>Hello</p>"));
```

## Browsers

In a bundled browser app, install bminhtml from npm and import its WebAssembly entry point. For a plain HTML page without a bundler, serve `index.js`, `api.js`, and `wasm.js` from `dist/sdk/js/` together and import from the relative `index.js` path.

```js
import { minify } from "bminhtml/wasm";

console.log(minify("<p   class=note>Hello</p>"));
```

When using WebAssembly, the first call sets up the engine. Call `init()` during startup if you want to initialize it earlier.

The JavaScript comment option works with the current build in Deno and browsers as well.

## Rust

Add the Rust package from your build to your application's `Cargo.toml`. Set the path to the `dist/sdk/rust/` folder on your machine.

```toml
[dependencies]
bminhtml = { path = "/path/to/bminhtml/dist/sdk/rust" }
```

```rust
let html = bminhtml::minify("<p   class=note>Hello</p>")?;
```

To keep all comments in a current source build, call `minify_with_options(html, true)` for text or `minify_bytes_with_options(bytes, true)` for bytes.

## Java

Run this command to install the JAR file from your build. Maven will then be able to find it on your machine.

```sh
mvn -f dist/sdk/java/pom.xml install
```

Add `io.github.dhairyamajmudar:bminhtml:0.2.0` as a Maven dependency.

```java
import io.github.dhairyamajmudar.bminhtml.Bminhtml;

// In your application
String html = Bminhtml.minify("<p   class=note>Hello</p>");
```

To keep all comments in a current source build, call `Bminhtml.minify(input, true)` with a string or byte array.

Some JDK versions require permission to run the native part of the Java package. If yours does and you run the program on the classpath, add `--enable-native-access=ALL-UNNAMED` to the command that starts Java.

## Run the CLI from your application

Install `bminhtml` on your PATH using the [CLI reference](/bminhtml/cli/#from-any-directory). In these macOS and Linux examples, your program starts the command, sends the HTML through stdin, and reads the result from stdout. Check that the command succeeded before using any output.

### Go

```go
import (
    "bytes"
    "os"
    "os/exec"
)

func run(input []byte) ([]byte, error) {
    cmd := exec.Command("bminhtml")
    cmd.Stdin = bytes.NewReader(input)
    cmd.Stderr = os.Stderr
    return cmd.Output()
}
```

### TypeScript on Node.js

```ts
import { spawnSync } from "node:child_process";

function run(input: Uint8Array): Buffer {
  const result = spawnSync("bminhtml", [], { input, maxBuffer: 64 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.toString());
  return result.stdout;
}
```

### Python

```python
from subprocess import run

def transform(data: bytes) -> bytes:
    return run(["bminhtml"], input=data, capture_output=True, check=True).stdout
```
