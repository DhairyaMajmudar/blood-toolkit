---
title: bminhtml Quickstart
description: Run bminhtml from the terminal, call it from code, or try it in your browser.
---

Minify your first page with bminhtml. Use the terminal, import it in your app, or [try it in the playground](/packages/bminhtml/#playground).

[bminhtml 0.2.0 on npm](https://www.npmjs.com/package/bminhtml/v/0.2.0) adds optional compact mode and a native Node.js build for Apple Silicon macOS. It uses WebAssembly where a native build is unavailable.

- [Run the CLI](#install-the-cli) to minify a file from your terminal or build script.
- [Use it from code](#use-it-from-code) to call bminhtml from Blood or another language.
- [Try it in your browser](#try-it-in-your-browser) to compare bminhtml with minify-html without installing anything.

## Install the CLI

With Node.js 18 or later, try [bminhtml from npm](https://www.npmjs.com/package/bminhtml) on a short sample.

```sh
printf '%s' '<main   class=card>Hi</main><!-- build -->' | npx bminhtml
```

You should see this output.

```html
<main class=card>Hi</main>
```

To minify a file, send the output to a new file.

```sh
npx bminhtml < page.html > page.min.html
```

See the [CLI reference](/bminhtml/cli/) for project and global installs, flags, and exit codes.

## Use it from code

With Node.js 18 or later, install [bminhtml from npm](https://www.npmjs.com/package/bminhtml).

```sh
npm install bminhtml
```

```js
import { minify } from "bminhtml";

console.log(minify('<main   class=card>Hi</main><!-- build -->'));
```

You should see `<main class=card>Hi</main>`.

### Use the Blood library

Add bminhtml 0.2.0 to your Blood project. The path selects the minifier package within Blood Toolkit.

```sh
blood pkg add https://github.com/DhairyaMajmudar/blood-toolkit.git --tag bminhtml-v0.2.0 --path packages/bminhtml
```

```text
let compact = bminhtml.minify(b"<b   class=tag>Hi</b>")
assert compact.view_of().eq(b"<b class=tag>Hi</b>")
```

Pass your HTML to the library as bytes. It returns the smaller HTML as a `std.bytes.Bytes` value. Your program can use the library without giving it permission to read files or use the network.

### Use bminhtml from another language

Use a bminhtml package (SDK) to call the minifier from Node.js, TypeScript, Deno, a browser, Rust, or Java. In Go and Python, run the command-line tool from your program. The [language integration guide](/bminhtml/interop/) shows how to build the packages and gives an example for each language.

## Try it in your browser

Open the [playground](/packages/bminhtml/#playground) and select **Compare minifiers**. Run the sample or paste HTML from your own build. You can see what each tool changes and how many bytes each one saves.

## Migrating from minify-html?

The [migration guide](/bminhtml/migrate/) shows how to compare your existing output, update one build command, and check your pages before you switch.

## What bminhtml changes

bminhtml removes extra spaces inside tags and ordinary comments between tags. It keeps the text people see, the values inside quotes, and any CSS or JavaScript inside the page. If it reaches SVG, MathML, or a part of the HTML it cannot read reliably, it copies that part and the rest of the file as they are.

The npm release preserves Knockout bindings and WordPress block markers by default. If a comment closes early with `<!-->` or `<!--->`, bminhtml copies the rest of the input as written. For other comment-based templates, use [`--keep-comments` in the CLI](/bminhtml/cli/#preserve-html-comments) or [`keepComments` in the JavaScript SDK](/bminhtml/interop/#preserve-html-comments).

## HTML from users

Minifying HTML only makes it smaller. bminhtml does not scan for security threats or remove dangerous code. It can leave scripts, event handlers, and unsafe links in the output. If you need to show HTML that a user supplied, use a maintained HTML sanitizer such as DOMPurify on the final HTML before you display it. [OWASP guidance on cleaning user-supplied HTML](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html#html-sanitization)

## Contribute

Start with the [contributor guide](https://github.com/DhairyaMajmudar/blood-toolkit/blob/main/CONTRIBUTING.md) to build and test locally. You can use and share bminhtml under the [MIT license](/third-party/bminhtml-LICENSE.txt).

## Report an issue

[Open a GitHub issue](https://github.com/DhairyaMajmudar/blood-toolkit/issues/new) with your bminhtml version, the CLI command or SDK call, and a small HTML sample with the expected and actual output.
