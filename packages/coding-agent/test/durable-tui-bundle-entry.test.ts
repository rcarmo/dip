import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { ENV_AGENT_DIR } from "../src/config.ts";

const repoRoot = resolve(__dirname, "../../..");
const mainPath = resolve(__dirname, "../src/experimental/durable-tui/main.ts");
const tempDirs: string[] = [];

afterEach(() => {
	for (const dir of tempDirs.splice(0)) {
		rmSync(dir, { recursive: true, force: true });
	}
});

interface RunResult {
	code: number | null;
	stdout: string;
	stderr: string;
}

function runBun(args: string[]): Promise<RunResult> {
	const agentDir = mkdtempSync(join(tmpdir(), "pi-durable-bundle-entry-"));
	tempDirs.push(agentDir);
	const env: Record<string, string | undefined> = {
		...process.env,
		PI_OFFLINE: "1",
		[ENV_AGENT_DIR]: agentDir,
	};
	delete env.PI_SKIP_VERSION_CHECK;
	const child = spawn(process.execPath, ["--cwd", repoRoot, "--conditions=source", ...args], {
		cwd: agentDir,
		env,
		stdio: ["ignore", "pipe", "pipe"],
	});
	let stdout = "";
	let stderr = "";
	child.stdout.on("data", (chunk: string) => {
		stdout += chunk;
	});
	child.stderr.on("data", (chunk: string) => {
		stderr += chunk;
	});
	return new Promise<RunResult>((resolvePromise, reject) => {
		child.on("error", reject);
		child.on("close", (exitCode) => resolvePromise({ code: exitCode, stdout, stderr }));
	});
}

describe("durable-tui source entry", () => {
	it("embeds runtime-loaded extension entrypoints as AOT assets", () => {
		const buildScript = readFileSync(resolve(repoRoot, "scripts/build-dip-release.sh"), "utf8");
		for (const name of ["sessions-extension", "extensions-manager", "activity-panel", "session-guard"]) {
			expect(buildScript).toContain(`--asset src/experimental/durable-tui/${name}.js`);
		}
	});

	it("does not start the TUI when main.ts is imported", async () => {
		const script = `const mod = await import(${JSON.stringify(pathToFileURL(mainPath).href)}); console.log(typeof mod.main);`;
		const result = await runBun(["-e", script]);

		expect(result.code).toBe(0);
		expect(result.stdout).toBe("function\n");
		expect(result.stderr).toBe("");
	});
});
