// @ts-self-types="./index.d.ts"
import wasmBase64 from "./wasm.js";

let engine;
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { ignoreBOM: true });
// The intrinsic getter reads the typed array's actual kind across realms.
const typedArrayKind = Object.getOwnPropertyDescriptor(
  Object.getPrototypeOf(Uint8Array.prototype),
  Symbol.toStringTag,
).get;

/** Initialize WebAssembly ahead of the first call, if desired. */
export function init() {
  if (engine) return;
  const bytes = Uint8Array.from(atob(wasmBase64), char => char.charCodeAt(0));
  const { exports } = new WebAssembly.Instance(new WebAssembly.Module(bytes));
  exports.__wasm_call_ctors?.();
  engine = exports;
}

/**
 * Minify raw HTML bytes. The returned bytes have their own storage.
 * @param {Uint8Array} input
 * @param {{keepComments?: boolean, compact?: boolean}} [options]
 */
export function minifyBytes(input, options = {}) {
  if (typedArrayKind.call(input) !== "Uint8Array") throw new TypeError("Expected a Uint8Array");
  const length = input.byteLength;
  if (length > 64 * 1024 * 1024) throw new RangeError("HTML exceeds 64 MiB");
  if (length === 0) return new Uint8Array();

  const keepComments = Number(options.keepComments === true);
  init();
  const { memory, blood_alloc, blood_free, bminhtml_minify_with_options, bminhtml_minify_compact } = engine;
  const minifyInto = options.compact === true ? bminhtml_minify_compact : bminhtml_minify_with_options;
  try {
    const source = blood_alloc(length, 16) >>> 0;
    const destination = blood_alloc(length, 16) >>> 0;
    if (!source || !destination) throw new Error("Could not allocate Wasm buffers");
    new Uint8Array(memory.buffer, source, length).set(input);
    const written = minifyInto(source, length, destination, length, keepComments);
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
}

/**
 * Minify an HTML string as UTF-8.
 * @param {string} input
 * @param {{keepComments?: boolean, compact?: boolean}} [options]
 */
export function minify(input, options) {
  if (typeof input !== "string") throw new TypeError("Expected a string");
  if (input.length > 64 * 1024 * 1024) throw new RangeError("HTML exceeds 64 MiB");
  return decoder.decode(minifyBytes(encoder.encode(input), options));
}
