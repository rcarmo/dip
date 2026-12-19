#!/usr/bin/env bash
# Prepare a source-only checkout under the project tmp tree and hydrate ignored
# model data there. The working checkout remains free of build output.

set -euo pipefail

cd "$(dirname "$0")/.."

required_bun_version="1.5.0"
bun_bin="${BUN_BIN:-bun}"
if [[ "$($bun_bin --version)" != "$required_bun_version" ]]; then
	echo "Bun $required_bun_version is required" >&2
	exit 1
fi

project_tmp_base() {
	if [[ -n "${WORKSPACE_TMP_BASE:-}" ]]; then
		printf '%s\n' "$WORKSPACE_TMP_BASE"
	elif [[ -n "${CI:-}" && "${CI:-}" != "0" && "${CI:-}" != "false" ]]; then
		printf '%s\n' "${RUNNER_TEMP:-${TMPDIR:-/tmp}}"
	elif [[ -d /workspace/tmp && -w /workspace/tmp ]]; then
		printf '%s\n' /workspace/tmp
	else
		printf '%s\n' "${TMPDIR:-/tmp}"
	fi
}

project_tmp="$(project_tmp_base)/pi-durable-tui"
stage="${1:-$project_tmp/stage/source}"
if [[ "$stage" != /* ]]; then
	stage="$project_tmp/$stage"
fi
case "$stage" in
	"$project_tmp"|"$project_tmp"/*) ;;
	*)
		echo "Stage must stay under $project_tmp: $stage" >&2
		exit 1
		;;
esac

if [[ ! -d node_modules ]]; then
	echo "node_modules is missing; install dependencies before preparing a stage" >&2
	exit 1
fi

rm -rf "$stage"
mkdir -p "$stage" "$project_tmp/cache/bun" "$project_tmp/stage/tmp"
tar --exclude=.git --exclude=node_modules --exclude='*/dist' --exclude=release \
	-cf - . | tar -xf - -C "$stage"
ln -s "$(pwd)/node_modules" "$stage/node_modules"

export TMPDIR="$project_tmp/stage/tmp"
export BUN_INSTALL_CACHE_DIR="$project_tmp/cache/bun"
(
	cd "$stage"
	"$bun_bin" packages/ai/catalog/generate.ts --strict --data-only
)

printf '%s\n' "$stage"
