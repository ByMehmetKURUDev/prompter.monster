import assert from "node:assert/strict";
import { test } from "node:test";
import { architectureMermaid, architectureOf } from "@/lib/architecture";
import { byokRequest, isByokConfig, sseText } from "@/lib/byok";
import { costEstimate } from "@/lib/cost";
import { lineDiff } from "@/lib/line-diff";
import { ALL_PROJECT_TYPES, TEMPLATES } from "@/lib/data";
import { buildPlan, changePrompt, offerDraft, prTemplate, taskPrompt, verifyPrompt } from "@/lib/project-plan";
import { stackLines } from "@/lib/prompt-kb";
import { templatePatch } from "@/lib/templates";
import { quickStartState } from "@/lib/type-presets";
import type { StudioState } from "@/lib/types";

const TURKISH = /[çğıöşüÇĞİÖŞÜ]/;

function projects(): { label: string; s: StudioState }[] {
  const out: { label: string; s: StudioState }[] = [];
  for (const lang of ["TR", "EN"] as const) {
    for (const p of ALL_PROJECT_TYPES) out.push({ label: `${p.id}/${lang}`, s: { ...quickStartState(p.id, lang), lang, name: "Demo" } as StudioState });
    for (const t of TEMPLATES) {
      const base = quickStartState(t.type, lang);
      out.push({ label: `tpl:${t.id}/${lang}`, s: { ...base, ...templatePatch(t.id, lang), lang, name: "Demo" } as StudioState });
    }
  }
  return out;
}

test("every project gets a consistent plan: unique ids, known dependencies, order respected", () => {
  for (const { label, s } of projects()) {
    const plan = buildPlan(s);
    assert.ok(plan.tasks.length >= 5, `${label}: only ${plan.tasks.length} tasks`);
    const ids = plan.tasks.map((x) => x.id);
    assert.equal(new Set(ids).size, ids.length, `${label}: duplicate task ids`);
    const byId = new Map(plan.tasks.map((x) => [x.id, x]));
    for (const x of plan.tasks) {
      assert.ok(x.days[0] > 0 && x.days[1] >= x.days[0], `${label}/${x.id}: bad estimate`);
      assert.ok(x.acceptance.length > 0 && x.acceptance.every((a) => a.trim()), `${label}/${x.id}: no acceptance criteria`);
      for (const d of x.deps) {
        const dep = byId.get(d);
        assert.ok(dep, `${label}/${x.id}: unknown dependency ${d}`);
        assert.ok(x.start >= dep.end - 1e-9, `${label}/${x.id} starts before ${d} ends`);
      }
    }
    const launch = byId.get("launch");
    assert.ok(launch, `${label}: no launch task`);
    for (const x of plan.tasks.filter((y) => y.phase === "mvp" && y.id !== "launch")) assert.ok(launch.deps.includes(x.id), `${label}: launch doesn't wait for ${x.id}`);
    for (const x of plan.tasks.filter((y) => y.phase === "v2")) assert.ok(x.start >= launch.end - 1e-9, `${label}/${x.id}: v2 before launch`);
    assert.ok(plan.soloDays.mvp >= plan.criticalDays.mvp - 1e-9, `${label}: critical path longer than the solo sum`);
    assert.ok(plan.risks.length >= 1);
  }
});

