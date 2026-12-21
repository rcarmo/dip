import { readFileSync } from "node:fs";

const read = (path: string) => readFileSync(path, "utf8");
const requireText = (path: string, text: string) => {
	if (!read(path).includes(text)) throw new Error(`${path} is missing ${JSON.stringify(text)}`);
};
const rejectText = (path: string, pattern: RegExp) => {
	const content = read(path);
	if (pattern.test(content)) throw new Error(`${path} contains stale rename text: ${pattern}`);
};

const manifest = JSON.parse(read("package.json")) as { name?: string; version?: string; workspaces: string[] };
if (manifest.name !== "dip") throw new Error(`package.json name is ${manifest.name ?? "missing"}; expected dip`);

const version = read("VERSION").trim();
for (const path of ["package.json", ...manifest.workspaces.map((dir) => `${dir}/package.json`)]) {
	const { version: actual } = JSON.parse(read(path)) as { version?: string };
	if (actual !== version) throw new Error(`${path} version is ${actual ?? "missing"}; expected ${version} (VERSION)`);
}

const lockRoot = read("bun.lock");
if (!/"workspaces"\s*:\s*\{\s*""\s*:\s*\{\s*"name"\s*:\s*"dip"/u.test(lockRoot))
	throw new Error("bun.lock root workspace name is not dip");

requireText("README.md", "# dip");
requireText("README.md", "https://github.com/rcarmo/dip/releases");
requireText("README.md", "./dip-<version>-<platform>");
requireText("README.md", "[@fan56](https://github.com/fan56)");
requireText("AGENTS.md", "${WORKSPACE_TMP_BASE}/dip");
requireText("Makefile", "./scripts/build-dip-release.sh");
requireText("Makefile", "$(WORKSPACE_TMP_BASE)/dip");
requireText("scripts/build-dip-release.sh", 'binary_name="dip-$version-$platform"');
requireText("scripts/build-dip-release.sh", 'archive="$output_dir/dip-$version-$platform.tar.gz"');
requireText(".github/workflows/dip-release.yml", "./scripts/build-dip-release.sh");
requireText(".github/workflows/dip-release.yml", "runner.temp }}/dip/release");
requireText(".github/workflows/dip-ci.yml", "runner.temp }}/dip/release");
requireText("packages/coding-agent/src/experimental/durable-tui/cli-args.ts", "usage: dip ");
requireText("packages/coding-agent/src/experimental/durable-tui/main.ts", "`dip ${VERSION}\\n`");
requireText(
	"packages/coding-agent/src/experimental/durable-tui/update-check.ts",
	"https://github.com/rcarmo/dip/releases",
);
requireText("packages/coding-agent/src/experimental/durable-tui/session-location.ts", '"dip-sessions"');
requireText("packages/coding-agent/src/experimental/durable-tui/extension-picker.ts", '"dip-extensions.json"');
requireText("packages/coding-agent/src/experimental/durable-tui/activity-panel.ts", '"dip-activity.json"');
requireText("packages/coding-agent/src/experimental/durable-tui/update-check.ts", '"dip-update-check.json"');

const activeFiles = [
	"README.md",
	"AGENTS.md",
	"package.json",
	"Makefile",
	".github/release-notes.md",
	".github/workflows/dip-ci.yml",
	".github/workflows/dip-release.yml",
	"scripts/build-dip-release.sh",
	"scripts/prepare-dip-stage.sh",
	"packages/coding-agent/tsconfig.build.durable.json",
	"packages/coding-agent/src/experimental/durable-tui/main.ts",
	"packages/coding-agent/src/experimental/durable-tui/cli-args.ts",
	"packages/coding-agent/src/experimental/durable-tui/update-check.ts",
];
for (const path of activeFiles) {
	rejectText(
		path,
		/pi-durable-tui|@aiwayds\/pi-durable-tui|fan56\/pi-durable-tui|build-durable-tui-release|prepare-durable-tui-stage|github\.com\/fan56\/dip/u,
	);
}

console.log("Rename audit: dip package, repository, release, binary, runtime and state paths are consistent.");
