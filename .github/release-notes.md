dip 1.11.0 updates the standalone build to [Earendil Pi 1.11.0](https://github.com/earendil-works/pi/releases/tag/v1.11.0) and adopts its release number. Existing durable SQLite sessions stay in place; use `--continue` or `--resume` to reopen them.

- Declare [decision and image models](https://github.com/earendil-works/pi/blob/v1.11.0/packages/coding-agent/docs/models.md#declare-decision-and-image-models) in `models.json`, or override built-in entries separately. The catalog includes Claude Opus 5.6, Claude Sonnet 5.6 and Gemini Helium.
- Long transcripts render more efficiently. `@` completion inserts plain paths, file tools preserve leading `@` and Unicode spaces, and Markdown links can open local files. Enable **Show link URLs** in `/settings` to see link destinations.
- Session switches retire the previous model runtime, and shutdown waits for any credential writes it already started.

Unpack the archive for your platform and run `dip-1.11.0-<platform>`. The standalone executable requires no separate Bun, Node.js or `node_modules` installation. See the [Pi TUI feature parity map](https://github.com/rcarmo/dip/blob/v1.11.0/docs/tui-parity.md) for CLI and slash-command differences.

The durable-TUI work was started by [@fan56](https://github.com/fan56). The core TUI, providers, MCP support and durable runtime come from [earendil-works/pi](https://github.com/earendil-works/pi).
