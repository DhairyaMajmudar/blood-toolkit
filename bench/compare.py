#!/usr/bin/env python3
"""Verify and time six HTML minifiers using each tool's stdin/stdout path."""

import argparse
import shutil
import statistics
import subprocess
import time
from html.parser import HTMLParser
from pathlib import Path


class Markup(HTMLParser):
    def __init__(self, output):
        super().__init__()
        self.events = []
        self.feed(output.decode('utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        self.events.append((tag, sorted(attrs)))

    def handle_endtag(self, tag):
        self.events.append(('/' + tag,))

    def handle_data(self, data):
        self.events.append(('text', data))


def fixture(sections):
    return b''.join(
        f'<section   class=card    data-id={i}><h2>Build {i}</h2>'
        '<p>Completed successfully.</p></section><!-- generated -->'.encode()
        for i in range(sections)
    )


def compare(commands, html):
    expected = Markup(html).events
    sizes = []
    timings = [[] for _ in commands]
    for name, command in commands:
        result = subprocess.run(command, input=html, capture_output=True, check=True)
        if Markup(result.stdout).events != expected:
            raise SystemExit(f'{name} changed parsed tags, attributes, or text.')
        sizes.append(len(result.stdout))

    # Each tool goes first once so startup and scheduler effects are spread across the six runs.
    for offset in range(len(commands)):
        for position in range(len(commands)):
            index = (position + offset) % len(commands)
            start = time.perf_counter()
            subprocess.run(commands[index][1], input=html, stdout=subprocess.DEVNULL,
                           stderr=subprocess.PIPE, check=True)
            timings[index].append((time.perf_counter() - start) * 1000)

    print(f'Input: {len(html):,} bytes')
    print('| Tool | Median (ms) | Range (ms) | Output (bytes) |')
    print('| --- | ---: | ---: | ---: |')
    for (name, _), runs, size in zip(commands, timings, sizes):
        print(f'| {name} | {statistics.median(runs):.1f} | {min(runs):.1f}–{max(runs):.1f} | {size:,} |')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    here = Path(__file__).resolve().parent
    parser.add_argument('binary', nargs='?', type=Path, default=here.parent / 'bminhtml')
    binary = parser.parse_args().binary.resolve()
    if not binary.is_file():
        raise SystemExit(f'Build {binary} with Blood first.')
    for executable in ('minhtml', 'minify', 'node'):
        if shutil.which(executable) is None:
            raise SystemExit(f'Install {executable} on PATH before running the benchmark.')
    if not (here / 'node_modules/htmlnano').is_dir():
        raise SystemExit('Install the Node comparators with npm ci --prefix bench.')

    commands = [
        ('bminhtml', [binary]),
        ('minify-html', ['minhtml', '--keep-closing-tags']),
        ('tdewolff/minify', ['minify', '--type', 'html', '--html-keep-end-tags']),
    ]
    for name in ('html-minifier-terser', '@swc/html', 'htmlnano'):
        commands.append((name, ['node', here / 'node-baseline.mjs', name]))
    for sections in (20, 40_000):
        print(f'\n{sections:,} generated sections')
        compare(commands, fixture(sections))


if __name__ == '__main__':
    main()
