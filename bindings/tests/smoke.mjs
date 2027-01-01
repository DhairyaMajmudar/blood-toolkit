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
for (const input of [new Int8Array([1]), { [Symbol.toStringTag]: "Uint8Array" }]) {
  try {
    minifyBytes(input);
    throw new Error("Accepted a value that was not a Uint8Array");
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
  }
}
equal(minify("<!-- skip -->"), "");
equal(minify(input, { keepComments: true }), expected + "<!-- skip -->");
equal(new TextDecoder().decode(minifyBytes(encoder.encode(input), { keepComments: true })), expected + "<!-- skip -->");
equal(minify("<!-- wp:latest-posts /-->"), "<!-- wp:latest-posts /-->");
const spaced = '<main   class="card">Hello  world</main><!-- generated -->';
equal(minify(spaced), '<main class="card">Hello  world</main>');
equal(minify(spaced, { compact: true }), '<main class=card>Hello world</main>');
equal(minify(spaced, { compact: true, keepComments: true }), '<main class=card>Hello world</main><!-- generated -->');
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
