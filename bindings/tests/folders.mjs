import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const cli = join(dirname(createRequire(import.meta.url).resolve("bminhtml")), "cli.js");
const site = mkdtempSync(join(tmpdir(), "bminhtml-folders-"));
const page = '<p   class="a">Hi  there</p><!-- note -->';
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: site, encoding: "utf8", input: "" });
const read = path => readFileSync(join(site, path), "utf8");

try {
  for (const folder of ["dist/blog", "dist/node_modules", "dist/.cache", "elsewhere"]) {
    mkdirSync(join(site, folder), { recursive: true });
  }
  const kept = ["dist/app.js", "dist/node_modules/a.html", "dist/.cache/a.html", "elsewhere/a.html"];
  for (const path of ["dist/index.html", "dist/blog/OLD.HTM", ...kept]) writeFileSync(join(site, path), page);
  symlinkSync(join(site, "elsewhere"), join(site, "dist/linked"));
  symlinkSync(join(site, "elsewhere/a.html"), join(site, "dist/linked.html"));
  chmodSync(join(site, "dist/index.html"), 0o640);

  const first = run("dist", "dist/index.html");
  assert.equal(first.status, 0, first.stderr);
  assert.equal(first.stdout, "2 HTML files: 82 to 52 bytes (36.6% smaller)\n");
  for (const path of ["dist/index.html", "dist/blog/OLD.HTM"]) assert.equal(read(path), '<p class="a">Hi  there</p>');
  for (const path of kept) assert.equal(read(path), page, path);
  if (process.platform !== "win32") assert.equal(statSync(join(site, "dist/index.html")).mode & 0o777, 0o640);

  const untouched = statSync(join(site, "dist/index.html")).mtimeMs;
  assert.match(run("dist").stdout, /^2 HTML files: 52 to 52 bytes \(0\.0% smaller\)/);
  assert.equal(statSync(join(site, "dist/index.html")).mtimeMs, untouched);

  assert.equal(run("dist/index.html", "--compact").status, 0);
  assert.equal(read("dist/index.html"), "<p class=a>Hi there</p>");
  assert.deepEqual(readdirSync(join(site, "dist")).filter(name => name.endsWith(".tmp")), []);

  const missing = run("nowhere");
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /nowhere/);
  assert.equal(run("dist", "--unknown").status, 2);
  assert.equal(run().status, 0);
} finally {
  rmSync(site, { recursive: true });
}
