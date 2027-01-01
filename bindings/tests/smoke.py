#!/usr/bin/env python3
"""Build fresh SDK packages and exercise them in isolated consumers."""

import argparse
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

TESTS = pathlib.Path(__file__).resolve().parent
BINDINGS = TESTS.parent


def run(*args, cwd, **kwargs):
    return subprocess.run(args, cwd=cwd, check=True, **kwargs)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--blood", default="blood", help="Blood compiler executable")
    parser.add_argument("--wasi-sdk", type=pathlib.Path, required=True)
    parser.add_argument("--jdk", type=pathlib.Path, required=True)
    parser.add_argument("--node-include", type=pathlib.Path,
                        default=pathlib.Path(shutil.which("node")).resolve().parents[1] / "include" / "node")
    args = parser.parse_args()
    jdk = args.jdk.resolve()

    with tempfile.TemporaryDirectory(prefix="bminhtml-sdk-") as temp:
        work = pathlib.Path(temp)
        packages = work / "sdk"
        run(sys.executable, BINDINGS / "build.py", "--blood", args.blood,
            "--wasi-sdk", args.wasi_sdk.resolve(), "--jdk", jdk,
            "--node-include", args.node_include.resolve(), "--output-dir", packages,
            cwd=BINDINGS.parent)

        js = packages / "js"
        manifest = run("npm", "pack", "--json", "--pack-destination", packages, cwd=js,
                       stdout=subprocess.PIPE, text=True)
        npm_package = packages / json.loads(manifest.stdout)[0]["filename"]
        run("deno", "publish", "--dry-run", "--allow-dirty", cwd=js)

        rust_target = work / "cargo-target"
        run("cargo", "package", "--offline", "--allow-dirty", "--target-dir", rust_target,
            cwd=packages / "rust")
        archive, = (rust_target / "package").glob("*.crate")
        crate = archive.with_suffix("")

        java_project = packages / "java"
        run("mvn", "-B", "-q", "package", cwd=java_project, env={**os.environ, "JAVA_HOME": str(jdk)})
        jar, = (java_project / "target").glob("*.jar")

        consumer = work / "consumer"
        consumer.mkdir()
        (consumer / "package.json").write_text('{"private":true}\n')
        shutil.copy2(TESTS / "smoke.mjs", consumer)
        shutil.copy2(TESTS / "cross-realm.mjs", consumer)
        shutil.copy2(TESTS / "native-node.mjs", consumer)
        shutil.copy2(TESTS / "folders.mjs", consumer)
        shutil.copy2(TESTS / "check.mjs", consumer)
        run("npm", "install", "--no-audit", "--no-fund", npm_package, cwd=consumer)
        run("node", "smoke.mjs", cwd=consumer)
        run("node", "cross-realm.mjs", cwd=consumer)
        run("node", "native-node.mjs", cwd=consumer)
        run("node", "folders.mjs", cwd=consumer)
        run("node", "check.mjs", cwd=consumer)
        run("npm", "install", "--no-audit", "--no-fund", "parse5@8", cwd=consumer)
        run("node", "check.mjs", "--parse5", cwd=consumer)
        command = ("npm", "exec", "--offline", "--", "bminhtml")
        cli = run(*command, cwd=consumer, input=b"<b   class=tag>Hi</b><!-- note --><i>\xff</i>",
                  capture_output=True)
        assert cli.stdout == b"<b class=tag>Hi</b><i>\xff</i>", cli.stdout
        comments = run(*command, "--keep-comments", cwd=consumer,
                       input=b"<!-- note --><b   class=tag>Hi</b>", capture_output=True)
        assert comments.stdout == b"<!-- note --><b class=tag>Hi</b>", comments.stdout
        large_text = b"x" * (1024 * 1024)
        piped = run(*command, cwd=consumer, input=b"<b   class=tag>" + large_text + b"</b>",
                    capture_output=True, timeout=30)
        assert piped.stdout == b"<b class=tag>" + large_text + b"</b>"
        help_text = run(*command, "--help", cwd=consumer, capture_output=True)
        assert help_text.stdout.startswith(b"Usage: bminhtml "), help_text.stdout
        version = run(*command, "--version", cwd=consumer, capture_output=True, text=True)
        assert version.stdout.strip() == json.loads((js / "package.json").read_text())["version"]
        native, = (consumer / "node_modules/bminhtml/native").glob("*.node")
        native.unlink()
        run("node", "native-node.mjs", "--fallback", cwd=consumer)
        deno_config = {"imports": {"bminhtml": (js / "index.js").as_uri()}}
        (consumer / "deno.json").write_text(json.dumps(deno_config))
        run("deno", "run", "--check", "--no-prompt", "smoke.mjs", cwd=consumer)

        (consumer / "Cargo.toml").write_text(
            '[package]\nname = "smoke"\nversion = "0.1.0"\nedition = "2021"\n'
            f'[dependencies]\nbminhtml = {{ path = {json.dumps(str(crate))} }}\n'
        )
        (consumer / "src").mkdir()
        shutil.copy2(TESTS / "main.rs", consumer / "src")
        run("cargo", "run", "--offline", "--release", cwd=consumer)

        run(jdk / "bin" / "java", "-ea", "--enable-native-access=ALL-UNNAMED", "-cp", jar,
            TESTS / "Smoke.java", cwd=consumer)

    print("npm, Deno, Cargo, and Maven SDK imports passed")


if __name__ == "__main__":
    main()
