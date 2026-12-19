import { join } from "node:path";
import { getAgentDir } from "../../config.ts";
import type { SessionInfo, SessionListProgress } from "../../core/session-manager.ts";
import type { SettingsManager } from "../../core/settings-manager.ts";
import { selectSession } from "../../cli/session-picker.ts";
import { stopThemeWatcher } from "../../modes/interactive/theme/theme.ts";
import { tuiSessionsRoot } from "./session-location.ts";
import { listAllSessions, listSessions, type TuiSessionSummary } from "./session-meta.ts";
import { durableSessionInfos } from "./session-picker-data.ts";

export { durableSessionInfo, durableSessionInfos } from "./session-picker-data.ts";

/** Show the stock searchable picker backed by dip's durable sidecars. */
export async function selectDurableSession(
	cwd: string,
	settingsManager: SettingsManager,
): Promise<TuiSessionSummary | null> {
	const selectedByPath = new Map<string, TuiSessionSummary>();
	const sessionsRoot = join(getAgentDir(), "experimental", "dip-sessions");
	const load = async (
		loader: () => Promise<TuiSessionSummary[]>,
		onProgress?: SessionListProgress,
		signal?: AbortSignal,
	): Promise<SessionInfo[]> => {
		signal?.throwIfAborted();
		const summaries = await loader();
		const infos = await durableSessionInfos(summaries);
		for (const info of infos) {
			const summary = summaries.find((candidate) => candidate.id === info.id && candidate.cwd === info.cwd);
			if (summary !== undefined) selectedByPath.set(info.path, summary);
		}
		signal?.throwIfAborted();
		onProgress?.(infos.length, infos.length, infos);
		return infos;
	};

	let selectedPath: string | null;
	try {
		selectedPath = await selectSession(
			(onProgress, signal) => load(() => listSessions(tuiSessionsRoot(cwd)), onProgress, signal),
			(onProgress, signal) => load(() => listAllSessions(sessionsRoot), onProgress, signal),
			settingsManager,
			{ allowDelete: false },
		);
	} finally {
		stopThemeWatcher();
	}
	return selectedPath === null ? null : (selectedByPath.get(selectedPath) ?? null);
}
