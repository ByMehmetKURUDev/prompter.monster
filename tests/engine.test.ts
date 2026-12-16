// The prompt engines' output, pinned: every project type × language × format × engine is built the way the Studio
// builds it (expert prompts, the master prompt and the project files) and compared with tests/engine.snapshot.json.
// After an intended change to the engines, rewrite the snapshot with: UPDATE_SNAPSHOTS=1 npm test
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { ALL_PROJECT_TYPES, DEFAULT_STATE, DEFAULT_STATE_EN, FORMATS } from "@/lib/data";
import * as lib from "@/lib/prompt-lib";
import { quickStartState } from "@/lib/type-presets";
import type { OutputFormat, StudioState } from "@/lib/types";

const ROOT = process.env.PM_ROOT ?? process.cwd();
const SNAPSHOT = join(ROOT, "tests", "engine.snapshot.json");
const UPDATE = process.env.UPDATE_SNAPSHOTS === "1";
const ENGINES = ["v2", "v1"] as const;
const LANGS = ["TR", "EN"] as const;

/** Leftovers of a template literal or an object that slipped into a prompt. */
const BROKEN = [/\bundefined\b/, /\[object Object\]/, /\bNaN\b/, /\$\{/];

/** The type's quick start with the sample idea of the language (the project a first visit sees, per type). */
function stateFor(type: string, lang: "TR" | "EN", format: OutputFormat): StudioState {
  const sample = lang === "EN" ? DEFAULT_STATE_EN : DEFAULT_STATE;
  const preset = quickStartState(type, lang) ?? { ...sample, projectType: type };
  return {
    ...preset,
    name: sample.name,
    pitch: sample.pitch,
    description: sample.description,
    audience: { ...sample.audience },
    competitors: [...sample.competitors],
    usp: sample.usp,
    lang,
    format,
  };
}

/** Unbalanced XML tags outside code fences, or null. */
function xmlProblem(text: string): string | null {
  const stack: string[] = [];
  // An opening, closing or self-closing tag: "<role>", "</role>", "<br/>"; not "a < b" or "<= 3".
  const tag = /<(\/?)([a-zA-Z_][\w-]*)(\s[^<>]*)?(\/?)>/g;
  // Fenced code blocks (```...```) are examples, not structure.
  const body = text.replace(/```[\s\S]*?```/g, "");
  for (const m of body.matchAll(tag)) {
    if (m[4] === "/") continue;
    if (m[1] === "/") {
      const top = stack.pop();
      if (top !== m[2]) return `</${m[2]}> closes <${top ?? "nothing"}>`;
    } else stack.push(m[2]);
  }
  return stack.length ? `unclosed <${stack.join(">, <")}>` : null;
}

const hash = (text: string) => createHash("sha256").update(text).digest("hex").slice(0, 16);

test("prompt engines: output is clean, Claude XML is balanced and nothing changed unnoticed", () => {
  const now: Record<string, string> = {};
  const problems: string[] = [];
  for (const engine of ENGINES) {
    lib.setPromptEngine(engine);
    for (const { id: type } of ALL_PROJECT_TYPES) {
      for (const lang of LANGS) {
        for (const format of FORMATS) {
          const s = stateFor(type, lang, format);
          const key = `${engine}|${type}|${lang}|${format}`;
          const parts: Record<string, string> = { mega: lib.buildMegaPrompt(s) };
          for (const e of s.experts) parts[`expert:${e}`] = lib.buildExpertPrompt(s, e);
          // prompt-monster.json carries the time it was made ("generatedAt": "2026-…Z"); that line is not output.
          for (const [path, body] of Object.entries(lib.buildProjectFiles(s))) parts[`file:${path}`] = body.replace(/"generatedAt": "[^"]*"/g, '"generatedAt": "…"');
          for (const [part, text] of Object.entries(parts)) {
            if (!text.trim()) problems.push(`${key} ${part}: empty`);
            for (const re of BROKEN) if (re.test(text)) problems.push(`${key} ${part}: contains ${re}`);
            if (engine === "v2" && format === "Claude XML" && !part.startsWith("file:")) {
              const x = xmlProblem(text);
              if (x) problems.push(`${key} ${part}: ${x}`);
            }
          }
          now[key] = hash(JSON.stringify(parts));
        }
      }
    }
  }
  lib.setPromptEngine("v2");
  assert.deepEqual(problems.slice(0, 20), [], `${problems.length} problems`);

  if (UPDATE || !existsSync(SNAPSHOT)) {
    writeFileSync(SNAPSHOT, `${JSON.stringify(now, null, 1)}\n`);
    console.log(`engine snapshot written: ${Object.keys(now).length} combinations`);
    return;
  }
  const before = JSON.parse(readFileSync(SNAPSHOT, "utf8")) as Record<string, string>;
  const changed = Object.keys({ ...before, ...now }).filter((k) => before[k] !== now[k]);
  assert.deepEqual(changed.slice(0, 20), [], `${changed.length} combinations changed. If the change is intended: UPDATE_SNAPSHOTS=1 npm test`);
});
