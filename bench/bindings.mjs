import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const nativeFile = `native/bminhtml-${process.platform}-${process.arch}.node`;
const require = createRequire(import.meta.url);
const candidate = process.argv[2];
if (!candidate || process.argv.length > 4) {
  throw new Error("Usage: node bench/bindings.mjs <staged SDK js directory> [baseline SDK js directory]");
}

function fixture(sections) {
  return Buffer.from(Array.from({ length: sections }, (_, i) =>
    `<section   class=card    data-id=${i}><h2>Build ${i}</h2>` +
    "<p>Completed successfully.</p></section><!-- generated -->"
  ).join(""));
}

function median(values) {
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

function measureCold(entry, input, expected) {
  const code = `
    import { readFileSync } from "node:fs";
    const input = readFileSync(0);
    const start = performance.now();
    const { minifyBytes } = await import(process.argv[1]);
    const result = minifyBytes(input);
    process.stderr.write(String(performance.now() - start));
    process.stdout.write(result);
  `;
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", code, entry], {
    input,
    timeout: 15_000,
  });
  assert.equal(result.status, 0, result.error?.message ?? result.stderr.toString());
  assert.deepEqual(result.stdout, expected);
  const elapsed = Number(result.stderr);
  assert(Number.isFinite(elapsed));
  return elapsed;
}

const cases = [
  { name: "Native Node.js", entry: resolve(candidate, "node.js") },
  { name: "Wasm", entry: resolve(candidate, "index.js") },
];
if (process.argv[3]) cases.push({ name: "Wasm before copy removal", entry: resolve(process.argv[3], "index.js") });
const inputs = [fixture(20), fixture(40_000)];
const reference = await import(pathToFileURL(cases.at(-1).entry));
const expected = inputs.map(input => Buffer.from(reference.minifyBytes(input)));
for (const item of cases) {
  item.url = pathToFileURL(item.entry).href;
  item.minifyBytes = (await import(item.url)).minifyBytes;
  for (const [index, input] of inputs.entries()) {
    assert.deepEqual(Buffer.from(item.minifyBytes(input)), expected[index], item.name);
  }
  item.cold = [];
  item.warm = [[], []];
}
assert(require.cache[require.resolve(resolve(candidate, nativeFile))], "Node must load the native add-on");

// Rotate backend order across rounds and verify output before timing.
for (let round = 0; round < 9; round++) {
  for (let position = 0; position < cases.length; position++) {
    const item = cases[(round + position) % cases.length];
    item.cold.push(measureCold(item.url, inputs[0], expected[0]));
    for (const [index, input] of inputs.entries()) {
      const calls = index === 0 ? 2_000 : 8;
      const start = performance.now();
      for (let call = 0; call < calls; call++) item.minifyBytes(input);
      item.warm[index].push((performance.now() - start) / calls);
    }
  }
}

console.log(`Node ${process.version} on ${process.platform}/${process.arch}`);
console.log("| Binding | Cold import + first call, 2.2 KB (ms) | Warm 2.2 KB (µs/call) | Warm 4.66 MB (ms/call) |");
console.log("| --- | ---: | ---: | ---: |");
for (const item of cases) {
  console.log(`| ${item.name} | ${median(item.cold).toFixed(2)} | ${(1000 * median(item.warm[0])).toFixed(2)} | ${median(item.warm[1]).toFixed(2)} |`);
}
