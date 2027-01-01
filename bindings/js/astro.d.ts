import type { MinifyOptions } from "./index.js";

/** Minify the HTML files that an Astro build writes. */
export default function bminhtml(options?: MinifyOptions): {
  name: string;
  hooks: {
    "astro:build:done"(options: { dir: URL; logger: { info(message: string): void } }): Promise<void>;
  };
};
