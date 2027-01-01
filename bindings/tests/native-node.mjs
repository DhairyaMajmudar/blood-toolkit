import assert from "node:assert/strict";
import { once } from "node:events";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { isMainThread, Worker } from "node:worker_threads";
import { minifyBytes } from "bminhtml";
import { minifyBytes as wasm } from "bminhtml/wasm";

const require = createRequire(import.meta.url);
const nativePath = join(dirname(require.resolve("bminhtml")), "native", `bminhtml-${process.platform}-${process.arch}.node`);
const fallback = process.argv.includes("--fallback");
assert.equal(Boolean(require.cache[nativePath]), !fallback);

const ordinary = Buffer.from('!<main   class="card">Hi</main><!-- build -->?').subarray(1, -1);
const shared = new Uint8Array(new SharedArrayBuffer(ordinary.length));
shared.set(ordinary);
const inputs = [ordinary, shared, Uint8Array.of(255, 0), Buffer.from("<!-- remove -->")];
for (const options of [{}, { keepComments: true }, { compact: true }, { compact: true, keepComments: true }]) {
  for (const input of inputs) {
    const output = minifyBytes(input, options);
    const expected = wasm(input, options);
    assert.deepEqual(output, expected);
    assert.equal(output.buffer.byteLength, output.byteLength);
    assert.deepEqual(structuredClone(output, { transfer: [output.buffer] }), expected);
    assert.equal(output.byteLength, 0);
  }
}

if (isMainThread && !fallback) {
  const workers = [new Worker(new URL(import.meta.url)), new Worker(new URL(import.meta.url))];
  for (const [code] of await Promise.all(workers.map(worker => once(worker, "exit")))) assert.equal(code, 0);
}
