dip 1.12.0 ships [Earendil Pi 1.12.0](https://github.com/earendil-works/pi/releases/tag/v1.12.0) as a standalone Bun executable. Existing durable SQLite sessions stay in place; use `--continue` or `--resume` to reopen them.

- Updated `semver` to 7.8.6 to fix a [version-range parsing denial of service](https://github.com/advisories/GHSA-rfgr-cjwv-66j6).
- Shell timeouts now report the shell's exit code and run time if it exited before the deadline while a background process kept its output open.
- Code mode can read up to 1 MiB of shell output by default. The model still sees the same capped output tail.
- Durable compaction leaves the summary's output budget to the provider, avoiding the previous cap that could cut off summaries at high thinking levels.

Unpack the Linux x64 or arm64 archive and run `./dip-1.12.0-<platform>`. See the [TUI feature parity map](https://github.com/rcarmo/dip/blob/v1.12.0/docs/tui-parity.md) for CLI and slash-command differences.

The durable-TUI work was started by [@fan56](https://github.com/fan56). The core TUI, providers, MCP support and durable runtime come from [earendil-works/pi](https://github.com/earendil-works/pi).
