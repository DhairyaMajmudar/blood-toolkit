<div align="center">
  <img src="docs/src/assets/core-spark.png" alt="Blood Packages logo" width="80" height="80">
  <h1>bminhtml</h1>
  <p>Smaller HTML, built in Blood.</p>
  <p>
    <a href="https://bloodkit.vercel.app/bminhtml/">Docs</a> ·
    <a href="https://bloodkit.vercel.app/packages/bminhtml/#playground">Live playground</a> ·
    <a href="https://www.npmjs.com/package/bminhtml">npm</a> ·
    <a href="https://bloodkit.vercel.app/bminhtml/benchmarks/">Benchmarks</a>
  </p>
</div>

**bminhtml** is an HTML minifier for generated pages. It strips ordinary HTML comments and extra whitespace inside tags while preserving text, quoted attribute values, and inline CSS and JavaScript by default. Run it in a terminal or import it into your build.

## Try it in your terminal

With Node.js 18 or later, run this in the directory containing your HTML file.

```sh
npx bminhtml < page.html > page.min.html
```

Use `--keep-comments` if your templates rely on comments. Use `--compact` to collapse extra text whitespace and remove optional attribute quotes on pages that use normal whitespace collapsing. See the [CLI reference](https://bloodkit.vercel.app/bminhtml/cli/) for every flag.

## Use it in JavaScript or TypeScript

```sh
npm install bminhtml
```

```js
import { minify } from "bminhtml";

const html = minify('<main   class=card>Hello!</main><!-- build -->');
console.log(html); // <main class=card>Hello!</main>
```

Use `minifyBytes` for byte input and `{ compact: true }` for the same opt-in behavior as the CLI. The npm package includes a native Node.js build for Apple Silicon Macs and uses WebAssembly on other platforms. See the [integration guide](https://bloodkit.vercel.app/bminhtml/interop/) for browsers, Deno, Rust, Java, Go, and Python.

## Use it in Blood

```sh
blood pkg add https://github.com/DhairyaMajmudar/html-minifier.git --tag v0.2.0
```

```text
let html = bminhtml.minify(b"<main   class=card>Hello!</main>")
assert html.view_of().eq(b"<main class=card>Hello!</main>")
```

## Contribute

Read the [contributor guide](CONTRIBUTING.md) to build and test locally. [Open an issue](https://github.com/DhairyaMajmudar/html-minifier/issues/new) with a small HTML example if you find a bug. The project uses the [MIT license](LICENSE).

[GitHub](https://github.com/DhairyaMajmudar/html-minifier) · [GitLab mirror](https://gitlab.com/DhairyaMajmudar/html-minifier)
