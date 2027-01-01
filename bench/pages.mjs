// Compare size and speed on a folder of saved HTML pages.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { brotliCompressSync } from "node:zlib";
import minifyHtml from "@minify-html/node";
import swc from "@swc/html";
import { minify as terser } from "html-minifier-terser";
import { minify as htmlnano } from "htmlnano";
import { parse } from "parse5";

const [folder, sdk, ...extra] = process.argv.slice(2);
if (!folder || !sdk || extra.length > 0) {
  throw new Error("Usage: node bench/pages.mjs <folder of .html files> <SDK js directory>");
}
const { minifyBytes } = await import(pathToFileURL(join(resolve(sdk), "node.js")).href);

// Each tool removes comments and optional quotes, collapses whitespace without joining words,
// and keeps all tags. None of them rewrites inline CSS or JavaScript.
const tools = {
  bminhtml: html => minifyBytes(html, { compact: true }),
  "minify-html": html => minifyHtml.minify(html, { keep_closing_tags: true, keep_html_and_head_opening_tags: true }),
  "html-minifier-terser": html => terser(html.toString(), {
    collapseWhitespace: true, conservativeCollapse: true, removeComments: true, removeAttributeQuotes: true,
  }),
  htmlnano: html => htmlnano(html.toString(), {
    preset: {}, skipConfigLoading: true, collapseWhitespace: "conservative", removeComments: true, removeAttributeQuotes: true,
  }),
  "@swc/html": async html => {
    const { code, errors } = await swc.minify(html, {
      collapseWhitespaces: "conservative", removeComments: true, tagOmission: false, quotes: false,
      removeEmptyAttributes: false, removeRedundantAttributes: "none", collapseBooleanAttributes: false,
      normalizeAttributes: false, minifyCss: false, minifyJs: false, minifyJson: false, minifyAdditionalScriptsContent: [],
    });
    if (!code) throw new Error(JSON.stringify(errors));
    return code;
  },
};

const preformatted = new Set(["pre", "listing", "textarea", "script", "style", "noscript", "iframe"]);

/** List elements, attributes, and words. Ignore comments and the amount of whitespace. */
function content(html) {
  const events = [];
  (function visit(node, raw) {
    if (node.nodeName === "#comment") return;
    if (node.nodeName === "#text") {
      const text = raw ? node.value : node.value.replace(/[ \t\n\f\r]+/g, " ").trim();
      if (text) events.push(text);
      return;
    }
    events.push([node.nodeName, (node.attrs ?? []).map(({ name, value }) => [name, value]).sort()]);
    for (const child of (node.content ?? node).childNodes ?? []) visit(child, raw || preformatted.has(node.nodeName));
    events.push(["/", node.nodeName]);
  })(parse(html), false);
  return JSON.stringify(events);
}

const median = values => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
const smaller = (before, after) => `${((1 - after / before) * 100).toFixed(1)}%`;
const names = Object.keys(tools);
const totals = Object.fromEntries(names.map(name => [name, { raw: 0, brotli: 0, time: 0, failed: 0 }]));
const pages = readdirSync(folder).filter(name => /\.html?$/i.test(name)).sort();
if (pages.length === 0) throw new Error(`No .html files in ${folder}`);
let raw = 0;
let brotli = 0;

console.log(`| Page | Size (KB) | ${names.join(" | ")} |\n| --- | ---: | ${names.map(() => "---:").join(" | ")} |`);
for (const page of pages) {
  const html = readFileSync(join(folder, page));
  // The other tools also make equivalent edits, such as dropping default attributes, so only bminhtml is held to this.
  if (content(Buffer.from(tools.bminhtml(html)).toString()) !== content(html.toString())) {
    throw new Error(`bminhtml changed the elements, attributes, or words in ${page}`);
  }
  raw += html.length;
  brotli += brotliCompressSync(html).length;
  const cells = [];
  for (const name of names) {
    const total = totals[name];
    try {
      const output = Buffer.from(await tools[name](html));
      const times = [];
      for (let run = 0; run < 7; run++) {
        const start = performance.now();
        await tools[name](html);
        times.push(performance.now() - start);
      }
      total.raw += output.length;
      total.brotli += brotliCompressSync(output).length;
      total.time += median(times);
      cells.push(smaller(html.length, output.length));
    } catch (error) {
      total.failed += 1;
      cells.push("failed");
      console.error(`${name} failed on ${page}: ${String(error.message).slice(0, 200)}`);
    }
  }
  console.log(`| ${page} | ${(html.length / 1000).toFixed(0)} | ${cells.join(" | ")} |`);
}

console.log("\n| Tool | Smaller | Smaller after Brotli | Time for all pages (ms) |\n| --- | ---: | ---: | ---: |");
for (const name of names) {
  const total = totals[name];
  const sizes = total.failed > 0 ? "incomplete | incomplete | incomplete"
    : `${smaller(raw, total.raw)} | ${smaller(brotli, total.brotli)} | ${total.time.toFixed(1)}`;
  console.log(`| ${name} | ${sizes} |`);
}
