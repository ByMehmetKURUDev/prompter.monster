/**
 * Girdi Koçu / Input Coach — the Studio's one quality score.
 *
 * It scores what the user has entered across all four steps, before anything is generated: the idea (step 1, 75
 * points), the stack (step 2, 5), the features (step 3, 10) and the experts (step 4, 10). The coach card, the step
 * bar and the output panel all show this number, so "how good is my input?" has a single answer.
 *
 * Pure and locale-free: it returns item keys, states and tip ids; the words live in studio-i18n.ts (`coach`).
 * Weights add up to 100: name 10, pitch 20, description 15, audience 15 (role 8 + pain 7), competitors 5, USP 10,
 * stack 5, features 10, experts 10.
 */
import type { StudioState } from "./types";

export type CoachState = "pass" | "warn" | "fail";
export type CoachKey = "name" | "pitch" | "description" | "audience" | "competitors" | "usp" | "stack" | "features" | "experts";
export type CoachTip =
  | "name.ok"
  | "name.missing"
  | "pitch.empty"
  | "pitch.short"
  | "pitch.buzz"
  | "pitch.medium"
  | "pitch.ok"
  | "description.empty"
  | "description.short"
  | "description.ok"
  | "audience.empty"
  | "audience.partial"
  | "audience.ok"
  | "competitors.none"
  | "competitors.one"
  | "competitors.ok"
  | "usp.empty"
  | "usp.generic"
  | "usp.ok"
  | "stack.none"
  | "stack.partial"
  | "stack.ok"
  | "features.none"
  | "features.few"
  | "features.ok"
  | "experts.none"
  | "experts.few"
  | "experts.ok";

export interface CoachItem {
  key: CoachKey;
  /** The wizard step where this item is filled in. */
  step: 1 | 2 | 3 | 4;
  /** Points this item is worth when it fully passes. */
  weight: number;
  /** Points it earns right now (0…weight). */
  points: number;
  state: CoachState;
  tip: CoachTip;
}

export interface CoachResult {
  score: number;
  items: CoachItem[];
}

export type CoachInput = Pick<
  StudioState,
  "name" | "pitch" | "description" | "audience" | "competitors" | "usp" | "frontend" | "backend" | "database" | "auth" | "ai" | "realtime" | "search" | "features" | "experts"
>;

/** Generating needs at least this many experts (Studio step 4). */
export const MIN_EXPERTS = 3;
/** From this many features on, the scope is detailed enough for the full points. */
const ENOUGH_FEATURES = 5;
/** Stack layers (frontend, backend, database, auth, AI, realtime & infra, search) with a choice, for the full points. */
const ENOUGH_STACK_LAYERS = 3;

/** How the score reads in words; the labels live in studio-i18n.ts (`coach.bands`). */
export type CoachBand = "excellent" | "good" | "fair" | "low";

export function coachBand(score: number): CoachBand {
  return score >= 90 ? "excellent" : score >= 70 ? "good" : score >= 40 ? "fair" : "low";
}

/** Marketing filler in either language: it says nothing about who, what or how. */
const BUZZ =
  /devrim|oyun[\s.-]?de[gğ]i[sş]tir|[cç][iı][gğ][iı]r[\s-]?a[cç]|yenilik[cç]i|e[sş]siz|benzersiz|game[\s-]?chang|next[\s-]?gen|cutting[\s-]?edge|state[\s-]?of[\s-]?the[\s-]?art|innovative|revolution|disrupt|world[\s-]?class|best[\s-]?in[\s-]?class|synerg|seamless/i;

/** A USP that is only an adjective ("daha iyi", "faster") says nothing a competitor could not say. */
const GENERIC_USP =
  /^(daha\s+)?(iyi|en\s+iyi|kolay|h[iı]zl[iı]|basit|ucuz|kaliteli|g[uü]venli|modern)\.?$|^(better|best|easy|easier|fast|faster|simple|simpler|cheap|cheaper|quality|secure|modern)\.?$/i;

const clean = (v: string | undefined | null) => (v ?? "").trim();
const size = (v: readonly string[] | undefined | null) => (v ?? []).length;

