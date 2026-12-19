#!/usr/bin/env bash
# Fork layer: build dip as one Bun 1.5 AOT executable.
#
# Build intermediates and release output stay under the project-scoped tmp tree:
#   /workspace/tmp/dip/ (or the portable WORKSPACE_TMP_BASE fallback).
#
# Usage:
#   ./scripts/build-dip-release.sh [--out <dir>] [--platform <name>]
#
# Options:
#   --out <dir>        Output directory under the project tmp tree (default: release/)
#   --platform <name>  darwin-arm64 | darwin-x64 | linux-x64 | linux-arm64
#                      (default: the host platform)
#
# Output:
#   dip-<version>-<platform>
#   dip-<version>-<platform>.sha256
#   dip-<version>-<platform>.tar.gz
#   dip-<version>-<platform>.tar.gz.sha256

set -euo pipefail

cd "$(dirname "$0")/.."

required_bun_version="1.5.0"
bun_bin="${BUN_BIN:-bun}"
actual_bun_version="$($bun_bin --version)"
if [[ "$actual_bun_version" != "$required_bun_version" ]]; then
	echo "Bun $required_bun_version is required; found $actual_bun_version" >&2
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

project_tmp="$(project_tmp_base)/dip"
default_output_dir="$project_tmp/release"
output_dir="$default_output_dir"
platform=""

while [[ $# -gt 0 ]]; do
	case $1 in
		--out)
			output_dir="$2"
			shift 2
			;;
		--platform)
			platform="$2"
			shift 2
			;;
		*)
			echo "Unknown option: $1" >&2
			exit 1
			;;
	esac
done

