# Durable TUI fork layer

This directory contains the small fork layer that runs the upstream `pi` interactive TUI on the durable SQLite session backend. The public product is `dip`.

The original durable-TUI fork was created by [@fan56](https://github.com/fan56). The TUI and provider implementation come from [earendil-works/pi](https://github.com/earendil-works/pi).

## Runtime contract

- `bun-entry.ts` loads Bun runtime setup and calls the fork entry point.
- `main.ts` maps CLI modes and installs the durable `AgentSession` facade.
- `durable-agent-session.ts` connects durable state to the upstream interactive runtime.
- `session-location.ts` stores sessions as one SQLite database and one JSON sidecar per durable session.
- `print-mode-entry.ts` keeps print and RPC modes on the durable backend.
- `extension-picker.ts` and `extensions-manager.ts` apply the extension disable list.
- `discovery-tools.ts` provides durable codemode and tool search through QuickJS.

## State paths

- Sessions: `~/.pi/agent/experimental/dip-sessions/<cwd-hash>/<id>/`
- Extension manifest: `~/.pi/agent/dip-extensions.json`
- Activity settings: `~/.pi/agent/dip-activity.json`
- Update cache: `~/.pi/agent/dip-update-check.json`

Existing `durable-tui-sessions` and the extension manifest are migrated or read on first use.

## Session behaviour

- `/new` creates a new durable session.
- `-c`, `--session`, `/sessions`, `/fork` and `/clone` select or create durable sessions.
- `/resume` imports a stable Pi JSONL session into a new durable session.
- A failed switch restores the previous session and reports the error.
- An interrupted session rebuilds the stable transcript from durable entries on restart.

## Extension and tool mapping

- Existing stable extensions are loaded through the upstream extension runtime.
- MCP tools use the upstream exposure modes: `direct`, `model-only`, `codemode`, `deferred` and `hidden`.
- Codemode runs in QuickJS with the embedded worker and WASM asset.
- The AOT binary includes the upstream virtual modules used by third-party extensions.

## Known differences

The [TUI feature parity map](../../../../../docs/tui-parity.md) compares dip with Pi 1.12.0, including CLI switches and slash commands.

- Durable sessions use a SQLite root conversation rather than stable Pi JSONL history.
- Forks create a new durable session and do not modify the parent session.
- `/tree` forks at the selected location because durable sessions do not expose stable in-place branch truncation.
- Some stable session metadata and per-session counters are not carried into imported sessions.
- The TUI keeps one-line tool audit rows; full tool output remains in the activity panel.

Run the durable-TUI tests with:

```bash
make test
```
