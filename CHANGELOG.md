# Changelog

## 1.12.0

- Updated the Bun workspace packages to [Earendil Pi 1.12.0](https://github.com/earendil-works/pi/releases/tag/v1.12.0). Existing durable SQLite sessions remain available through `--continue` and `--resume`.
- Updated `semver` to 7.8.6 to fix [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6).
- Shell timeouts distinguish a shell that exited from one that ran until the deadline. Code mode receives more shell output without increasing the model's output limit.
- Removed the fixed output cap on durable compaction summaries. The provider budgets the summary as it does for a turn.

## 1.11.0

- Updated to [Earendil Pi 1.11.0](https://github.com/earendil-works/pi/releases/tag/v1.11.0) and aligned dip's version with Pi's. The standalone Bun executable retains dip's durable SQLite sessions, including `--continue` and `--resume`.
- Added `classifier` and `image` model entries and separate override maps in `models.json`. The bundled catalog includes Claude Opus 5.6, Claude Sonnet 5.6 and Gemini Helium.
- The TUI renders long transcripts more efficiently, inserts plain paths from `@` completion and opens existing local files from Markdown links. Enable **Show link URLs** in `/settings` to see link destinations.
- Durable file tools preserve leading `@` and Unicode spaces. Session switches retire the previous model runtime, and shutdown waits for its pending credential writes.

The original durable-TUI work was created by [@fan56](https://github.com/fan56).

## 0.1.2 — 2026-12-19

### Fixed

- The standalone AOT executable now embeds its runtime-loaded session, extension, activity and guard modules. Fresh installs no longer show `ENOENT` errors for `sessions-extension`, `extensions-manager`, `activity-panel` or `session-guard` at startup.
- The AOT self-test now verifies that all four runtime extension assets exist inside the executable before a release is accepted.
- `/activity` commands now supersede an in-flight session-start config read, preventing a stale persisted setting from undoing a user's choice.

### Credits

The original durable-TUI work was created by [@fan56](https://github.com/fan56). The core TUI, providers, extension system, MCP implementation and durable runtime come from [earendil-works/pi](https://github.com/earendil-works/pi).

## 0.1.1 — 2026-12-19

### Added

- `--resume` and `-r` now open a searchable durable-session picker before startup. The picker lists sessions from the current directory and all known directories, skips missing or actively locked databases, supports cancellation and preserves an explicit `--session` selection.

### Changed

- Startup notes and `/changelog` now read dip's root changelog. Relative links point at `rcarmo/dip` and the displayed release tag instead of upstream Pi paths.

### Credits

The original durable-TUI work was created by [@fan56](https://github.com/fan56). The core TUI, providers, extension system, MCP implementation and durable runtime come from [earendil-works/pi](https://github.com/earendil-works/pi).

## 0.1.0 — 2026-12-19

### Added

- First `dip` release: the upstream Pi TUI on the durable SQLite backend, compiled with Bun 1.5 AOT as a standalone executable.
- Native Linux release builds for x64 and arm64 on architecture-specific GitHub Actions runners.
- Embedded QuickJS, Photon WASM, codemode and image workers, runtime assets, native helpers and the Pi extension virtual modules.
- AOT bundle audit and isolated smoke test. The audit rejects external imports and missing assets; the smoke test executes a QuickJS codemode expression.
- State migration from `durable-tui-sessions` and the older durable extension manifest to the `dip-*` paths.

### Changed

- Release command, artefact names, repository links, update checks and session diagnostics use the `dip` identity.
- The project is Bun-only. Node, npm, npx, Biome and Husky are no longer part of its build or release toolchain.
- Root documentation now covers the standalone binary and its build instead of the old research and parity material.

### Credits

The original durable-TUI work was created by [@fan56](https://github.com/fan56). The core TUI, providers, extension system, MCP implementation and durable runtime come from [earendil-works/pi](https://github.com/earendil-works/pi).
