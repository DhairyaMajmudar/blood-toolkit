<div align="center">
  <img src="docs/src/assets/core-spark.png" alt="Blood Toolkit logo" width="80" height="80">
  <h1>Blood Toolkit</h1>
  <p>Open-source developer tools built in Blood.</p>
  <p>
    <a href="https://bloodkit.vercel.app/">Toolkit website</a> ·
    <a href="https://gitlab.com/DhairyaMajmudar/blood-toolkit">GitLab mirror</a>
  </p>
</div>

## Packages

| Package | What it does | Links |
| --- | --- | --- |
| **bminhtml** | Makes generated HTML smaller from the terminal or inside your app. | [Docs](https://bloodkit.vercel.app/bminhtml/) · [Playground](https://bloodkit.vercel.app/packages/bminhtml/#playground) · [npm](https://www.npmjs.com/package/bminhtml) · [Benchmarks](https://bloodkit.vercel.app/bminhtml/benchmarks/) |

## Get started with bminhtml

[![bminhtml npm version](https://npmx.dev/api/registry/badge/version/bminhtml)](https://npmx.dev/package/bminhtml)
[![bminhtml license](https://npmx.dev/api/registry/badge/license/bminhtml)](LICENSE)
[![bminhtml install size](https://npmx.dev/api/registry/badge/size/bminhtml)](https://npmx.dev/package/bminhtml)
[![bminhtml monthly downloads](https://npmx.dev/api/registry/badge/downloads-month/bminhtml)](https://npmx.dev/package/bminhtml)

bminhtml is the first tool in the toolkit. It strips ordinary HTML comments and extra whitespace inside tags while preserving text, quoted attribute values, and inline CSS and JavaScript by default. Run it in a terminal or import it into your build.

### Try it in your terminal

With Node.js 18 or later, run this in the directory containing your HTML file.

```sh
npx bminhtml < page.html > page.min.html
```

Versions after 0.2.0 can also minify a whole build folder in place with `npx bminhtml dist/`.

Use `--keep-comments` if your templates rely on comments. Use `--compact` to collapse extra text whitespace and remove optional attribute quotes on pages that use normal whitespace collapsing. See the [CLI reference](https://bloodkit.vercel.app/bminhtml/cli/) for every flag.

### Use it in JavaScript or TypeScript

```sh
npm install bminhtml
```

```js
import { minify } from "bminhtml";

const html = minify('<main   class=card>Hello!</main><!-- build -->');
console.log(html); // <main class=card>Hello!</main>
```

Use `minifyBytes` for byte input and `{ compact: true }` for the same opt-in behavior as the CLI. The npm package includes a native Node.js build for Apple Silicon Macs and uses WebAssembly on other platforms. See the [integration guide](https://bloodkit.vercel.app/bminhtml/interop/) for browsers, Deno, Rust, Java, Go, and Python.

### Use it in Blood

Add the `bminhtml` package to your Blood project.

```sh
blood pkg add https://github.com/DhairyaMajmudar/blood-toolkit.git --tag bminhtml-v0.2.0 --path packages/bminhtml
```

```text
let html = bminhtml.minify(b"<main   class=card>Hello!</main>")
assert html.view_of().eq(b"<main class=card>Hello!</main>")
```

## Contribute

Read the [contributor guide](CONTRIBUTING.md) to build and test locally. [Open an issue](https://github.com/DhairyaMajmudar/blood-toolkit/issues/new) to suggest a tool or report a bug. The project uses the [MIT license](LICENSE).
