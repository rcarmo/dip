dip 0.1.2 fixes the standalone AOT build's extension loading. The executable now embeds the runtime-loaded session, extension-manager, activity-panel and session-guard modules, so fresh installs do not report `ENOENT` errors during startup. The AOT self-test verifies all four extension assets before a build is packaged. It also prevents an in-flight activity-config read from overriding a later `/activity` command, which could make the wrong thinking owner take effect.

This patch keeps the 0.1.1 session picker and release-note work: `--resume`/`-r` opens a searchable durable-session picker, and startup release notes use dip's own changelog with links pinned to the `rcarmo/dip` release tag.

dip is an experimental Bun 1.5 AOT build of the upstream Pi TUI on the durable SQLite session backend. The release contains a single executable and requires no external Node.js, Bun or `node_modules` installation.

The durable-TUI work was started by [@fan56](https://github.com/fan56). The core TUI, providers, MCP support and durable runtime come from [earendil-works/pi](https://github.com/earendil-works/pi).

Unpack the archive for your platform and run the contained executable. The filename is `dip-<version>-<platform>`.
