import { fileURLToPath } from "node:url";
import { minifyFiles } from "./files.js";

/**
 * Minify the HTML files that an Astro build writes. Pages rendered on request are not changed.
 * @param {{keepComments?: boolean, compact?: boolean}} [options]
 */
export default function bminhtml(options) {
  return {
    name: "bminhtml",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const { files, before, after } = await minifyFiles([fileURLToPath(dir)], options);
        const saved = before === 0 ? 0 : (1 - after / before) * 100;
        logger.info(`${files} HTML ${files === 1 ? "file" : "files"}: ${before} to ${after} bytes (${saved.toFixed(1)}% smaller)`);
      },
    },
  };
}
