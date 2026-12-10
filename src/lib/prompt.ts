/**
 * The prompt builder every surface uses (Studio, /api/v1, MCP, sample pages, exports).
 *
 * Two engines sit behind it: v2 (prompt-v2.ts, the default) and the original v1 (prompt-v1.ts), kept as a fallback.
 * `setPromptEngine` switches between them at runtime: the server reads the admin setting `prompt_engine_v2`
 * (prompt-engine-server.ts) and the Studio follows what /api/me reports, so going back needs no deploy.
 */
import { EXPERTS, MEGA_CHAIN_STEPS } from "./data";
import * as v1 from "./prompt-v1";
import * as v2 from "./prompt-v2";
import { projectTypeName, promptEngine } from "./prompt-shared";
import type { Expert, OutputLang, StudioState } from "./types";

// The switch itself lives in prompt-shared.ts, so the Studio can set it before this module (and the engines) is loaded.
export {
  activeTeamRules,
  paymentNames,
  projectTypeName,
  promptEngine,
  qualityScore,
  sectionHeadings,
  setPromptEngine,
  slugify,
  stackList,
  teamRuleBlocks,
} from "./prompt-shared";
export type { PromptEngine, PromptSection } from "./prompt-shared";
export { roadmapFor } from "./prompt-v2";
export type { RoadmapStep } from "./prompt-v2";

const isV1 = () => promptEngine() === "v1";
const impl = () => (isV1() ? v1 : v2);

/** A self-contained prompt for one expert. */
export function buildExpertPrompt(s: StudioState, expertId: string, opts: { selfCheck?: boolean } = {}): string {
  return impl().buildExpertPrompt(s, expertId, opts);
}

/** Overview of the master prompt (title, size, steps). */
export function buildMegaHeader(s: StudioState): string {
  return impl().buildMegaHeader(s);
}

/** The whole master prompt in the state's format. */
export function buildMegaPrompt(s: StudioState): string {
  return impl().buildMegaPrompt(s);
}

/** The closing "test your own output and fix it" step of a master prompt. */
export function buildFinalCheck(s: StudioState): string {
  return impl().buildFinalCheck(s);
}

/** What the Mega Chain panel shows. */
export function buildMegaPreview(s: StudioState): string {
  return impl().buildMegaPreview(s);
}

/** The team-conventions section in the state's format ("" when none apply). */
export function buildTeamSection(s: StudioState): string {
  return impl().buildTeamSection(s);
}

/** Step titles of a project's build chain: its own roadmap (v2) or the fixed eight of the original engine. */
export function chainSteps(s: StudioState): string[] {
  return isV1() ? [...MEGA_CHAIN_STEPS] : v2.roadmapFor(s).map((st) => st.title);
}

/** The name to print for a project: v2 falls back to "Untitled project" (in the output language) when it is empty. */
export function projectName(s: StudioState): string {
  return isV1() ? s.name : v2.nameOf(s);
}

/** Sample shown on the project-type pages: the beginning of what the Studio produces for that type. */
export function buildSamplePrompt(s: StudioState): string {
  if (isV1()) return [v1.buildMegaHeader(s), v1.buildExpertPrompt(s, s.experts[0] ?? "cto")].join("\n\n---\n\n");
  return v2.buildMegaPrompt(s);
}

/** What an expert is asked to do, in the output language (used for the subagent descriptions of the file exports). */
export function expertTask(e: Expert, lang: OutputLang): string {
  return isV1() ? (lang === "EN" ? (e.taskEn ?? e.task) : e.task) : v2.expertTask(e, lang);
}

/** Token estimate shown in the UI and stored with each generation. */
export function estimateTokens(s: StudioState): number {
  return impl().estimateTokens(s);
}

/* ------------------------------------------------------------------ */
/*  Exports                                                            */
/* ------------------------------------------------------------------ */

export function exportJSON(s: StudioState): string {
  const known = s.experts.filter((id) => EXPERTS.some((e) => e.id === id));
  return JSON.stringify(
    {
      project: {
        name: s.name,
        pitch: s.pitch,
        type: s.projectType,
        typeName: projectTypeName(s.projectType),
        description: s.description,
        audience: s.audience,
        competitors: s.competitors.filter(Boolean),
        usp: s.usp,
        monetization: s.monetization,
      },
      stack: {
        frontend: s.frontend,
        backend: s.backend,
        database: s.database,
        auth: s.auth,
        ai: s.ai,
        realtime: s.realtime,
        search: s.search,
      },
      features: s.features,
      payments: s.payments,
      compliance: s.compliance,
      experts: s.experts,
      output: { lang: s.lang, format: s.format },
      prompts: Object.fromEntries((isV1() ? s.experts : known).map((id) => [id, buildExpertPrompt(s, id)])),
      megaPrompt: buildMegaPrompt(s),
      generatedBy: "Prompter.Monster",
      generatedAt: new Date().toISOString(),
    },
    null,
    2,
  );
}

export function exportCursorRules(s: StudioState): string {
  return buildMegaPrompt({ ...s, format: "Cursor Rules" });
}

export function exportClaudeMd(s: StudioState): string {
  const intro = isV1() ? v1.CLAUDE_MD_INTRO : v2.claudeMdIntro(s);
  return `# CLAUDE.md — ${projectName(s)}\n\n${intro}\n\n${buildMegaPrompt({ ...s, format: "ChatGPT Markdown" })}`;
}
