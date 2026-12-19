import { join } from "node:path";
import type { SessionInfo } from "../../core/session-manager.ts";
import type { TuiSessionSummary } from "./session-meta.ts";
import { validateSwitchTarget } from "./sessions-extension.ts";

const CARRIER_NAME = "carrier.jsonl";

type SwitchValidator = (directory: string) => Promise<string | undefined>;

export function durableSessionInfo(
	summary: TuiSessionSummary,
	byId?: ReadonlyMap<string, TuiSessionSummary>,
): SessionInfo {
	const firstMessage = summary.title ?? summary.name ?? "(empty)";
	const parent = summary.parent?.id === undefined ? undefined : byId?.get(summary.parent.id);
	return {
		path: join(summary.directory, CARRIER_NAME),
		id: summary.id,
		cwd: summary.cwd,
		...(summary.name === undefined ? {} : { name: summary.name }),
		...(parent === undefined ? {} : { parentSessionPath: join(parent.directory, CARRIER_NAME) }),
		created: new Date(summary.createdAt),
		modified: new Date(summary.updatedAt),
		messageCount: summary.title === undefined ? 0 : 1,
		firstMessage,
		allMessagesText: [summary.name, summary.title].filter(Boolean).join("\n"),
	};
}

/** Convert metadata rows into openable selector rows, omitting missing or actively locked databases. */
export async function durableSessionInfos(
	summaries: readonly TuiSessionSummary[],
	validate: SwitchValidator = validateSwitchTarget,
): Promise<SessionInfo[]> {
	const byId = new Map(summaries.map((summary) => [summary.id, summary]));
	const rows = await Promise.all(
		summaries.map(async (summary) => ({ summary, problem: await validate(summary.directory) })),
	);
	return rows.filter((row) => row.problem === undefined).map((row) => durableSessionInfo(row.summary, byId));
}
