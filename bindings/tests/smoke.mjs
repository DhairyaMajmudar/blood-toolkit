import { init, minify, minifyBytes } from "bminhtml";

function equal(actual, expected) {
  if (actual !== expected) throw new Error("Unexpected minified output");
}

const encoder = new TextEncoder();
const input = "<p   class=tag>héllo</p><!-- skip -->";
const expected = "<p class=tag>héllo</p>";

equal(minify(input), expected);
init();
equal(minifyBytes(encoder.encode(input)).toString(), encoder.encode(expected).toString());
equal(minifyBytes(new Uint8Array([0xff, 0x00])).toString(), "255,0");
equal(minify("<!-- skip -->"), "");
equal(minify(""), "");
try {
  minifyBytes(new Uint8Array(64 * 1024 * 1024 + 1));
  throw new Error("Accepted oversized input");
} catch (error) {
  if (!(error instanceof RangeError)) throw error;
}

const repeatedInput = input.repeat(20_000);
const repeatedExpected = expected.repeat(20_000);
for (let i = 0; i < 20; i++) equal(minify(repeatedInput), repeatedExpected);
