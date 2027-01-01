# bminhtml SDKs

The HTML minifier is written in Blood. Deno and browsers use WebAssembly. Node.js uses a matching native add-on when one is packaged for its operating system and CPU, and falls back to WebAssembly when it cannot load that add-on. The Rust crate and Java JNI library link the Blood static library. Calls run inside the application process.

All SDKs provide a string API and a byte API for inputs up to 64 MiB. They use the same minification behavior as the CLI.

## Install from npm

With Node.js 18 or later, run the CLI directly or install the package to import it into your project.

```sh
npx bminhtml < page.html > page.min.html
npm install bminhtml
```

```js
import { minify } from "bminhtml";

const html = minify("<p   class=note>Hello</p>");
```

To minify a build folder in place, pass it as an argument. Folders are searched for `.html` and `.htm` files. This needs a version after 0.2.0.

```sh
npx bminhtml --compact dist/
```

## Preserving comments

bminhtml keeps WordPress block markers and Knockout bindings by default. Use the comment-preservation option when your app depends on other HTML comments.

```sh
npx bminhtml --keep-comments < page.html > page.min.html
```

In JavaScript and TypeScript, pass `{ keepComments: true }` as the second argument to `minify` or `minifyBytes`. In Rust, call `minify_with_options(html, true)` or `minify_bytes_with_options(bytes, true)`. Java exposes `Bminhtml.minify(html, true)` for both strings and byte arrays. In Blood, call `bminhtml.minify_with_options(bytes, true)`.

## Build from source

Use Python 3.9+, Blood 0.0.28, host Clang 16+ with Wasm support, a WASI SDK with `bin/wasm-ld`, Rust and Cargo, Node.js 18+ with npm, Deno, JDK 17+ and Maven. The native archives are built for the current host. Assemble on each supported host before shipping a portable native distribution.

```sh
python3 bindings/build.py --blood blood --wasi-sdk /path/to/wasi-sdk --jdk "$JAVA_HOME"
npm pack --pack-destination dist/sdk ./dist/sdk/js
(cd dist/sdk/js && deno publish --dry-run --allow-dirty)
(cd dist/sdk/rust && cargo package --allow-dirty)
mvn -f dist/sdk/java/pom.xml package
```

To build and test fresh packages in an isolated directory, run `python3 bindings/tests/smoke.py --wasi-sdk /path/to/wasi-sdk --jdk "$JAVA_HOME"`.

### Node.js and TypeScript

To package only the npm CLI and SDK, build the WebAssembly module and pack the staged npm package from the repository root.

```sh
python3 bindings/build.py --js-only --wasi-sdk /path/to/wasi-sdk
npm pack --pack-destination dist/sdk ./dist/sdk/js
```

To include the native Node.js add-on for the current macOS or Linux build host, pass the directory containing `node_api.h`. Stage it in a fresh output directory to keep the native and Wasm-only packages separate.

```sh
python3 bindings/build.py --js-only --wasi-sdk /path/to/wasi-sdk \
  --node-include /path/to/node/include/node --output-dir dist/sdk-native
npm pack --pack-destination dist/sdk-native ./dist/sdk-native/js
```

The npm CLI and programmatic import automatically select the packaged add-on. Use `bminhtml/wasm` to select WebAssembly explicitly. See the [binding benchmark](../bench/README.md) for the timings and reproduction commands.

Install the local tarball with `npm install /path/to/bminhtml-0.2.0.tgz`.

The tarball also includes the CLI. Run `npm exec --yes --package=/path/to/bminhtml-0.2.0.tgz -- bminhtml < page.html > page.min.html` to try it without a global install.

```js
import { minify, minifyBytes } from "bminhtml";

console.log(minify("<b   class=tag>Hi</b>"));
console.log(minifyBytes(Buffer.from("<b   class=tag>Hi</b>")));
```

### Deno and browsers

Import `minify` and `minifyBytes` from the staged `dist/sdk/js/index.js`. Browsers can serve it as an ES module alongside `api.js` and `wasm.js`, or use the `bminhtml/wasm` entry point with an npm bundler. The first call initializes WebAssembly. Call `init()` during startup to move the initialization off the first minification call.

```js
import { init, minify } from "./index.js";

init();
console.log(minify("<b   class=tag>Hi</b>"));
```

After publishing the JSR package, Deno consumers can run `deno add jsr:@dhairyamajmudar/bminhtml` and import from `@dhairyamajmudar/bminhtml`.

### Rust

Add `bminhtml = { path = "/path/to/dist/sdk/rust" }` to `[dependencies]`. The staged package must contain the archive for Cargo's target.

```rust
let html = bminhtml::minify("<b   class=tag>Hi</b>")?;
let bytes = bminhtml::minify_bytes(b"<b   class=tag>Hi</b>")?;
```

### Java

Install the local artifact with `mvn -f dist/sdk/java/pom.xml install`. Add the Maven dependency `io.github.dhairyamajmudar:bminhtml:0.2.0` to your project. The JAR must contain the library for the JVM's platform. On JDKs that require explicit native access, run with `--enable-native-access=ALL-UNNAMED` when using the classpath.

```java
import io.github.dhairyamajmudar.bminhtml.Bminhtml;

// In your application
String html = Bminhtml.minify("<b   class=tag>Hi</b>");
byte[] bytes = Bminhtml.minify(html.getBytes(java.nio.charset.StandardCharsets.UTF_8));
```