if [[ "$output_dir" != /* ]]; then
	output_dir="$project_tmp/$output_dir"
fi
case "$output_dir" in
	"$project_tmp"|"$project_tmp"/*) ;;
	*)
		echo "Build output must stay under $project_tmp: $output_dir" >&2
		exit 1
		;;
esac

case "$(uname -s)-$(uname -m)" in
	Darwin-arm64) host_platform="darwin-arm64" ;;
	Darwin-x86_64) host_platform="darwin-x64" ;;
	Linux-x86_64) host_platform="linux-x64" ;;
	Linux-aarch64) host_platform="linux-arm64" ;;
	*)
		echo "Unsupported host: $(uname -s)-$(uname -m)" >&2
		exit 1
		;;
esac
platform="${platform:-$host_platform}"
case "$platform" in
	darwin-arm64) bun_target="bun-darwin-arm64" ;;
	darwin-x64) bun_target="bun-darwin-x64-baseline" ;;
	linux-x64) bun_target="bun-linux-x64-baseline" ;;
	linux-arm64) bun_target="bun-linux-arm64" ;;
	*)
		echo "Invalid platform: $platform" >&2
		exit 1
		;;
esac

if [[ ! -d node_modules ]]; then
	echo "node_modules is missing; run '$bun_bin install --frozen-lockfile --ignore-scripts' first" >&2
	exit 1
fi

version="$(tr -d '[:space:]' < VERSION)"
build_root="$project_tmp/build/$platform"
source_stage="$build_root/source"
bundle_stage="$build_root/bundle"
scratch="$build_root/tmp"
mkdir -p "$source_stage" "$bundle_stage/src" "$scratch" "$output_dir"
rm -rf "$source_stage" "$bundle_stage"
mkdir -p "$source_stage" "$bundle_stage/src"

# Stage tracked and uncommitted source without copying Git metadata, installed
# dependencies or generated package output into the build tree. Generated model
# data and all later bundles exist only in this project-scoped tmp tree.
tar --exclude=.git --exclude=node_modules --exclude='*/dist' --exclude=release \
	-cf - . | tar -xf - -C "$source_stage"
ln -s "$(pwd)/node_modules" "$source_stage/node_modules"

export TMPDIR="$scratch"
export BUN_INSTALL_CACHE_DIR="$project_tmp/cache/bun"
mkdir -p "$BUN_INSTALL_CACHE_DIR"

echo "==> Hydrating model data in the temporary source stage..."
(
	cd "$source_stage"
	"$bun_bin" packages/ai/catalog/generate.ts --strict --data-only
)

echo "==> Bundling the durable TUI runtime with Bun 1.5..."
(
	cd "$source_stage/packages/coding-agent"
	"$bun_bin" build --target=bun --conditions=source --production \
		--metafile="$bundle_stage/aot-prebundle.json" \
		--outdir="$bundle_stage/src" --entry-naming='[dir]/[name].[ext]' \
		./src/experimental/durable-tui/bun-entry.ts \
		./src/utils/image-resize-worker.ts \
		./src/extensions/codemode/worker.ts \
		./src/experimental/durable-tui/sessions-extension.ts \
		./src/experimental/durable-tui/extensions-manager.ts \
		./src/experimental/durable-tui/activity-panel.ts \
		./src/experimental/durable-tui/session-guard.ts
)

# Arrange the prebundle exactly as the Bun executable's virtual filesystem.
cp "$source_stage/packages/coding-agent/package.json" \
	"$source_stage/packages/coding-agent/README.md" \
	"$source_stage/CHANGELOG.md" \
	"$bundle_stage/"
cp -r "$source_stage/packages/coding-agent/docs" \
	"$source_stage/packages/coding-agent/examples" \
	"$bundle_stage/"
cp -r "$source_stage/packages/coding-agent/src/modes/interactive/theme" "$bundle_stage/theme"
cp -r "$source_stage/packages/coding-agent/src/modes/interactive/assets" "$bundle_stage/assets"
cp -r "$source_stage/packages/coding-agent/src/core/export-html" "$bundle_stage/export-html"
cp -r "$source_stage/packages/tui/native" "$bundle_stage/native"
ln -s "$(pwd)/node_modules" "$bundle_stage/node_modules"

mapfile -t wasm_assets < <(find "$bundle_stage/src" -maxdepth 1 -type f -name '*.wasm' -print)
if [[ "${#wasm_assets[@]}" -lt 2 ]]; then
	echo "Bun prebundle did not emit the expected WASM assets" >&2
	exit 1
fi
asset_args=()
for asset in "${wasm_assets[@]}"; do
	asset_args+=(--asset "${asset#$bundle_stage/}")
done

"$bun_bin" scripts/audit-aot-bundle.ts "$bundle_stage/aot-prebundle.json" "$bundle_stage" "$bundle_stage/src"

binary_name="dip-$version-$platform"
binary_path="$output_dir/$binary_name"

echo "==> AOT-compiling one self-contained executable for $platform..."
(
	cd "$bundle_stage"
	"$bun_bin" build --compile --aot --production \
		--target="$bun_target" \
		--aot-allow-code-from-disk \
		--no-compile-autoload-bunfig \
		--no-compile-autoload-dotenv \
		--compile-autoload-package-json \
		--define 'PI_BUNDLED_AOT=true' \
		--define "PI_BUNDLED_PACKAGE_NAME=\"dip\"" \
		--define "PI_BUNDLED_VERSION=\"$version\"" \
		--asset package.json \
		--asset README.md \
		--asset CHANGELOG.md \
		--asset docs \
		--asset examples \
		--asset theme \
		--asset assets \
		--asset export-html \
		--asset native \
		--asset src/experimental/durable-tui/sessions-extension.js \
		--asset src/experimental/durable-tui/extensions-manager.js \
		--asset src/experimental/durable-tui/activity-panel.js \
		--asset src/experimental/durable-tui/session-guard.js \
		"${asset_args[@]}" \
		./src/experimental/durable-tui/bun-entry.js \
		./src/utils/image-resize-worker.js \
		./src/extensions/codemode/worker.js \
		./src/experimental/durable-tui/sessions-extension.js \
		./src/experimental/durable-tui/extensions-manager.js \
		./src/experimental/durable-tui/activity-panel.js \
		./src/experimental/durable-tui/session-guard.js \
		--outfile "$binary_path"
)

write_sha256() {
	local file="$1"
	if command -v sha256sum >/dev/null 2>&1; then
		sha256sum "$file" > "$file.sha256"
	else
		shasum -a 256 "$file" > "$file.sha256"
	fi
}

archive="$output_dir/dip-$version-$platform.tar.gz"
tar -czf "$archive" -C "$output_dir" "$binary_name"
write_sha256 "$binary_path"
write_sha256 "$archive"

echo "==> Smoke-testing the isolated one-file executable..."
smoke_dir="$build_root/smoke"
rm -rf "$smoke_dir"
mkdir -p "$smoke_dir/bin" "$smoke_dir/home" "$smoke_dir/work"
cp "$binary_path" "$smoke_dir/bin/dip"
(
	cd "$smoke_dir/work"
	HOME="$smoke_dir/home" PI_SKIP_VERSION_CHECK=1 "$smoke_dir/bin/dip" --self-test-aot
	HOME="$smoke_dir/home" PI_SKIP_VERSION_CHECK=1 "$smoke_dir/bin/dip" --version
	HOME="$smoke_dir/home" PI_SKIP_VERSION_CHECK=1 "$smoke_dir/bin/dip" --list >/dev/null
)

echo "==> Built one-file executable:"
ls -lh "$binary_path" "$archive"
cat "$binary_path.sha256" "$archive.sha256"
