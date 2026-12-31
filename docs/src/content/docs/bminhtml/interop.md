---
title: Use bminhtml in your application
description: Import bminhtml in JavaScript, Rust, or Java, or run the CLI from Go and Python.
---

Use the SDK when your application already has HTML in memory. The SDKs run the same Blood minifier as the CLI inside your application process. They accept strings or raw bytes up to 64 MiB. For a Blood project, see the [Blood library quickstart](/bminhtml/#use-the-blood-library).

## Build the SDKs

Build from the repository checkout with Blood 0.0.28, Python 3.9+, Clang with Wasm support, WASI SDK, Rust, and JDK 17+. Point `JAVA_HOME` to the JDK and run the build from the repository root.

```sh
python3 bindings/build.py --wasi-sdk /path/to/wasi-sdk --jdk "$JAVA_HOME"
```

This creates the SDK projects in `dist/sdk/`. Registry publication is pending. The native Rust and Java packages contain binaries for the build host. The packaged imports have been verified on Apple Silicon macOS.

## Node.js and TypeScript

Pack the staged npm project and install the tarball in your application.

```sh
npm pack --pack-destination dist/sdk ./dist/sdk/js
npm install /path/to/bminhtml/dist/sdk/bminhtml-0.1.0.tgz
```

```ts
import { minify, minifyBytes } from "bminhtml";

const html = minify("<p   class=note>Hello</p>");
const bytes = minifyBytes(new TextEncoder().encode(html));
```

## Deno

Import the staged ES module. Run this example from a source file in the bminhtml checkout root.

```ts
import { minify } from "./dist/sdk/js/index.js";

console.log(minify("<p   class=note>Hello</p>"));
```

## Browsers

Serve `index.js` and `wasm.js` from `dist/sdk/js/` alongside your page and load the module.

```html
<script type="module">
  import { minify } from "./index.js";

  console.log(minify("<p   class=note>Hello</p>"));
</script>
```

The Node.js, Deno, and browser modules initialize WebAssembly on the first call. You can call `init()` during startup to initialize it ahead of time.

## Rust

Add the staged crate to your application's `Cargo.toml`.

```toml
[dependencies]
bminhtml = { path = "/path/to/bminhtml/dist/sdk/rust" }
```

```rust
let html = bminhtml::minify("<p   class=note>Hello</p>")?;
```

## Java

Install the JAR into your local Maven repository.

```sh
mvn -f dist/sdk/java/pom.xml install
```

Add `io.github.dhairyamajmudar:bminhtml:0.1.0` as a Maven dependency.

```java
import io.github.dhairyamajmudar.bminhtml.Bminhtml;

// In your application
String html = Bminhtml.minify("<p   class=note>Hello</p>");
```

On JDKs that require native access flags, use `--enable-native-access=ALL-UNNAMED` when running on the classpath.

## Run the CLI from your application

Build the [CLI](/bminhtml/#install-the-cli) for your host OS and architecture. Pass HTML to stdin and read the result from stdout. Check the exit status before using the output. Each invocation starts a child process.

### Go

```go
import (
    "bytes"
    "os"
    "os/exec"
)

func run(input []byte) ([]byte, error) {
    cmd := exec.Command("./bminhtml")
    cmd.Stdin = bytes.NewReader(input)
    cmd.Stderr = os.Stderr
    return cmd.Output()
}
```

### TypeScript on Node.js

```ts
import { spawnSync } from "node:child_process";

function run(input: Uint8Array): Buffer {
  const result = spawnSync("./bminhtml", [], { input, maxBuffer: 64 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.toString());
  return result.stdout;
}
```

### Python

```python
from subprocess import run

def transform(data: bytes) -> bytes:
    return run(["./bminhtml"], input=data, capture_output=True, check=True).stdout
```
