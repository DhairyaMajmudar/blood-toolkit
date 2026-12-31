#!/usr/bin/env python3
"""Stage the SDK distributions or the docs demo from one Blood build workspace."""

import argparse
import base64
import os
import pathlib
import platform
import shutil
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[1]
BINDINGS = ROOT / "bindings"
DIST = ROOT / "dist" / "sdk"


def run(*args, **kwargs):
    return subprocess.run(args, cwd=ROOT, check=True, **kwargs)


def stage(name, output):
    destination = output / name
    shutil.copytree(BINDINGS / name, destination, dirs_exist_ok=True)
    shutil.copy2(ROOT / "LICENSE", destination)
    shutil.copy2(BINDINGS / "README.md", destination)
    return destination


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--blood", default="blood", help="Blood compiler executable")
    parser.add_argument("--wasi-sdk", required=True, type=pathlib.Path)
    parser.add_argument("--jdk", type=pathlib.Path)
    parser.add_argument("--output-dir", type=pathlib.Path, default=DIST, help="SDK staging directory")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--js-only", action="store_true", help="stage only the npm and JSR package")
    mode.add_argument("--docs-demo", action="store_true", help="build only the browser SDK for the docs demo")
    args = parser.parse_args()

    if not (args.js_only or args.docs_demo) and args.jdk is None:
        parser.error("--jdk is required when building the native SDKs")

    output = args.output_dir.resolve()
    build = output / "build"
    build.mkdir(parents=True, exist_ok=True)
    wasm = build / "bminhtml.wasm"
    wasi_bin = args.wasi_sdk.resolve() / "bin"
    run(
        args.blood, "build", "bminhtml_abi", "--release", "--emit", "cdylib",
        "--target", "wasm32-unknown-unknown", "-o", wasm,
        env={**os.environ, "BLOOD_CC": "clang",
             "BLOOD_WASM_LD": str(wasi_bin / "wasm-ld")},
    )
    js = stage("js", output)
    encoded = base64.b64encode(wasm.read_bytes()).decode("ascii")
    (js / "wasm.js").write_text(f'/** @type {{string}} */\nexport default "{encoded}";\n')

    if args.docs_demo:
        demo = ROOT / "docs" / "public" / "demo" / "bminhtml"
        demo.mkdir(parents=True, exist_ok=True)
        for name in ("index.js", "index.d.ts", "wasm.js", "LICENSE"):
            shutil.copy2(js / name, demo)
        print(f"Browser SDK staged under {demo}")
        return
    if args.js_only:
        print(f"JavaScript package staged under {js}")
        return

    system = platform.system()
    if system not in {"Darwin", "Linux"}:
        parser.error("SDK assembly requires a macOS or Linux build host")

    target_info = run("rustc", "-vV", stdout=subprocess.PIPE, text=True).stdout
    target = next(line.removeprefix("host: ") for line in target_info.splitlines() if line.startswith("host: "))
    arch = target.split("-")[0]
    java_arch = "amd64" if system == "Linux" and arch == "x86_64" else arch
    java_platform = "macos" if system == "Darwin" else "linux"

    archive = build / "libbminhtml_abi.a"
    run(
        args.blood, "build", "bminhtml_abi", "--release", "--emit", "staticlib",
        "--rt-prefix", "bminhtml_runtime", "--emit-header", build / "bminhtml.h",
        "-o", archive, env={**os.environ, "BLOOD_CPU": "generic"},
    )
    rust = stage("rust", output)
    native = rust / "native" / target
    native.mkdir(parents=True, exist_ok=True)
    shutil.copy2(archive, native)

    java = stage("java", output)
    jdk_include = args.jdk.resolve() / "include"
    jni_os = system.lower()
    resources = java / "src" / "main" / "resources"
    native = resources / "native" / f"{java_platform}-{java_arch}"
    native.mkdir(parents=True, exist_ok=True)
    shutil.copy2(ROOT / "LICENSE", resources / "LICENSE")
    is_macos = system == "Darwin"
    run(
        "clang", "-dynamiclib" if is_macos else "-shared", "-fPIC",
        "-O2", "-Wall", "-Wextra", "-Werror",
        "-I", jdk_include, "-I", jdk_include / jni_os, "-I", build,
        java / "jni.c", archive, "-o",
        native / ("libbminhtml_jni.dylib" if is_macos else "libbminhtml_jni.so"),
        *([] if is_macos else ["-pthread", "-ldl", "-lm", "-Wl,-z,defs"]),
    )
    print(f"SDK projects staged under {output}")


if __name__ == "__main__":
    main()
