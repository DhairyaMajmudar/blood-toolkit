#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { Buffer } from "node:buffer";
import process from "node:process";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { minifyBytes } from "bminhtml";
import { checkPages } from "./check.js";
import { minifyFiles } from "./files.js";

const maxInput = 64 * 1024 * 1024;
const usage = "Usage: bminhtml < page.html > page.min.html\n       bminhtml [options] <file or folder>...\n\n"
  + "Reads up to 64 MiB of HTML from stdin. Given paths, rewrites HTML files in place.\n\n"
  + "  -h, --help       Show this help\n"
  + "  -v, --version    Show the installed version\n"
  + "  --keep-comments  Preserve all HTML comments\n"
  + "  --check          Report what would change without writing HTML\n"
  + "  --compact        Collapse text whitespace and remove optional attribute quotes\n";
const args = process.argv.slice(2);
const keepComments = args.includes("--keep-comments");
const compact = args.includes("--compact");
const check = args.includes("--check");
const paths = args.filter(arg => !arg.startsWith("-"));

if (args.length === 1 && (args[0] === "-h" || args[0] === "--help")) {
  process.stdout.write(usage);
} else if (args.length === 1 && (args[0] === "-v" || args[0] === "--version")) {
  const metadata = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
  process.stdout.write(`${metadata.version}\n`);
} else if (args.length !== Number(keepComments) + Number(compact) + Number(check) + paths.length) {
  process.stderr.write(usage);
  process.exitCode = 2;
} else if (check) {
  try {
    if (!await checkPages(paths, { keepComments, compact })) process.exitCode = 1;
  } catch (error) {
    process.stderr.write(`bminhtml: ${error.message}\n`);
    process.exitCode = 1;
  }
} else if (paths.length > 0) {
  try {
    const { files, before, after } = await minifyFiles(paths, { keepComments, compact });
    const saved = before === 0 ? 0 : (1 - after / before) * 100;
    process.stdout.write(`${files} HTML ${files === 1 ? "file" : "files"}: `
      + `${before} to ${after} bytes (${saved.toFixed(1)}% smaller)\n`);
  } catch (error) {
    process.stderr.write(`bminhtml: ${error.message}\n`);
    process.exitCode = 1;
  }
} else {
  try {
    const chunks = [];
    let length = 0;
    for await (const chunk of process.stdin) {
      length += chunk.length;
      if (length > maxInput) throw new RangeError("HTML exceeds 64 MiB");
      chunks.push(chunk);
    }
    const output = minifyBytes(Buffer.concat(chunks, length), { keepComments, compact });
    await pipeline(Readable.from([output]), process.stdout);
  } catch (error) {
    if (error.code !== "EPIPE") {
      process.stderr.write(`bminhtml: ${error.message}\n`);
      process.exitCode = 1;
    }
  }
}
