import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import astro from "bminhtml/astro";
import vite from "bminhtml/vite";

const page = '<p   class="a">Hi  there</p><!-- note -->';

const plugin = vite({ compact: true });
assert.equal(plugin.apply, "build");
assert.equal(plugin.transformIndexHtml.handler(page), "<p class=a>Hi there</p>");
assert.equal(vite().transformIndexHtml.handler(page), '<p class="a">Hi  there</p>');

const site = mkdtempSync(join(tmpdir(), "bminhtml plugins-"));
try {
  writeFileSync(join(site, "index.html"), page);
  const messages = [];
  await astro({ compact: true }).hooks["astro:build:done"]({
    dir: pathToFileURL(`${site}/`),
    logger: { info: message => messages.push(message) },
  });
  assert.equal(readFileSync(join(site, "index.html"), "utf8"), "<p class=a>Hi there</p>");
  assert.deepEqual(messages, ["1 HTML file: 41 to 23 bytes (43.9% smaller)"]);
} finally {
  rmSync(site, { recursive: true });
}
