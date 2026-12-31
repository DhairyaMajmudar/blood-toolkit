import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { minifyBytes } from "bminhtml";

const foreign = runInNewContext("new Uint8Array([72, 105])");
assert.equal(foreign instanceof Uint8Array, false);
assert.deepEqual(minifyBytes(foreign), new Uint8Array([72, 105]));
