// @ts-self-types="./index.d.ts"
import { createMinifier } from "./api.js";
import wasmBase64 from "./wasm.js";

let engine;

/** Initialize WebAssembly ahead of the first call, if desired. */
export function init() {
  if (engine) return;
  const bytes = Uint8Array.from(atob(wasmBase64), char => char.charCodeAt(0));
  const { exports } = new WebAssembly.Instance(new WebAssembly.Module(bytes));
  exports.__wasm_call_ctors?.();
  engine = exports;
}

export const { minify, minifyBytes } = createMinifier((input, length, keepComments, compact) => {
  init();
  const { memory, blood_alloc, blood_free, bminhtml_minify_with_options, bminhtml_minify_compact } = engine;
  const minifyInto = compact ? bminhtml_minify_compact : bminhtml_minify_with_options;
  try {
    const source = blood_alloc(length, 16) >>> 0;
    const destination = blood_alloc(length, 16) >>> 0;
    if (!source || !destination) throw new Error("Could not allocate Wasm buffers");
    new Uint8Array(memory.buffer, source, length).set(input);
    const written = minifyInto(source, length, destination, length, Number(keepComments));
    if (written < 0 || written > length) throw new Error("Minification failed");
    const result = new Uint8Array(memory.buffer, destination, written).slice();
    blood_free(destination, length);
    blood_free(source, length);
    return result;
  } catch (error) {
    // A trapped Blood runtime rejects further calls, including frees.
    engine = undefined;
    throw error;
  }
});
