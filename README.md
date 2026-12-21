# dip

<p align="center">
  <img src="assets/dip.svg" alt="dip pixel logo" width="280" height="200">
</p>

`dip` is an experimental Bun 1.5 AOT build of the [earendil-works/pi](https://github.com/earendil-works/pi) TUI on its durable SQLite session backend. It packages the application as one standalone executable and follows Pi's release number.

The name comes from holiday cheer: eggnog on the table, hot chocolate nearby and things ready for dipping. The original durable-TUI fork and much of its session work were created by [@fan56](https://github.com/fan56). This repository preserves that work, adds a shorter name, and fixes the AOT build: it embeds QuickJS, Photon, workers and native helpers, audits the bundle for external imports, and verifies codemode in an isolated executable before release.

## Install

Download the archive for your platform from [Releases](https://github.com/rcarmo/dip/releases), then run the contained executable:

```bash
tar -xzf dip-<version>-<platform>.tar.gz
./dip-<version>-<platform> --version
```

The executable contains the Bun runtime, QuickJS and Photon WASM, workers, the native platform module, themes, assets and export templates. It does not require Node.js, Bun or `node_modules` at runtime.

## Use

```bash
./dip                         # start or create a session
./dip -c                      # continue the newest session for this directory
./dip -r                      # choose a durable session in the interactive picker
./dip --list                  # list durable sessions for this directory
./dip --session <id>          # open a durable session
./dip -p "prompt"             # print mode
./dip --mode rpc              # JSON-RPC over stdin/stdout
./dip -e <path>               # load an additional extension
./dip --help
```

Sessions are stored under `~/.pi/agent/experimental/dip-sessions/`. Authentication and other `pi` settings remain under `~/.pi/agent/`.

Pi 1.11.0 adds [decision and image models](https://github.com/earendil-works/pi/blob/v1.11.0/packages/coding-agent/docs/models.md#declare-decision-and-image-models) to `models.json`. Set `type` to `classifier` or `image` on the model entry; use `classifierModelOverrides` and `imageModelOverrides` to change built-in entries. In the TUI, `/settings` → **Show link URLs** displays the destinations of Markdown links next to their labels.

## Build

Bun 1.5.0 is required.

```bash
bun install --frozen-lockfile --ignore-scripts
make check
make test
make binary
```

Build output goes to a project-scoped temporary directory selected by `WORKSPACE_TMP_BASE`, CI temporary-directory variables, or `/workspace/tmp` locally.

The build script verifies that the AOT bundle has no external imports and embeds the required WASM, workers, assets and native files. An isolated smoke test starts codemode and executes a QuickJS expression.

## Upstream

The TUI, providers, extension system, MCP implementation and durable runtime come from [earendil-works/pi](https://github.com/earendil-works/pi). This fork changes the entry point, build and release path around Bun AOT.

## Status

This is experimental software. The supported release artefacts are the standalone binaries attached to GitHub Releases. See the [Pi TUI feature parity map](docs/tui-parity.md) for supported switches, slash commands and differences. The [durable-TUI notes](packages/coding-agent/src/experimental/durable-tui/README.md) describe the session architecture.

## License

MIT. See [`LICENSE`](LICENSE).
