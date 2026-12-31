#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { Buffer } from "node:buffer";
import process from "node:process";
import { minifyBytes } from "./index.js";

const maxInput = 64 * 1024 * 1024;
const usage = "Usage: bminhtml < page.html > page.min.html\nReads up to 64 MiB of HTML from stdin.\n\n"
  + "  -h, --help     Show this help\n"
  + "  -v, --version  Show the installed version\n";
const args = process.argv.slice(2);

if (args.length === 1 && (args[0] === "-h" || args[0] === "--help")) {
  process.stdout.write(usage);
} else if (args.length === 1 && (args[0] === "-v" || args[0] === "--version")) {
  const metadata = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
  process.stdout.write(`${metadata.version}\n`);
} else if (args.length) {
  process.stderr.write(usage);
  process.exitCode = 2;
} else {
  try {
    const chunks = [];
    let length = 0;
    for await (const chunk of process.stdin) {
      length += chunk.length;
      if (length > maxInput) throw new RangeError("HTML exceeds 64 MiB");
      chunks.push(chunk);
    }
    writeFileSync(1, minifyBytes(Buffer.concat(chunks, length)));
  } catch (error) {
    if (error.code !== "EPIPE") {
      process.stderr.write(`bminhtml: ${error.message}\n`);
      process.exitCode = 1;
    }
  }
}
