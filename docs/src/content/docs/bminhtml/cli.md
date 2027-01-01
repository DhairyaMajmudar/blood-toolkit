---
title: Command-line interface
description: Run bminhtml from npm and look up CLI usage, options, and exit codes.
---

The [bminhtml CLI on npm](https://www.npmjs.com/package/bminhtml) requires Node.js 18 or later.

## Usage

Run the CLI directly with npm.

```sh
npx bminhtml < page.html > page.min.html
```

bminhtml reads up to 64 MiB of HTML from standard input and writes the minified HTML to standard output. Use a separate output file, since the shell opens it for writing before bminhtml reads the input.

### In a project build

Install bminhtml as a development dependency for use in a build.

```sh
npm install --save-dev bminhtml
npm exec -- bminhtml < page.html > page.min.html
```

You can also call `bminhtml` by name inside an npm script.

### From any directory

Install the command globally to put it on your PATH.

```sh
npm install --global bminhtml
bminhtml < page.html > page.min.html
```

## Options

| Option | Description |
| --- | --- |
| `-h`, `--help` | Show command usage and available options. |
| `-v`, `--version` | Print the installed version. |
| `--compact` | Enable extra shortening, including removing quotes around safe attribute values. |
| `--keep-comments` | Preserve every HTML comment. Available from 0.1.1. |

## Preserve HTML comments

bminhtml keeps WordPress block markers and Knockout bindings by default. Use `--keep-comments` if your build depends on other comments.

```sh
npx bminhtml --keep-comments < page.html > page.min.html
```

## Exit codes

Errors go to standard error.

| Code | Meaning |
| --- | --- |
| `0` | Success. |
| `1` | The command failed while reading, minifying, or writing HTML. This includes inputs over 64 MiB. |
| `2` | Invalid command-line arguments. |
