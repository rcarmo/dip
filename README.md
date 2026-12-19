# pi-durable-tui

`pi-durable-tui` is an experimental fork of [earendil-works/pi](https://github.com/earendil-works/pi). It combines the upstream TUI with the durable SQLite session backend and builds the result as a standalone Bun 1.5 AOT executable.

The fork keeps the upstream editor, commands, model support, extensions, MCP support and RPC mode. This repository focuses on the Bun build, embedded runtime assets and durable session wiring.

## Install

Download the archive for your platform from [Releases](https://github.com/fan56/pi-durable-tui/releases), then run the contained executable:

```bash
tar -xzf pi-durable-tui-<version>-<platform>.tar.gz
./pi-durable-tui-<version>-<platform> --version
```

The executable contains the Bun runtime, QuickJS and Photon WASM, workers, native platform module, themes, assets and export templates. It does not require Node.js, Bun or `node_modules` at runtime.

## Use

```bash
./pi-durable-tui                         # start or create a session
./pi-durable-tui -c                      # continue the newest session for this directory
./pi-durable-tui --list                  # list durable sessions for this directory
./pi-durable-tui --session <id>          # open a durable session
./pi-durable-tui -p "prompt"             # print mode
./pi-durable-tui --mode rpc              # JSON-RPC over stdin/stdout
./pi-durable-tui -e <path>               # load an additional extension
./pi-durable-tui --help
```

Sessions are stored under `~/.pi/agent/experimental/durable-tui-sessions/`. Authentication and other `pi` settings remain under `~/.pi/agent/`.

## Build

Bun 1.5.0 is required.

```bash
bun install --frozen-lockfile --ignore-scripts
make check
make test
make binary
```

Output is written to a project-scoped temporary directory selected by `WORKSPACE_TMP_BASE`, CI temporary-directory variables, or `/workspace/tmp` locally.

The build script hydrates model data in a temporary stage, bundles 2,447 inputs, verifies that the AOT graph has no external imports, and embeds the required WASM, worker, asset and native files. It also runs an isolated smoke test that starts codemode and executes a QuickJS expression.

## Upstream

The TUI, providers, extension system, MCP implementation and durable runtime come from [earendil-works/pi](https://github.com/earendil-works/pi). This fork changes the entry point, build and release path around Bun AOT; upstream remains the source of the core functionality.

## Status

This is experimental software. The supported release artefacts are the standalone binaries attached to GitHub Releases. Known durable-TUI differences are documented in [`packages/coding-agent/src/experimental/durable-tui/README.md`](packages/coding-agent/src/experimental/durable-tui/README.md).

## License

MIT. See [`LICENSE`](LICENSE).
