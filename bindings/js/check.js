import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import process from "node:process";
import { minifyBytes, stoppedAt } from "bminhtml";
import { findFiles } from "./files.js";

const preformatted = new Set(["pre", "listing", "textarea", "script", "style", "title", "xmp", "iframe", "noembed", "noframes", "plaintext"]);

/** parse5 is an optional peer, so the minifier itself stays free of dependencies. */
async function loadParser() {
  try {
    return (await import("parse5")).parse;
  } catch (error) {
    if (error.code !== "ERR_MODULE_NOT_FOUND") throw error;
  }
}

/** List a page's elements, attributes, and text. Collapse whitespace as browsers do if asked. */
function content(parse, html, scriptingEnabled, collapse) {
  const events = [];
  const pending = [{ node: parse(html, { scriptingEnabled }), raw: false }];
  while (pending.length > 0) {
    const { node, raw, close } = pending.pop();
    if (close) {
      events.push(["/", close]);
    } else if (node.nodeName === "#text") {
      const text = collapse && !raw ? node.value.replace(/[ \t\n\f\r]+/g, " ") : node.value;
      if (raw || !collapse || text !== " ") events.push(["text", text]);
    } else if (node.nodeName !== "#comment") {
      events.push([node.nodeName, node.attrs, node.name, node.publicId, node.systemId]);
      const inside = raw || preformatted.has(node.nodeName) || (node.nodeName === "noscript" && scriptingEnabled);
      pending.push({ close: node.nodeName });
      const children = (node.content ?? node).childNodes ?? [];
      for (let i = children.length - 1; i >= 0; i--) pending.push({ node: children[i], raw: inside });
    }
  }
  return JSON.stringify(events);
}

function reason(before, rest) {
  if (/^<(svg|math|noscript)/i.test(rest)) return "This element has no clear end, or holds markup that bminhtml does not read.";
  if (rest.startsWith("<!--")) return "This comment does not close in the usual way.";
  if (/<script[^<]*>$/i.test(before)) return "This script contains <!--, which changes where it ends.";
  return "bminhtml cannot read this markup reliably.";
}

function stop(input) {
  const offset = stoppedAt(input);
  if (offset === input.length) return "";
  const before = input.subarray(0, offset).toString();
  const rest = input.subarray(offset, offset + 200).toString();
  const line = before.split("\n").length;
  const column = before.length - before.lastIndexOf("\n");
  // Keep control characters in a page from reaching the terminal.
  const excerpt = rest.slice(0, 45).replace(/[\s\p{C}]+/gu, " ").trim();
  return `  copied as-is from line ${line}, column ${column}: ${excerpt}\n  ${reason(before.slice(-500), rest)}\n`;
}

const sizes = (before, after) =>
  `${before} to ${after} bytes (${(before === 0 ? 0 : (1 - after / before) * 100).toFixed(1)}% smaller)`;

/**
 * Report what minification would do. Reads stdin if `paths` is empty.
 * @param {string[]} paths
 * @param {{keepComments?: boolean, compact?: boolean}} options
 * @returns {Promise<boolean>} false if the content of any page would change
 */
export async function checkPages(paths, options) {
  const parse = await loadParser();
  const pages = paths.length > 0 ? await findFiles(paths) : new Map([[0, "stdin"]]);
  let unchanged = true;
  let before = 0;
  let after = 0;
  for (const [source, name] of pages) {
    let input;
    if (source === 0) {
      const chunks = [];
      for await (const chunk of process.stdin) chunks.push(chunk);
      input = Buffer.concat(chunks);
    } else {
      input = await readFile(source);
    }
    try {
      const output = Buffer.from(minifyBytes(input, options));
      let verdict = "content not compared";
      if (parse) {
        const same = [true, false].every(scripting =>
          content(parse, input.toString(), scripting, options.compact) === content(parse, output.toString(), scripting, options.compact));
        verdict = same ? "content unchanged" : "CONTENT CHANGED";
        unchanged &&= same;
      }
      process.stdout.write(`${name}: ${sizes(input.length, output.length)}, ${verdict}\n${stop(input)}`);
      before += input.length;
      after += output.length;
    } catch (error) {
      throw new Error(`${name}: ${error.message}`, { cause: error });
    }
  }
  if (paths.length > 0) process.stdout.write(`${pages.size} HTML ${pages.size === 1 ? "file" : "files"}: ${sizes(before, after)}\n`);
  if (!parse) process.stdout.write("Install parse5 to compare the content of each page before and after.\n");
  return unchanged;
}
