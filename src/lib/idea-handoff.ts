/**
 * Home page idea box → Studio, the parts too big or too optional for the URL: attached file text, a GitHub repo's
 * README, Plan mode and the advanced choices. Kept in sessionStorage (this tab only) and read once by the Studio.
 * Nothing here is sent to our server.
 */
import type { OutputFormat, OutputLang } from "./types";

export const HANDOFF_KEY = "pm.ideaHandoff.v1";
export const EXTRA_MAX = 8000;

export interface IdeaHandoff {
  /** Attached file text and imported README, already labelled, at most EXTRA_MAX characters. */
  extra: string;
  /** A project name from an imported repository (empty = derive from the idea). */
  name: string;
  /** Open the Project space → Plan instead of the build prompt. */
  plan: boolean;
  lang: OutputLang | null;
  format: OutputFormat | null;
}

export function saveHandoff(h: IdeaHandoff): void {
  try {
    sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({ ...h, extra: h.extra.slice(0, EXTRA_MAX) }));
  } catch {
    /* private mode / quota: the idea still travels in the URL */
  }
}

/** Reads and removes the hand-off (a reload must not apply it twice). */
export function takeHandoff(): IdeaHandoff | null {
  try {
    const raw = sessionStorage.getItem(HANDOFF_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(HANDOFF_KEY);
    const v = JSON.parse(raw) as Partial<IdeaHandoff>;
    return {
      extra: typeof v.extra === "string" ? v.extra.slice(0, EXTRA_MAX) : "",
      name: typeof v.name === "string" ? v.name.slice(0, 60) : "",
      plan: v.plan === true,
      lang: v.lang === "TR" || v.lang === "EN" ? v.lang : null,
      format: v.format === "ChatGPT Markdown" || v.format === "Claude XML" ? v.format : null,
    };
  } catch {
    return null;
  }
}

/** owner/repo from a GitHub URL or "owner/repo"; null when it isn't one. */
export function parseGithubRepo(input: string): { owner: string; repo: string } | null {
  const s = input.trim().replace(/\.git$/, "").replace(/\/+$/, "");
  const m = s.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})(?:\/.*)?$/) ?? s.match(/^([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})$/);
  return m ? { owner: m[1], repo: m[2] } : null;
}

/** Text-like files the browser can read as-is. */
export const TEXT_FILE = /\.(txt|md|markdown|json|csv|tsv|yml|yaml|xml|html?|js|jsx|ts|tsx|py|rb|go|rs|java|kt|swift|php|sql|toml|ini|env\.example)$/i;
