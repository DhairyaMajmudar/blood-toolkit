---
title: Migrate from minify-html
description: Compare outputs, switch a build command to bminhtml, and check your generated pages before deploying.
---

Start with one page your build already generates. Run both minifiers on the same HTML so you can see what changes before you update the build.

## Compare the same input

1. Save a copy of the generated HTML before minify-html runs. Pick a page with the features your site relies on, such as inline styles, scripts, or template comments.
2. Open the [browser comparison](/bminhtml/compare/) and paste the HTML or open the file. Set the minify-html options to match your build where possible. If your build uses a different version or options the comparison does not offer, also run your current minifier locally on the same input.
3. Check the output and its size. bminhtml keeps inline CSS and JavaScript as they are. If your current setup shrinks them, the bminhtml output may be larger unless another step in your build already handles them. The [quickstart](/bminhtml/#what-bminhtml-changes) explains what bminhtml removes and what it preserves.

## Change one build command

Say your build generates `dist/index.html` and then runs this command.

```sh
minhtml --keep-closing-tags < dist/index.html > dist/index.min.html
```

With Node.js 18 or later, install bminhtml in your project.

```sh
npm install --save-dev bminhtml
```

Replace the old command with this one. It reads the same input and writes to the same separate output file.

```sh
npm exec -- bminhtml < dist/index.html > dist/index.min.html
```

If your upstream command uses `--keep-comments`, pass that same flag to bminhtml 0.1.1. JavaScript callers can pass `{ keepComments: true }` to the bminhtml SDK.

Use your project’s actual paths and keep the old command handy until you’ve checked the new build. If your app calls minify-html from code, see the [language integration guide](/bminhtml/interop/) for the bminhtml API or CLI example for your language.

## Verify before you deploy

- Open the new output in your usual preview environment. Check that styles, scripts, and any templates that use HTML comments still work.
- Run your normal build and browser tests. Check a few different pages, including ones with SVG or MathML if your site uses them.
- Compare the output size and build time on your own pages. If a page breaks, restore your old minify-html command or integration while you investigate.
