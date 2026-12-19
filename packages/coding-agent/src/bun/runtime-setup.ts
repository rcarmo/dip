import { bedrockProviderModule } from "@earendil-works/pi-ai/bedrock-provider";
import { registerBunOAuthFlows } from "@earendil-works/pi-ai/bun-oauth";
import { setBedrockProviderModule } from "@earendil-works/pi-ai/compat";
// Bun loads .wasm imports as files: embedded in compiled executables, evaluating to a readable path.
import { fileURLToPath } from "node:url";
import photonWasmPath from "@silvia-odwyer/photon-node/photon_rs_bg.wasm";
import quickjsWasmPath from "quickjs-wasi/quickjs.wasm";
import { APP_NAME, setEmbeddedQuickJSWasmPath } from "../config.ts";
import { setEmbeddedPhotonWasmPath } from "../utils/photon.ts";

process.title = APP_NAME;
process.emitWarning = (() => {}) as typeof process.emitWarning;
registerBunOAuthFlows();
setBedrockProviderModule(bedrockProviderModule);
const embeddedAssetPath = (path: string) => fileURLToPath(new URL(path, import.meta.url));
setEmbeddedQuickJSWasmPath(embeddedAssetPath(quickjsWasmPath));
setEmbeddedPhotonWasmPath(embeddedAssetPath(photonWasmPath));
