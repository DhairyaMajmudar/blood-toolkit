# Use bminhtml from Go, TypeScript, or Python

Build `bminhtml` using the [README](../README.md), then run that executable as a child process. Pass HTML to stdin and read compacted HTML bytes from stdout. A nonzero exit status means the command failed. Check it before using the output.

The executable must match the host OS and architecture. These calls launch a process per invocation. The Blood library API is available to Blood callers, and the CLI is the supported interface for these other runtimes.

## Go

```go
import (
    "bytes"
    "os"
    "os/exec"
)

func run(input []byte) ([]byte, error) {
    cmd := exec.Command("./bminhtml")
    cmd.Stdin = bytes.NewReader(input)
    cmd.Stderr = os.Stderr
    return cmd.Output()
}
```

## TypeScript on Node.js

```ts
import { spawnSync } from "node:child_process";

function run(input: Uint8Array): Buffer {
  const result = spawnSync("./bminhtml", [], { input, maxBuffer: 64 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.toString());
  return result.stdout;
}
```

The example buffers output up to 64 MiB. Use `spawn` with piped streams when you want to stream larger results.

## Python

```python
from subprocess import run

def transform(data: bytes) -> bytes:
    return run(["./bminhtml"], input=data, capture_output=True, check=True).stdout
```
