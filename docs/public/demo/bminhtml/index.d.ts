export interface MinifyOptions {
  /** Preserve all HTML comments. Defaults to false. */
  keepComments?: boolean;
}

/** Initialize WebAssembly ahead of the first call, if desired. */
export function init(): void;
/** Minify raw HTML bytes. The returned bytes have their own storage. */
export function minifyBytes(input: Uint8Array, options?: MinifyOptions): Uint8Array;
/** Minify an HTML string as UTF-8. */
export function minify(input: string, options?: MinifyOptions): string;
