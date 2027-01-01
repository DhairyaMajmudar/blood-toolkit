---
title: Command-line interface
description: Run bminhtml from npm and look up CLI usage, options, and exit codes.
---

The [bminhtml CLI on npm](https://www.npmjs.com/package/bminhtml) requires Node.js 18 or later and npm. The same commands work with the native add-on or the WebAssembly fallback. See [runtime support](/bminhtml/interop/#nodejs-and-typescript) for details.

## Usage

### In a project build

From your project root, install bminhtml as a development dependency and check the installed version.

```sh
npm install --save-dev bminhtml
npx bminhtml --version
```

Use `npx bminhtml` from your terminal. Inside an npm script, call `bminhtml` directly.

### Try it once

Run the command without adding bminhtml to your project. If npm prompts you, confirm the package download.

```sh
npx bminhtml < page.html > page.min.html
```

### From any directory

Install globally if you want the `bminhtml` command on your PATH.

```sh
npm install --global bminhtml
bminhtml --version
```

Once installed globally, use `bminhtml` in place of `npx bminhtml` in the examples.

## Minify an HTML file

From your project folder, replace `page.html` with the path to your HTML file and choose an output filename.

```sh
npx bminhtml < page.html > page.min.html
```

On Windows PowerShell, run the redirection through Command Prompt.

```powershell
cmd.exe /d /c 'npx bminhtml < page.html > page.min.html'
```

The CLI reads up to 64 MiB from standard input and writes the minified HTML to standard output. Open `page.min.html` to see the result. Use a different output file so the shell does not overwrite your input before bminhtml reads it.

## Minify a folder

Versions after 0.2.0 accept files and folders. Point bminhtml at your build output to minify every `.html` and `.htm` file in it, including subfolders.

```sh
npx bminhtml --compact dist/
```

This rewrites the files in place, so run it on generated output and not on your source files. It prints the number of files and the total size before and after. Each file is replaced in one step. Files that are already minified are left alone.

Inside folders, bminhtml skips links, `node_modules`, and names that start with a dot. If a file fails, it stops and names the file. Files it finished before that stay minified.

## Options

| Option | Description |
| --- | --- |
| `-h`, `--help` | Show command usage and available options. |
| `-v`, `--version` | Print the installed version. |
| `--compact` | Collapse extra text whitespace and remove quotes that HTML does not require. |
| `--keep-comments` | Preserve every HTML comment. Available from 0.1.1. |

To opt in to compact mode, pass the flag before redirecting the file.

```sh
npx bminhtml --compact < page.html > page.min.html
```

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
| `1` | The command failed while reading, minifying, or writing HTML. This includes inputs over 64 MiB and paths it cannot read. |
| `2` | Invalid command-line arguments. |
