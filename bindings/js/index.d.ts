export interface MinifyOptions {
  /** Preserve all HTML comments. Defaults to false. */
  keepComments?: boolean;
  /** Collapse text whitespace and remove optional attribute quotes. Use for HTML with normal whitespace collapsing. Defaults to false. */
  compact?: boolean;
}

/** Initialize the WebAssembly fallback ahead of the first call, if needed. */
export function init(): void;
/** Minify raw HTML bytes. The returned bytes have their own storage. */
export function minifyBytes(input: Uint8Array, options?: MinifyOptions): Uint8Array;
/** Minify an HTML string as UTF-8. */
export function minify(input: string, options?: MinifyOptions): string;
/** Byte offset where minification stops and the rest is copied as-is. Equals the input length if it reaches the end. */
export function stoppedAt(input: Uint8Array): number;
