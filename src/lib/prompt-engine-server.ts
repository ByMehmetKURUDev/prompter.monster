/** Server side of the prompt-engine switch: which engine the admin setting selects, and applying it to this isolate. */
import { setPromptEngine, type PromptEngine } from "./prompt";
import type { SettingsMap } from "./settings";
import { readServerSettings } from "./settings-server";

/** v2 unless an admin switched `prompt_engine_v2` off. */
export const engineOf = (s: SettingsMap): PromptEngine => (s.prompt_engine_v2 === false ? "v1" : "v2");

/**
 * Points this isolate's prompt builder at the selected engine. Call it before building prompts on the server
 * (settings are cached for 15 s, so this is cheap). Every entry point reads the same setting, so concurrent
 * requests agree on the value.
 */
export async function syncPromptEngine(): Promise<PromptEngine> {
  const engine = engineOf(await readServerSettings());
  setPromptEngine(engine);
  return engine;
}
