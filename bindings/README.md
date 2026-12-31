# bminhtml SDKs

The HTML minifier is written in Blood. Node.js, Deno, and browsers use the same WebAssembly module. The Rust crate links the Blood static library, and the Java JAR includes a JNI library linked to that same Blood build. Calls run inside the application process.

All SDKs provide a string API and a byte API for inputs up to 64 MiB. They use the same minification behavior as the CLI.

## Build from source

Use Python 3.9+, Blood 0.0.28, host Clang 16+ with Wasm support, a WASI SDK with `bin/wasm-ld`, Rust and Cargo, Node.js 18+ with npm, Deno, JDK 17+ and Maven. The native archives are built for the current host. Assemble on each supported host before shipping a portable native distribution.

```sh
python3 bindings/build.py --blood blood --wasi-sdk /path/to/wasi-sdk --jdk "$JAVA_HOME"
npm pack --pack-destination dist/sdk ./dist/sdk/js
(cd dist/sdk/js && deno publish --dry-run --allow-dirty)
(cd dist/sdk/rust && cargo package --allow-dirty)
mvn -f dist/sdk/java/pom.xml package
python3 bindings/tests/smoke.py --jdk "$JAVA_HOME"
```

### Node.js and TypeScript

Install the local tarball with `npm install /path/to/bminhtml-0.1.0.tgz`.

```js
import { minify, minifyBytes } from "bminhtml";

console.log(minify("<b   class=tag>Hi</b>"));
console.log(minifyBytes(Buffer.from("<b   class=tag>Hi</b>")));
```

### Deno and browsers

Import `minify` and `minifyBytes` from the staged `dist/sdk/js/index.js`. Browsers can serve it as an ES module alongside `wasm.js`. The first call initializes WebAssembly. Call `init()` during startup to move the initialization off the first minification call.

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

Install the local artifact with `mvn -f dist/sdk/java/pom.xml install`. Add the Maven dependency `io.github.dhairyamajmudar:bminhtml:0.1.0` to your project. The JAR must contain the library for the JVM's platform. On JDKs that require explicit native access, run with `--enable-native-access=ALL-UNNAMED` when using the classpath.

```java
import io.github.dhairyamajmudar.bminhtml.Bminhtml;

// In your application
String html = Bminhtml.minify("<b   class=tag>Hi</b>");
byte[] bytes = Bminhtml.minify(html.getBytes(java.nio.charset.StandardCharsets.UTF_8));
```
