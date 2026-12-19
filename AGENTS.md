# dip

## Project

dip is a Bun-only fork of the `pi` coding agent. It runs the upstream TUI on the durable SQLite session backend and distributes a Bun 1.5 AOT executable.

The durable-TUI work was started by [@fan56](https://github.com/fan56). Keep that attribution in project and release documentation.

## Toolchain

- Use Bun 1.5.0 only.
- Install with `bun install --frozen-lockfile --ignore-scripts`.
- Use `bun fmt`, `bun lint`, `bun check` and `bun test`.
- Do not introduce Node, npm, npx, Biome or Husky commands into project workflows.
- Keep the lockfile at the repository root as `bun.lock`.

## Commands

- `make check`: prepare a disposable source stage, then run Bun format, lint and type checks.
- `make test`: run the durable-TUI regression suite with Bun's native test runner.
- `make binary`: compile one AOT executable for the host platform.
- `make clean`: remove this project's disposable build state.

## Build artefacts

Put generated model data, build stages, compiler caches, test stages, checksums, archives and binaries under `${WORKSPACE_TMP_BASE}/dip`. Outside an explicit override, use `${RUNNER_TEMP}/dip` or `${TMPDIR}/dip` in CI, `/workspace/tmp/dip` in this environment, then the system temporary directory.

Do not write `dist/`, generated model JSON, `release/`, coverage or compiled executables into the checkout. `node_modules/` is installed dependency state and remains ignored.

## Architecture

- `packages/coding-agent/src/experimental/durable-tui/` is the upstream-derived fork layer.
- `packages/durable/` owns the durable harness and SQLite session storage.
- `packages/coding-agent/src/experimental/durable-tui/bun-entry.ts` is the binary entry point.
- `scripts/build-dip-release.sh` stages source, hydrates model data, audits the bundle, embeds runtime assets and runs `bun build --compile --aot`.
- `--aot-allow-code-from-disk` is intentional. User extensions can load from `~/.pi/agent` or project paths.

## Code rules

- Keep TypeScript syntax erasable and avoid `any` unless a trust boundary requires it.
- Use top-level imports. Do not add dynamic imports without a concrete bundling reason.
- Preserve the experimental session root at `~/.pi/agent/experimental/dip-sessions/` and migrate the older durable-TUI root on first use.
- Comments and commit messages are in English.

## Git

- Stage explicit paths. Never use `git add -A`, `git add .`, `git reset --hard`, `git checkout .`, `git clean -fd` or `git stash`.
- Keep unrelated working-tree changes unstaged.
- Commit format: `{feat,fix,docs}: concise message`.

## Verification

Before reporting completion, run:

1. `make check`
2. `make test`
3. `make binary`
4. Copy the Linux binary into an empty temporary directory and verify `--version`, `--list`, and `--self-test-aot`.
