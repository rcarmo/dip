import { existsSync } from "node:fs";
import { basename, join } from "node:path";

interface ImportRecord {
	readonly external?: boolean;
	readonly path: string;
}

interface Metafile {
	readonly inputs: Record<string, unknown>;
	readonly outputs: Record<string, { readonly imports?: ImportRecord[] }>;
}

const [metafilePath, bundleRoot, outputRoot] = process.argv.slice(2);
if (!metafilePath || !bundleRoot || !outputRoot)
	throw new Error("usage: audit-aot-bundle.ts <metafile> <bundle-root> <output-root>");

const metafile = (await Bun.file(metafilePath).json()) as Metafile;
const externalImports = Object.entries(metafile.outputs).flatMap(([output, record]) =>
	(record.imports ?? []).filter((item) => item.external).map((item) => `${output}: ${item.path}`),
);
if (externalImports.length > 0) {
	throw new Error(`AOT prebundle has external imports:\n${externalImports.join("\n")}`);
}

const requiredEntries = [
	"src/experimental/durable-tui/bun-entry.js",
	"src/extensions/codemode/worker.js",
	"src/utils/image-resize-worker.js",
	"src/experimental/durable-tui/sessions-extension.js",
	"src/experimental/durable-tui/extensions-manager.js",
	"src/experimental/durable-tui/activity-panel.js",
	"src/experimental/durable-tui/session-guard.js",
];
const missingEntries = requiredEntries.filter((path) => !existsSync(join(bundleRoot, path)));
if (missingEntries.length > 0) throw new Error(`AOT prebundle is missing entries: ${missingEntries.join(", ")}`);

const requiredAssetRoots = [
	"package.json",
	"README.md",
	"CHANGELOG.md",
	"docs",
	"examples",
	"theme",
	"assets",
	"export-html",
	"native",
];
const missingAssets = requiredAssetRoots.filter((path) => !existsSync(join(bundleRoot, path)));
if (missingAssets.length > 0) throw new Error(`AOT bundle is missing assets: ${missingAssets.join(", ")}`);

const wasmInputs = Object.keys(metafile.inputs).filter((path) => path.endsWith(".wasm"));
if (!wasmInputs.some((path) => path.endsWith("quickjs-wasi/quickjs.wasm"))) {
	throw new Error("AOT prebundle did not bundle quickjs-wasi/quickjs.wasm");
}
if (!wasmInputs.some((path) => path.endsWith("@silvia-odwyer/photon-node/photon_rs_bg.wasm"))) {
	throw new Error("AOT prebundle did not bundle @silvia-odwyer/photon-node/photon_rs_bg.wasm");
}
const emittedWasm = Object.keys(metafile.outputs).filter((path) => path.endsWith(".wasm"));
if (emittedWasm.length < 2)
	throw new Error(
		`Expected QuickJS and Photon WASM assets, found: ${emittedWasm.map((path) => basename(path)).join(", ")}`,
	);
for (const path of emittedWasm) {
	if (!existsSync(join(outputRoot, path))) throw new Error(`Emitted WASM asset is missing: ${path}`);
}

console.log(
	`AOT audit: ${Object.keys(metafile.inputs).length} inputs, ${Object.keys(metafile.outputs).length} outputs, ${emittedWasm.length} WASM assets, no external imports`,
);
