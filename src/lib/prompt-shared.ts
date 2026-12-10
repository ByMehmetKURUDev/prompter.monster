/**
 * What both prompt engines share: name lookups, the team-conventions block and the section vocabulary.
 * (v1 = the original engine, kept as a fallback; v2 = the current one. `prompt.ts` picks between them.)
 *
 * This module is small on purpose: the Studio loads it with the page, and the engines themselves (prompt.ts and what it
 * imports) only when they are first needed. Nothing here may import an engine or the knowledge base.
 */
import { ALL_PROJECT_TYPES, PAYMENTS } from "./data";
import type { StudioState, TeamRules } from "./types";

export type PromptEngine = "v1" | "v2";

/* ------------------------------------------------------------------ */
/*  Which engine builds                                                */
/* ------------------------------------------------------------------ */

let engine: PromptEngine = "v2";

/** Selects the engine for every call that follows (per browser tab / per server isolate). */
export function setPromptEngine(next: PromptEngine): void {
  engine = next === "v1" ? "v1" : "v2";
}

export function promptEngine(): PromptEngine {
  return engine;
}

/** Quality score 50–98, same heuristic as the original Studio (it reads the inputs only, so it needs no engine). */
export function qualityScore(s: StudioState): number {
  let p = 50;
  if (s.name.length > 2) p += 5;
  if (s.pitch.length > 10) p += 10;
  if (s.description.length > 50) p += 10;
  if (s.features.length > 5) p += 10;
  if (s.experts.length >= 3) p += 10;
  if (s.frontend.length && s.backend.length && s.database.length) p += 5;
  return Math.min(98, p);
}

/** "a" / "an" before an English role ("an AI Engineer", "an SEO/AEO Strategist", "a QA Automation"). */
export function article(role: string): "a" | "an" {
  const w = role.trim().split(/[\s/&]+/)[0] ?? "";
  if (w.length > 1 && w === w.toUpperCase()) return /^[AEFHILMNORSX]/.test(w) ? "an" : "a";
  return /^[aeiou]/i.test(w) ? "an" : "a";
}

export function projectTypeName(id: string): string {
  return ALL_PROJECT_TYPES.find((p) => p.id === id)?.name ?? id;
}

export function paymentNames(ids: string[]): string {
  return ids.map((id) => PAYMENTS.find((p) => p.id === id)?.name ?? id).join(", ");
}

export function stackList(s: StudioState): string[] {
  return [...s.frontend, ...s.backend, ...s.database, ...s.auth, ...s.ai, ...s.realtime, ...s.search];
}

export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "prompt-monster"
  );
}

export const xmlAttr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ------------------------------------------------------------------ */
/*  Sections of a single-expert prompt                                 */
/* ------------------------------------------------------------------ */

/** Keys of the prompt sections that carry a heading. */
export type PromptSection = "role" | "context" | "team" | "task" | "arch" | "features" | "constraints" | "output" | "success" | "never" | "check";

/** XML tag of each section (the same in both engines; the Studio splits prompts into cards with them). */
export const SECTION_TAG: Record<PromptSection, string> = {
  role: "role",
  context: "context",
  team: "team_conventions",
  task: "task",
  arch: "technical_architecture",
  features: "feature_matrix",
  constraints: "constraints",
  output: "output_format",
  success: "success_criteria",
  never: "never_do",
  check: "self_check",
};

/** Markdown headings of the original engine. */
export const SECTION_V1: Record<"TR" | "EN", Record<PromptSection, string>> = {
  TR: {
    role: "ROL",
    context: "BAĞLAM",
    team: "TAKIM KURALLARI",
    task: "GÖREV",
    arch: "TEKNİK MİMARİ",
    features: "ÖZELLİK MATRİSİ",
    constraints: "KISITLAR",
    output: "ÇIKTI FORMATI",
    success: "BAŞARI KRİTERLERİ",
    never: "ASLA YAPMA (RED)",
    check: "KENDİNİ DOĞRULA",
  },
  EN: {
    role: "ROLE",
    context: "CONTEXT",
    team: "TEAM CONVENTIONS",
    task: "TASK",
    arch: "TECHNICAL ARCHITECTURE",
    features: "FEATURE MATRIX",
    constraints: "CONSTRAINTS",
    output: "OUTPUT FORMAT",
    success: "SUCCESS CRITERIA",
    never: "NEVER DO (RED LINES)",
    check: "SELF-CHECK",
  },
};

/** Markdown headings of the v2 engine (sentence case; `success` and `never` are folded into `output` and `constraints`). */
export const SECTION_V2: Record<"TR" | "EN", Record<PromptSection, string>> = {
  TR: {
    role: "Rol",
    context: "Bağlam",
    team: "Takım kuralları",
    task: "Görev",
    arch: "Teknoloji kararları",
    features: "Kapsam ve kabul kriterleri",
    constraints: "Kurallar",
    output: "Çıktı",
    success: "Bitti tanımı",
    never: "Yapma",
    check: "Kendini doğrula",
  },
  EN: {
    role: "Role",
    context: "Context",
    team: "Team conventions",
    task: "Task",
    arch: "Technology decisions",
    features: "Scope and acceptance criteria",
    constraints: "Rules",
    output: "Output",
    success: "Definition of done",
    never: "Never",
    check: "Self-check",
  },
};

/**
 * Every Markdown heading a section can carry: both engines, both output languages. The Studio splits a generated (or
 * AI-refined, or previously saved) prompt into cards with these, whatever produced it.
 */
export function sectionHeadings(key: PromptSection): string[] {
  return [SECTION_V1.TR[key], SECTION_V1.EN[key], SECTION_V2.TR[key], SECTION_V2.EN[key]];
}

/* ------------------------------------------------------------------ */
/*  Team conventions (0021)                                            */
/* ------------------------------------------------------------------ */

const TEAM = {
  TR: {
    intro: (name: string) => `"${name}" takımının ortak kuralları. Bu prompt'taki varsayılan tercihlerle çelişen her noktada bu kurallar geçerlidir.`,
    stack: "Stack ve altyapı",
    code: "Kod kuralları",
    voice: "Marka sesi ve ürün kuralları",
  },
  EN: {
    intro: (name: string) => `Shared conventions of the "${name}" team. Wherever they conflict with a default in this prompt, these conventions win.`,
    stack: "Stack & infrastructure",
    code: "Coding conventions",
    voice: "Brand voice & product rules",
  },
} as const;

/** The team conventions that apply to a state: `team` is set (render-time) and the project hasn't switched them off. */
export function activeTeamRules(s: StudioState): TeamRules | null {
  const tm = s.useTeamRules === false ? null : s.team;
  if (!tm || !(tm.stack.trim() || tm.code.trim() || tm.voice.trim())) return null;
  return tm;
}

/**
 * Labelled blocks of the team conventions (shared by the prompts and the Markdown project files). `title` is the
 * original engine's heading; the v2 engine prints its own.
 */
export function teamRuleBlocks(s: StudioState): { title: string; intro: string; items: [string, string][] } | null {
  const tm = activeTeamRules(s);
  if (!tm) return null;
  const t = TEAM[s.lang];
  const items: [string, string][] = [];
  if (tm.stack.trim()) items.push([t.stack, tm.stack.trim()]);
  if (tm.code.trim()) items.push([t.code, tm.code.trim()]);
  if (tm.voice.trim()) items.push([t.voice, tm.voice.trim()]);
  return { title: SECTION_V1[s.lang].team, intro: t.intro(tm.name), items };
}