test("task, verify and PR prompts are complete and in the project's language", () => {
  for (const { label, s } of projects()) {
    const plan = buildPlan(s);
    for (const x of plan.tasks) {
      const tp = taskPrompt(s, plan, x);
      assert.ok(tp.includes(x.title), `${label}/${x.id}: title missing from the task prompt`);
      for (const a of x.acceptance) assert.ok(tp.includes(a), `${label}/${x.id}: criterion missing`);
      const vp = verifyPrompt(s, x);
      const pr = prTemplate(s, x);
      assert.ok(!/undefined|null|\[object Object\]/.test(tp + vp + pr), `${label}/${x.id}: broken text`);
      if (s.lang === "EN") {
        // Feature names and the user's own idea text may carry anything; the frame around them is English.
        const frame = [tp, vp, pr].join("\n").replace(x.title, "").replace(s.description, "").replace(s.pitch, "");
        const lines = frame.split("\n").filter((l) => /^(#|- \[|Run |Do not|Finish|First|Change|Add|Never|Apply)/.test(l));
        for (const l of lines) assert.ok(!TURKISH.test(l), `${label}/${x.id}: Turkish in EN frame: ${l}`);
      }
    }
    assert.ok(changePrompt(s, "Add CSV export").includes("CSV export"));
    const offer = offerDraft(s, plan, { client: "ACME", dayRate: 400, currency: "USD", buffer: 1.3, phase: "mvp" });
    assert.ok(/\d/.test(offer) && offer.includes("ACME"), `${label}: offer draft`);
  }
});

test("architecture puts every picked technology in exactly one layer and draws valid Mermaid", () => {
  for (const { label, s } of projects()) {
    const layers = architectureOf(s);
    const names = layers.flatMap((l) => l.items.map((i) => i.name));
    for (const l of stackLines(s)) assert.equal(names.filter((n) => n === l.name).length, 1, `${label}: ${l.name}`);
    const m = architectureMermaid(s);
    assert.ok(m.startsWith("flowchart LR"));
    assert.equal((m.match(/subgraph /g) ?? []).length, layers.length);
    assert.equal((m.match(/\bend\b/g) ?? []).length, layers.length, `${label}: unbalanced subgraphs`);
    assert.ok(!/\["\s*"\]/.test(m), `${label}: empty node label`);
  }
});

test("cost estimate lists each service once with a source", () => {
  for (const { label, s } of projects()) {
    const c = costEstimate(s);
    assert.equal(new Set(c.rows.map((r) => r.service)).size, c.rows.length, `${label}: duplicate rows`);
    for (const r of c.rows) assert.ok(r.source.startsWith("https://"), `${label}: ${r.service} has no source`);
    assert.ok(Number.isFinite(c.paidTotal) && c.paidTotal >= 0);
    for (const a of c.ai) assert.ok(a.per1000 > 0);
  }
});

test("own-key requests: Anthropic gets the browser header, others are OpenAI-compatible", () => {
  const a = byokRequest({ provider: "anthropic", apiKey: "sk-ant-x", model: "" }, "sys", "hi", 50, true);
  assert.equal(a.url, "https://api.anthropic.com/v1/messages");
  const ah = a.init.headers as Record<string, string>;
  assert.equal(ah["anthropic-dangerous-direct-browser-access"], "true");
  assert.equal(ah["x-api-key"], "sk-ant-x");
  assert.equal(JSON.parse(String(a.init.body)).system, "sys");
  const o = byokRequest({ provider: "custom", apiKey: "", model: "llama3.2", baseUrl: "http://localhost:11434/v1/" }, "sys", "hi", 50, false);
  assert.equal(o.url, "http://localhost:11434/v1/chat/completions");
  assert.equal((o.init.headers as Record<string, string>).authorization, undefined);
  assert.equal(JSON.parse(String(o.init.body)).messages[0].role, "system");
  assert.equal(sseText("anthropic", JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text: "Mer" } })), "Mer");
  assert.equal(sseText("openrouter", JSON.stringify({ choices: [{ delta: { content: "haba" } }] })), "haba");
  assert.equal(sseText("openrouter", "[DONE]"), "");
  assert.ok(!isByokConfig({ provider: "anthropic", apiKey: "", model: "" }));
  assert.ok(!isByokConfig({ provider: "custom", apiKey: "", model: "x", baseUrl: "not a url" }));
  assert.ok(isByokConfig({ provider: "custom", apiKey: "", model: "x", baseUrl: "http://localhost:1234/v1" }));
});

test("lineDiff marks added and removed lines", () => {
  const d = lineDiff("a\nb\nc", "a\nc\nd");
  assert.deepEqual(
    d.filter((x) => x.kind !== "same"),
    [
      { kind: "del", text: "b" },
      { kind: "add", text: "d" },
    ],
  );
  assert.equal(lineDiff("x\ny", "x\ny").every((x) => x.kind === "same"), true);
});
