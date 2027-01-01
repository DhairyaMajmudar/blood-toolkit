const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { ignoreBOM: true });
const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype);
// These getters read the real kind and length of typed arrays from any realm.
const typedArrayKind = Object.getOwnPropertyDescriptor(typedArrayPrototype, Symbol.toStringTag).get;
const typedArrayLength = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength").get;
const maxInput = 64 * 1024 * 1024;

/**
 * @param {(input: Uint8Array, length: number, keepComments: boolean, compact: boolean) => Uint8Array} run
 */
export function createMinifier(run) {
  /**
   * @param {Uint8Array} input
   * @param {{keepComments?: boolean, compact?: boolean}} [options]
   */
  function minifyBytes(input, options = {}) {
    if (typedArrayKind.call(input) !== "Uint8Array") throw new TypeError("Expected a Uint8Array");
    const length = typedArrayLength.call(input);
    if (length > maxInput) throw new RangeError("HTML exceeds 64 MiB");
    if (length === 0) return new Uint8Array();
    return run(input, length, options.keepComments === true, options.compact === true);
  }

  /**
   * @param {string} input
   * @param {{keepComments?: boolean, compact?: boolean}} [options]
   */
  function minify(input, options) {
    if (typeof input !== "string") throw new TypeError("Expected a string");
    if (input.length > maxInput) throw new RangeError("HTML exceeds 64 MiB");
    return decoder.decode(minifyBytes(encoder.encode(input), options));
  }

  return { minify, minifyBytes };
}
