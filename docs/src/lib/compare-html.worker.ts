export type ComparisonOptions = {
  keep_comments: boolean;
  keep_closing_tags: boolean;
  minify_css: boolean;
  minify_js: boolean;
};

export type ComparisonRequest = {
  input: Uint8Array;
  sdk: string;
  compactBlood: boolean;
  options: ComparisonOptions;
};

type Result = {
  output: string;
  bytes: number;
  gzipBytes: number | null;
  milliseconds: number;
};

export type ComparisonResponse =
  | { blood: Result; upstream: Result; identical: boolean }
  | { error: string };

async function gzipSize(bytes: Uint8Array<ArrayBuffer>) {
  if (typeof CompressionStream === 'undefined') return null;
  const compressed = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  return (await new Response(compressed).arrayBuffer()).byteLength;
}

function measure(run: () => Uint8Array<ArrayBuffer>) {
  let output = run();
  const timings: number[] = [];
  for (let attempt = 0; attempt < 3; attempt++) {
    const start = performance.now();
    output = run();
    timings.push(performance.now() - start);
  }
  return { output, milliseconds: timings.sort((left, right) => left - right)[1] };
}

self.addEventListener('message', async ({ data }: MessageEvent<ComparisonRequest>) => {
  try {
    const { minify } = await import('@minify-html/wasm');
    const { minifyBytes }: {
      minifyBytes: (input: Uint8Array, options: { keepComments: boolean; compact: boolean }) => Uint8Array<ArrayBuffer>;
    } =
      await import(/* @vite-ignore */ data.sdk);
    const upstream = measure(() => minify(data.input, data.options) as Uint8Array<ArrayBuffer>);
    const bloodOptions = { keepComments: data.options.keep_comments, compact: data.compactBlood };
    const blood = measure(() => minifyBytes(data.input, bloodOptions));
    const identical = upstream.output.length === blood.output.length
      && upstream.output.every((byte, index) => byte === blood.output[index]);
    const decoder = new TextDecoder('utf-8', { ignoreBOM: true });
    const result = async ({ output, milliseconds }: ReturnType<typeof measure>): Promise<Result> => ({
      output: decoder.decode(output),
      bytes: output.length,
      gzipBytes: await gzipSize(output),
      milliseconds,
    });
    const response: ComparisonResponse = {
      blood: await result(blood),
      upstream: await result(upstream),
      identical,
    };
    self.postMessage(response);
  } catch {
    self.postMessage({ error: 'The minifiers could not complete this comparison. Try a smaller HTML sample.' } satisfies ComparisonResponse);
  }
});
