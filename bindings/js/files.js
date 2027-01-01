import { randomUUID } from "node:crypto";
import { readdir, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { minifyBytes } from "bminhtml";

/** List HTML files under a folder. Links, dot names, and node_modules are skipped. */
async function* htmlFiles(folder) {
  const entries = await readdir(folder, { withFileTypes: true });
  entries.sort((a, b) => (a.name < b.name ? -1 : 1));
  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    const path = join(folder, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.isFile() && /\.html?$/i.test(entry.name)) yield path;
  }
}

/** Replace a file in one step so an interrupted run cannot leave half a page. */
async function replaceFile(path, bytes, mode) {
  const temporary = join(dirname(path), `.${basename(path)}.${randomUUID()}.tmp`);
  try {
    await writeFile(temporary, bytes, { flag: "wx", mode });
    await rename(temporary, path);
  } catch (error) {
    await rm(temporary, { force: true });
    throw error;
  }
}

/**
 * Resolve files and folders to HTML files, each listed once.
 * @param {string[]} paths
 * @returns {Promise<Map<string, string>>} real path to the path to show
 */
export async function findFiles(paths) {
  const targets = new Map();
  for (const path of paths) {
    if ((await stat(path)).isDirectory()) {
      for await (const file of htmlFiles(path)) targets.set(await realpath(file), file);
    } else {
      targets.set(await realpath(path), path);
    }
  }
  return targets;
}

/**
 * Minify HTML files in place. Folders are searched for .html and .htm files.
 * @param {string[]} paths
 * @param {{keepComments?: boolean, compact?: boolean}} [options]
 * @returns {Promise<{files: number, before: number, after: number}>}
 */
export async function minifyFiles(paths, options) {
  const targets = await findFiles(paths);
  const total = { files: 0, before: 0, after: 0 };
  for (const [target, path] of targets) {
    try {
      const input = await readFile(target);
      const output = minifyBytes(input, options);
      if (!input.equals(output)) await replaceFile(target, output, (await stat(target)).mode);
      total.files += 1;
      total.before += input.length;
      total.after += output.length;
    } catch (error) {
      throw new Error(`${path}: ${error.message}`, { cause: error });
    }
  }
  return total;
}