export function coachInput(s: CoachInput): CoachResult {
  const items: CoachItem[] = [];

  // 1) Project name — 10
  {
    const ok = clean(s.name).length > 2;
    items.push({ key: "name", step: 1, weight: 10, points: ok ? 10 : 0, state: ok ? "pass" : "fail", tip: ok ? "name.ok" : "name.missing" });
  }

  // 2) One-line pitch — 20
  {
    const p = clean(s.pitch);
    let points: number;
    let state: CoachState;
    let tip: CoachTip;
    if (!p) [points, state, tip] = [0, "fail", "pitch.empty"];
    else if (p.length < 20) [points, state, tip] = [8, "warn", "pitch.short"];
    else if (BUZZ.test(p)) [points, state, tip] = [10, "warn", "pitch.buzz"];
    else if (p.length < 45) [points, state, tip] = [14, "warn", "pitch.medium"];
    else [points, state, tip] = [20, "pass", "pitch.ok"];
    items.push({ key: "pitch", step: 1, weight: 20, points, state, tip });
  }

  // 3) Detailed description — 15
  {
    const d = clean(s.description);
    let points: number;
    let state: CoachState;
    let tip: CoachTip;
    if (d.length < 20) [points, state, tip] = [0, "fail", "description.empty"];
    else if (d.length < 90) [points, state, tip] = [8, "warn", "description.short"];
    else [points, state, tip] = [15, "pass", "description.ok"];
    items.push({ key: "description", step: 1, weight: 15, points, state, tip });
  }

  // 4) Target audience — 15 (role 8 + pain 7; budget is optional)
  {
    const role = clean(s.audience?.role).length > 1;
    const pain = clean(s.audience?.pain).length > 1;
    const points = (role ? 8 : 0) + (pain ? 7 : 0);
    const state: CoachState = role && pain ? "pass" : role || pain ? "warn" : "fail";
    const tip: CoachTip = state === "pass" ? "audience.ok" : state === "warn" ? "audience.partial" : "audience.empty";
    items.push({ key: "audience", step: 1, weight: 15, points, state, tip });
  }

  // 5) Competitors — 5
  {
    const filled = (s.competitors ?? []).filter((c) => clean(c).length > 0).length;
    const [points, state, tip]: [number, CoachState, CoachTip] =
      filled === 0 ? [0, "fail", "competitors.none"] : filled === 1 ? [3, "warn", "competitors.one"] : [5, "pass", "competitors.ok"];
    items.push({ key: "competitors", step: 1, weight: 5, points, state, tip });
  }

  // 6) USP — 10
  {
    const u = clean(s.usp);
    const generic = u.length > 0 && (u.length < 8 || GENERIC_USP.test(u));
    const [points, state, tip]: [number, CoachState, CoachTip] = !u ? [0, "fail", "usp.empty"] : generic ? [4, "warn", "usp.generic"] : [10, "pass", "usp.ok"];
    items.push({ key: "usp", step: 1, weight: 10, points, state, tip });
  }

  // 7) Stack — 5 (how many of the seven layers have a choice; a landing page or an automation needs only a few)
  {
    const layers = [s.frontend, s.backend, s.database, s.auth, s.ai, s.realtime, s.search].filter((l) => size(l) > 0).length;
    const [points, state, tip]: [number, CoachState, CoachTip] =
      layers === 0 ? [0, "fail", "stack.none"] : layers < ENOUGH_STACK_LAYERS ? [3, "warn", "stack.partial"] : [5, "pass", "stack.ok"];
    items.push({ key: "stack", step: 2, weight: 5, points, state, tip });
  }

  // 8) Features — 10
  {
    const n = size(s.features);
    const [points, state, tip]: [number, CoachState, CoachTip] = n === 0 ? [0, "fail", "features.none"] : n < ENOUGH_FEATURES ? [5, "warn", "features.few"] : [10, "pass", "features.ok"];
    items.push({ key: "features", step: 3, weight: 10, points, state, tip });
  }

  // 9) Experts — 10
  {
    const n = size(s.experts);
    const [points, state, tip]: [number, CoachState, CoachTip] = n === 0 ? [0, "fail", "experts.none"] : n < MIN_EXPERTS ? [5, "warn", "experts.few"] : [10, "pass", "experts.ok"];
    items.push({ key: "experts", step: 4, weight: 10, points, state, tip });
  }

  const score = Math.min(100, items.reduce((sum, it) => sum + it.points, 0));
  return { score, items };
}
