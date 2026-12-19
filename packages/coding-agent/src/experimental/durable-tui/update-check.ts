// Fork-side update check: the startup notice must compare against the fork's
// GitHub releases, not upstream pi.dev's release API (which would reinstall
// upstream pi). Cached in the agent dir and throttled so repeated starts and
// resumes do not hit the release API every time. Failures stay silent.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { getAgentDir, VERSION } from "../../config.ts";
import { isNewerPackageVersion } from "../../utils/version-check.ts";

export const DURABLE_TUI_RELEASES_URL = "https://github.com/fan56/pi-durable-tui/releases";
export const DURABLE_TUI_LATEST_URL = "https://api.github.com/repos/fan56/pi-durable-tui/releases/latest";

const DEFAULT_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_TIMEOUT_MS = 4000;
const CACHE_FILE_NAME = "durable-tui-update-check.json";

export interface DurableTuiUpdate {
	version: string;
	/** User-facing notice pointing at the fork's release download. */
	notice: string;
}

export interface DurableTuiUpdateCheckOptions {
	/** Skip the check entirely (the user disabled automatic version checks). */
	skip?: boolean;
	/** How long a cached registry lookup stays fresh. Default: 24 hours. */
	intervalMs?: number;
	timeoutMs?: number;
	now?: () => number;
	fetchImpl?: typeof fetch;
	/** Cache file path; defaults to `<agentDir>/durable-tui-update-check.json`. */
	cachePath?: string;
}

interface UpdateCheckCache {
	checkedAt: number;
	latestVersion?: string;
}

/** User-facing text for a newer fork release. */
export function formatDurableTuiUpdateNotice(version: string): string {
	return `New version ${version} is available. Download from: ${DURABLE_TUI_RELEASES_URL}/tag/v${version}`;
}

async function readCache(cachePath: string): Promise<UpdateCheckCache | undefined> {
	try {
		const raw = await readFile(cachePath, "utf8");
		const parsed: unknown = JSON.parse(raw);
		if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return undefined;
		const record = parsed as { checkedAt?: unknown; latestVersion?: unknown };
		if (typeof record.checkedAt !== "number" || !Number.isFinite(record.checkedAt)) return undefined;
		return {
			checkedAt: record.checkedAt,
			...(typeof record.latestVersion === "string" && record.latestVersion !== ""
				? { latestVersion: record.latestVersion }
				: {}),
		};
	} catch {
		return undefined;
	}
}

async function writeCache(cachePath: string, cache: UpdateCheckCache): Promise<void> {
	try {
		await mkdir(dirname(cachePath), { recursive: true });
		await writeFile(cachePath, `${JSON.stringify(cache)}\n`, "utf8");
	} catch {
		// Best-effort cache: a read-only agent dir must not break startup.
	}
}

async function fetchLatestVersion(
	currentVersion: string,
	options: DurableTuiUpdateCheckOptions,
): Promise<string | undefined> {
	const fetchImpl = options.fetchImpl ?? fetch;
	const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
	try {
		const response = await fetchImpl(DURABLE_TUI_LATEST_URL, {
			headers: {
				accept: "application/json",
				"User-Agent": `pi-durable-tui/${currentVersion}`,
			},
			signal: AbortSignal.timeout(timeoutMs),
		});
		if (!response.ok) {
			await response.body?.cancel().catch(() => {});
			return undefined;
		}
		const data: unknown = await response.json();
		if (typeof data !== "object" || data === null) return undefined;
		const tagName = (data as { tag_name?: unknown }).tag_name;
		if (typeof tagName !== "string") return undefined;
		return tagName.startsWith("v") ? tagName.slice(1) : tagName;
	} catch {
		return undefined;
	}
}

/**
 * Checks GitHub Releases for a newer pi-durable-tui release. Returns
 * undefined when already current, offline, skipped, or when the lookup fails
 * (including a 404 while the package does not exist yet).
 */
export async function checkForDurableTuiUpdate(
	currentVersion: string = VERSION,
	options: DurableTuiUpdateCheckOptions = {},
): Promise<DurableTuiUpdate | undefined> {
	if (options.skip === true || process.env.PI_OFFLINE) return undefined;

	const now = options.now ?? Date.now;
	const intervalMs = options.intervalMs ?? DEFAULT_CHECK_INTERVAL_MS;
	const cachePath = options.cachePath ?? join(getAgentDir(), CACHE_FILE_NAME);
	const cached = await readCache(cachePath);
	const nowMs = now();

	let latestVersion: string | undefined;
	if (cached !== undefined && nowMs - cached.checkedAt < intervalMs) {
		latestVersion = cached.latestVersion;
	} else {
		latestVersion = await fetchLatestVersion(currentVersion, options);
		await writeCache(cachePath, {
			checkedAt: nowMs,
			...(latestVersion === undefined ? {} : { latestVersion }),
		});
	}

	if (latestVersion === undefined || !isNewerPackageVersion(latestVersion, currentVersion)) return undefined;
	return { version: latestVersion, notice: formatDurableTuiUpdateNotice(latestVersion) };
}
