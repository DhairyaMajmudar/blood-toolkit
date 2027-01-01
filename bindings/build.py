#!/usr/bin/env python3
"""Stage the SDK distributions from one Blood build workspace."""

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
    parser.add_argument("--node-include", type=pathlib.Path, help="also build a native Node.js add-on using these headers")
    parser.add_argument("--output-dir", type=pathlib.Path, default=DIST, help="SDK staging directory")
    parser.add_argument("--js-only", action="store_true", help="stage only the npm and JSR package")
    args = parser.parse_args()

    if not args.js_only and args.jdk is None:
        parser.error("--jdk is required when building the native SDKs")
    if args.node_include is not None and not (args.node_include / "node_api.h").is_file():
        parser.error("--node-include needs a directory containing node_api.h")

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

    if args.js_only and args.node_include is None:
        print(f"JavaScript package staged under {js}")
        return

    system = platform.system()
    if system not in {"Darwin", "Linux"}:
        parser.error("SDK assembly requires a macOS or Linux build host")

    archive = build / "libbminhtml_abi.a"
    run(
        args.blood, "build", "bminhtml_abi", "--release", "--emit", "staticlib",
        "--rt-prefix", "bminhtml_runtime", "--emit-header", build / "bminhtml.h",
        "-o", archive, env={**os.environ, "BLOOD_CPU": "generic"},
    )
    is_macos = system == "Darwin"
    if args.node_include is not None:
        target_platform = "darwin" if is_macos else "linux"
        arch = {"x86_64": "x64", "aarch64": "arm64"}.get(platform.machine(), platform.machine())
        destination = js / "native" / f"bminhtml-{target_platform}-{arch}.node"
        destination.parent.mkdir(parents=True, exist_ok=True)
        run(
            "clang", "-dynamiclib" if is_macos else "-shared",
            "-fPIC", "-O2", "-Wall", "-Wextra", "-Werror",
            "-I", args.node_include.resolve(), "-I", build,
            BINDINGS / "node" / "addon.c", archive, "-o", destination,
            *(["-Wl,-undefined,dynamic_lookup"] if is_macos else ["-pthread", "-ldl", "-lm"]),
        )
    if args.js_only:
        print(f"JavaScript package staged under {js}")
        return

    target_info = run("rustc", "-vV", stdout=subprocess.PIPE, text=True).stdout
    target = next(line.removeprefix("host: ") for line in target_info.splitlines() if line.startswith("host: "))
    arch = target.split("-")[0]
    java_arch = "amd64" if system == "Linux" and arch == "x86_64" else arch
    java_platform = "macos" if is_macos else "linux"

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
