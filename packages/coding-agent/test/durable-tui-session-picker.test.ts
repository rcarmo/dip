import { describe, expect, test, vi } from "vitest";
import { parseArgs, shouldUseResumePicker } from "../src/experimental/durable-tui/cli-args.ts";
import { durableSessionInfo, durableSessionInfos } from "../src/experimental/durable-tui/session-picker-data.ts";
import type { TuiSessionSummary } from "../src/experimental/durable-tui/session-meta.ts";

const A = "1794385047177-09d86d9f-d724-4a65-9307-b397f4446936";
const B = "1794385047178-6f9c8c6e-1b1b-4f2f-8f4a-94a5a1e1b2c3";

function summary(id: string, overrides: Partial<TuiSessionSummary> = {}): TuiSessionSummary {
	return {
		id,
		cwd: `/work/${id === A ? "one" : "two"}`,
		createdAt: "2026-01-01T00:00:00.000Z",
		updatedAt: "2026-01-02T00:00:00.000Z",
		title: `session ${id.slice(-4)}`,
		directory: `/sessions/${id}`,
		...overrides,
	};
}

describe("durable session picker startup flags", () => {
	test("recognizes --resume and -r", () => {
		expect(parseArgs(["--resume"])).toMatchObject({ resumeSession: true });
		expect(parseArgs(["-r"])).toMatchObject({ resumeSession: true });
	});

	test("an explicit --session keeps precedence over the resume picker", () => {
		const args = parseArgs(["--resume", "--session", A]);
		expect(shouldUseResumePicker(args)).toBe(false);
		expect(args.sessionId).toBe(A);
	});

	test("--resume opens the picker without requiring a selector when --session is absent", () => {
		expect(shouldUseResumePicker(parseArgs(["--resume"]))).toBe(true);
	});
});

describe("durable session picker adapters", () => {
	test("maps sidecars to searchable SessionInfo rows and preserves forks", () => {
		const parent = summary(A, { name: "parent" });
		const child = summary(B, { parent: { id: A, entryId: "7", position: "at" } });
		const row = durableSessionInfo(
			child,
			new Map([
				[A, parent],
				[B, child],
			]),
		);
		expect(row).toMatchObject({
			id: B,
			cwd: child.cwd,
			path: `/sessions/${B}/carrier.jsonl`,
			parentSessionPath: `/sessions/${A}/carrier.jsonl`,
			firstMessage: child.title,
			messageCount: 1,
		});
	});

	test("omits sessions whose databases are missing or locks are active", async () => {
		const available = summary(A);
		const locked = summary(B);
		const validate = vi.fn(async (directory: string) =>
			directory === locked.directory ? "That session is open in another process" : undefined,
		);
		expect((await durableSessionInfos([available, locked], validate)).map((row) => row.id)).toEqual([A]);
	});

	test("an empty catalogue produces an empty picker", async () => {
		expect(await durableSessionInfos([], async () => undefined)).toEqual([]);
	});
});
