import { readFileSync } from 'node:fs';

const tool = process.argv[2];
const input = readFileSync(0);
let output;

switch (tool) {
  case 'html-minifier-terser': {
    const { minify } = await import('html-minifier-terser');
    output = await minify(input.toString('utf8'), {
      removeComments: true,
      removeAttributeQuotes: true,
    });
    break;
  }
  case '@swc/html': {
    const { minifyFragmentSync } = await import('@swc/html');
    const result = minifyFragmentSync(input, {
      collapseWhitespaces: 'none',
      minifyCss: false,
      minifyJs: false,
      minifyJson: false,
      removeComments: true,
      tagOmission: false,
      quotes: false,
    });
    if (result.errors?.length) throw new Error(JSON.stringify(result.errors));
    output = result.code;
    break;
  }
  case 'htmlnano': {
    const { minify } = await import('htmlnano');
    output = await minify(input.toString('utf8'), {
      preset: {},
      skipConfigLoading: true,
      removeComments: true,
      removeAttributeQuotes: true,
    });
    break;
  }
  default:
    throw new Error(`Unknown baseline ${tool}`);
}

process.stdout.write(output);
