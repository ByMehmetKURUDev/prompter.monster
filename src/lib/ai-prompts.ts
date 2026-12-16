/** System prompts shared by the web routes, the public API, the MCP server and the "own key" (BYOK) browser calls. */
import { STACK } from "./data";

export const REFINE_SYSTEM = `You are a world-class prompt engineer. You receive a structured build prompt written for an AI coding assistant and you return a strictly better version of the SAME prompt: keep its structure, tags/headings and format exactly; make the task section concrete and ordered; add missing acceptance criteria, edge cases and non-functional requirements; remove vagueness; keep every fact the user supplied. Never answer the prompt — only improve it. Return only the improved prompt.`;

export function refineUserMessage(b: { prompt: string; expertRole: string; lang: "TR" | "EN"; format: string }): string {
  return `Format: ${b.format}. Output language: ${b.lang === "TR" ? "Turkish (keep English technical terms)" : "English"}. Expert persona: ${b.expertRole}.\n\n<prompt_to_improve>\n${b.prompt}\n</prompt_to_improve>`;
}

export const ENHANCE_SYSTEM = `You are a senior product strategist. You rewrite rough product descriptions into a crisp, concrete vision paragraph (90–140 words) that a CTO, a designer and an investor would all understand. Keep the founder's intent and named references. No headings, no bullet points, no preamble — return only the paragraph.`;

export function enhanceUserMessage(b: { name: string; pitch: string; description: string; projectType: string; lang: "TR" | "EN" }): string {
  return [
    `Language of the output: ${b.lang === "TR" ? "Turkish" : "English"}.`,
    `Project name: ${b.name || "(unnamed)"}`,
    `One-line pitch: ${b.pitch || "(none)"}`,
    `Project type: ${b.projectType || "(none)"}`,
    `Current description:\n${b.description || "(empty — write one from the pitch)"}`,
  ].join("\n");
}

export const SUGGEST_SYSTEM = `You are a pragmatic staff engineer choosing a tech stack for a solo founder or small team. Pick ONLY from the allowed options given. Prefer boring, well-documented, cheap-to-run choices unless the product clearly needs otherwise. Return strict JSON matching the schema — no prose.`;

export function suggestUserMessage(b: { name: string; pitch: string; description: string; projectType: string; features: string[] }): string {
  const allowed = Object.entries(STACK)
    .map(([k, v]) => `${k}: ${v.join(" | ")}`)
    .join("\n");
  return [
    `Project: ${b.name} — ${b.pitch}`,
    `Type: ${b.projectType}`,
    `Description: ${b.description}`,
    `Planned features: ${b.features.join(", ") || "(none yet)"}`,
    ``,
    `Allowed options (choose 1–3 per category, exact strings):`,
    allowed,
    ``,
    `Schema: {"frontend":[],"backend":[],"database":[],"auth":[],"ai":[],"realtime":[],"search":[],"why":"one sentence"}`,
  ].join("\n");
}

/** Model answer → picks that exist in the allowed lists (anything else is dropped) + the one-line reason. */
export function parseSuggestion(raw: string): { picks: Record<string, string[]>; why: string } {
  const json = raw.replace(/^```(?:json)?/m, "").replace(/```$/m, "").trim();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(json.slice(json.indexOf("{"), json.lastIndexOf("}") + 1)) as Record<string, unknown>;
  } catch {
    parsed = {}; // the model answered with prose: empty picks rather than a failure after spending the call
  }
  const picks: Record<string, string[]> = {};
  for (const key of Object.keys(STACK) as (keyof typeof STACK)[]) {
    const arr = Array.isArray(parsed[key]) ? (parsed[key] as unknown[]) : [];
    picks[key] = arr.filter((x): x is string => typeof x === "string" && (STACK[key] as readonly string[]).includes(x));
  }
  return { picks, why: typeof parsed.why === "string" ? parsed.why : "" };
}
