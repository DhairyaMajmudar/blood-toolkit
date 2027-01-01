import type { MinifyOptions } from "./index.js";

/** Minify the HTML pages in a Vite build. */
export default function bminhtml(options?: MinifyOptions): {
  name: string;
  apply: "build";
  enforce: "post";
  transformIndexHtml: { order: "post"; handler(html: string): string };
};
