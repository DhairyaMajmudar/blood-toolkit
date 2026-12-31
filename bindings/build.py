#!/usr/bin/env python3
"""Stage the four SDK distributions from one Blood build workspace."""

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


def stage(name):
    destination = DIST / name
    shutil.copytree(BINDINGS / name, destination, dirs_exist_ok=True)
    shutil.copy2(ROOT / "LICENSE", destination)
    shutil.copy2(BINDINGS / "README.md", destination)
    return destination


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--blood", default="blood", help="Blood compiler executable")
    parser.add_argument("--wasi-sdk", required=True, type=pathlib.Path)
    parser.add_argument("--jdk", required=True, type=pathlib.Path)
    args = parser.parse_args()

    system = platform.system()
    if system not in {"Darwin", "Linux"}:
        parser.error("SDK assembly requires a macOS or Linux build host")

    target_info = run("rustc", "-vV", stdout=subprocess.PIPE, text=True).stdout
    target = next(line.removeprefix("host: ") for line in target_info.splitlines() if line.startswith("host: "))
    arch = target.split("-")[0]
    java_arch = "amd64" if system == "Linux" and arch == "x86_64" else arch
    java_platform = "macos" if system == "Darwin" else "linux"

    build = DIST / "build"
    build.mkdir(parents=True, exist_ok=True)
    wasm = build / "bminhtml.wasm"
    wasi_bin = args.wasi_sdk.resolve() / "bin"
    run(
        args.blood, "build", "bminhtml_abi", "--release", "--emit", "cdylib",
        "--target", "wasm32-unknown-unknown", "-o", wasm,
        env={**os.environ, "BLOOD_CC": "clang",
             "BLOOD_WASM_LD": str(wasi_bin / "wasm-ld")},
    )
    js = stage("js")
    encoded = base64.b64encode(wasm.read_bytes()).decode("ascii")
    (js / "wasm.js").write_text(f'/** @type {{string}} */\nexport default "{encoded}";\n')

    archive = build / "libbminhtml_abi.a"
    run(
        args.blood, "build", "bminhtml_abi", "--release", "--emit", "staticlib",
        "--rt-prefix", "bminhtml_runtime", "--emit-header", build / "bminhtml.h",
        "-o", archive, env={**os.environ, "BLOOD_CPU": "generic"},
    )
    rust = stage("rust")
    native = rust / "native" / target
    native.mkdir(parents=True, exist_ok=True)
    shutil.copy2(archive, native)

    java = stage("java")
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
    print(f"SDK projects staged under {DIST}")


if __name__ == "__main__":
    main()
