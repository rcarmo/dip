dip 0.1.1 adds `--resume`/`-r`, with a searchable picker for durable sessions from the current directory or across all recorded projects. It skips missing or actively locked session databases and leaves `--session` in control when both forms are supplied.

Startup release notes and `/changelog` now use dip's own changelog and rewrite relative links to the matching `rcarmo/dip` release tag. The standalone executable also embeds its runtime-loaded session, extension, activity and guard modules, avoiding the missing-extension warnings seen in the first 0.1.1 build.

dip is an experimental Bun 1.5 AOT build of the upstream Pi TUI on the durable SQLite session backend. The release contains a single executable and requires no external Node.js, Bun or `node_modules` installation.

The durable-TUI work was started by [@fan56](https://github.com/fan56). The core TUI, providers, MCP support and durable runtime come from [earendil-works/pi](https://github.com/earendil-works/pi).

Unpack the archive for your platform and run the contained executable. The filename is `dip-<version>-<platform>`.
