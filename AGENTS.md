# pi-durable-tui

## Project

`pi-durable-tui` is a Bun-only fork of the `pi` coding agent. It runs the stable TUI on the durable SQLite session backend and distributes a Bun 1.5 AOT executable.

## Toolchain

- Use Bun `1.5.0` only.
- Install with `bun install --frozen-lockfile --ignore-scripts`.
- Use `bun fmt` for formatting, `bun lint` for linting, `bun check` for type checking, and `bun test` for tests.
- Do not introduce `node`, `npm`, `npx`, Biome, Husky, or another package manager into commands or workflows.
- Keep the lockfile at the repository root as `bun.lock`.

## Commands

- `make check`: prepare a disposable source stage, then run Bun format, lint, and type checks.
- `make test`: run the durable-tui tests with Bun's native test runner.
- `make binary`: compile one AOT executable for the host platform.
- `make clean`: remove this project's disposable build state.

## Build artifacts

All generated model data, build stages, compiler caches, test stages, checksums, archives, and binaries must stay under:

- `${WORKSPACE_TMP_BASE}/pi-durable-tui` when set;
- `${RUNNER_TEMP}/pi-durable-tui` or `${TMPDIR}/pi-durable-tui` in CI;
- `/workspace/tmp/pi-durable-tui` for this environment;
- the system temporary directory as the final fallback.

Do not write `dist/`, generated model JSON, `release/`, coverage, or compiled executables into the checkout. `node_modules/` is installed dependency state, not a deliverable, and remains ignored.

## Architecture

- `packages/coding-agent/src/experimental/durable-tui/` is the fork layer.
- `packages/durable/` owns the durable harness and SQLite session storage.
- `packages/coding-agent/src/experimental/durable-tui/bun-entry.ts` is the binary entry point.
- `scripts/build-durable-tui-release.sh` stages source, hydrates model data, prebundles with Bun, embeds runtime assets, and runs `bun build --compile --aot`.
- `--aot-allow-code-from-disk` is intentional: user extensions may still be loaded from `~/.pi/agent` or project paths.

## Code rules

- Keep TypeScript syntax erasable and avoid `any` unless a trust boundary requires it.
- Use top-level imports. Do not add dynamic imports or dynamic type imports without a concrete bundling reason.
- Do not read or mutate user session/config data outside documented durable-tui locations.
- Preserve the experimental session root at `~/.pi/agent/experimental/durable-tui-sessions/`.
- Comments and commit messages are in English; user-facing README prose may be Chinese.

## Git

- Commit only files changed for the current task.
- Stage explicit paths. Never use `git add -A`, `git add .`, `git reset --hard`, `git checkout .`, `git clean -fd`, or `git stash`.
- Commit format: `{feat,fix,docs}: concise message`.

## Verification

Before reporting completion, run and record:

1. `make check`
2. `make test`
3. `make binary`
4. Copy the Linux binary into an otherwise empty temporary directory and verify `--version`, `--help`, and `--list`.
