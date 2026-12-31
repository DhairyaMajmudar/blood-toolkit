#!/usr/bin/env python3
"""Exercise the SDKs in isolated consumers after running the package builds."""

import argparse
import json
import pathlib
import shutil
import subprocess
import tempfile

TESTS = pathlib.Path(__file__).resolve().parent
DIST = TESTS.parents[1] / "dist" / "sdk"


def run(*args, cwd):
    subprocess.run(args, cwd=cwd, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--jdk", type=pathlib.Path, required=True)
    args = parser.parse_args()

    with tempfile.TemporaryDirectory(prefix="bminhtml-sdk-") as temp:
        consumer = pathlib.Path(temp)
        (consumer / "package.json").write_text('{"private":true}\n')
        shutil.copy2(TESTS / "smoke.mjs", consumer)
        run("npm", "install", "--no-audit", "--no-fund", DIST / "bminhtml-0.1.0.tgz", cwd=consumer)
        run("node", "smoke.mjs", cwd=consumer)
        deno_config = {"imports": {"bminhtml": (DIST / "js" / "index.js").as_uri()}}
        (consumer / "deno.json").write_text(json.dumps(deno_config))
        run("deno", "run", "--check", "--no-prompt", "smoke.mjs", cwd=consumer)

        crate = DIST / "rust" / "target" / "package" / "bminhtml-0.1.0"
        (consumer / "Cargo.toml").write_text(
            '[package]\nname = "smoke"\nversion = "0.1.0"\nedition = "2021"\n'
            f'[dependencies]\nbminhtml = {{ path = {json.dumps(str(crate))} }}\n'
        )
        (consumer / "src").mkdir()
        shutil.copy2(TESTS / "main.rs", consumer / "src")
        run("cargo", "run", "--offline", "--release", cwd=consumer)

        java = args.jdk.resolve() / "bin" / "java"
        jar = DIST / "java" / "target" / "bminhtml-0.1.0.jar"
        run(java, "-ea", "--enable-native-access=ALL-UNNAMED", "-cp", jar, TESTS / "Smoke.java", cwd=consumer)

    print("npm, Deno, Cargo, and Maven SDK imports passed")


if __name__ == "__main__":
    main()
