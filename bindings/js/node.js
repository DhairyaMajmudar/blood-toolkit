import { createRequire } from "node:module";
import { createMinifier } from "./api.js";
import * as wasm from "./index.js";

const require = createRequire(import.meta.url);
let native;
try {
  native = require(`./native/bminhtml-${process.platform}-${process.arch}.node`);
} catch (error) {
  if (error.code !== "MODULE_NOT_FOUND" && error.code !== "ERR_DLOPEN_FAILED") throw error;
}

// Native code declines shared backing stores. Wasm copies them into private memory first.
export const { minify, minifyBytes } = native
  ? createMinifier((input, _length, keepComments, compact) =>
      native.minifyBytes(input, keepComments, compact) ?? wasm.minifyBytes(input, { keepComments, compact }))
  : wasm;

export const { stoppedAt } = wasm;

export function init() {
  if (!native) wasm.init();
}
