import { minify } from "bminhtml";

/**
 * Minify the HTML pages in a Vite build. Development pages are left as they are.
 * @param {{keepComments?: boolean, compact?: boolean}} [options]
 */
export default function bminhtml(options) {
  return {
    name: "bminhtml",
    apply: "build",
    enforce: "post",
    transformIndexHtml: {
      // Run after Vite and other plugins have added their tags.
      order: "post",
      handler: html => minify(html, options),
    },
  };
}
