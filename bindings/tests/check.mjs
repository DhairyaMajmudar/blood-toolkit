import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { stoppedAt } from "bminhtml";
import { stoppedAt as wasm } from "bminhtml/wasm";

const compared = process.argv.includes("--parse5");
const cli = join(dirname(createRequire(import.meta.url).resolve("bminhtml")), "cli.js");
const site = mkdtempSync(join(tmpdir(), "bminhtml-check-"));
const run = (input, ...args) => spawnSync(process.execPath, [cli, "--check", ...args], { cwd: site, encoding: "utf8", input });

try {
  for (const offset of [stoppedAt, wasm]) {
    assert.equal(offset(Buffer.from("<p>é</p><svg/><p   x>")), 9);
    assert.equal(offset(new Uint8Array()), 0);
  }

  const clean = '<p   class="a">Hi  there</p><svg   a></svg><pre>a  b</pre><!-- note -->';
  const early = "<p>é</p>\n<b>x</b><svg><foreignObject>\x1b[31m</foreignObject></svg><p   x>";
  writeFileSync(join(site, "a.html"), clean);
  writeFileSync(join(site, "b.html"), early);
  const report = run("", "--compact", ".");
  assert.equal(report.status, 0, report.stderr);
  const verdict = compared ? "content unchanged" : "content not compared";
  assert.match(report.stdout, new RegExp(`^a\\.html: 71 to 53 bytes \\(25\\.4% smaller\\), ${verdict}\nb\\.html: `));
  assert.match(report.stdout, /copied as-is from line 2, column 9: <svg><foreignObject> \[31m/);
  assert.match(report.stdout, /\n2 HTML files: /);
  assert(!report.stdout.includes("\x1b"));
  assert.equal(report.stdout.includes("Install parse5"), !compared);
  assert.equal(readFileSync(join(site, "a.html"), "utf8"), clean);

  const piped = run("<script>'<!--'</script><p   x>");
  assert.match(piped.stdout, /^stdin: .*\n {2}copied as-is from line 1, column 9: '<!--'.*\n {2}This script contains <!--/);
  assert.equal(run("", "nowhere").status, 1);
  assert.equal(run("", "--unknown").status, 2);
} finally {
  rmSync(site, { recursive: true });
}
