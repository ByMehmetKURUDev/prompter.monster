import assert from "node:assert/strict";
import { test } from "node:test";
import { ALL_PROJECT_TYPES, EMPTY_STATE, EMPTY_STATE_EN, EXPERTS, FEATURE_GROUPS, STACK, TEMPLATES, type StackKey } from "@/lib/data";
import { MIN_EXPERTS, coachInput } from "@/lib/input-coach";
import { TEMPLATE_BODIES, templatePatch } from "@/lib/templates";

const TYPE_IDS = new Set(ALL_PROJECT_TYPES.map((p) => p.id));
const EXPERT_IDS = new Set(EXPERTS.map((e) => e.id));
const FEATURES = new Set(FEATURE_GROUPS.flatMap((g) => g.items));
// Turkish letters that English text never has: "ödeme" matches, "payment" does not.
const TURKISH = /[çğıöşüÇĞİÖŞÜ]/;

test("there are 20 templates, each with a body and a known project type", () => {
  assert.equal(TEMPLATES.length, 20);
  assert.equal(new Set(TEMPLATES.map((t) => t.id)).size, TEMPLATES.length);
  for (const t of TEMPLATES) {
    assert.ok(TEMPLATE_BODIES[t.id], `no body for ${t.id}`);
    assert.ok(TYPE_IDS.has(t.type), `${t.id}: unknown project type ${t.type}`);
    assert.ok(t.tr.trim() && t.en.trim(), `${t.id}: missing label`);
  }
  assert.deepEqual(Object.keys(TEMPLATE_BODIES).sort(), TEMPLATES.map((t) => t.id).sort());
});

for (const lang of ["TR", "EN"] as const) {
  test(`every template fills a complete ${lang} project from known options`, () => {
    for (const t of TEMPLATES) {
      const p = templatePatch(t.id, lang);
      assert.ok(p, `${t.id}: no patch`);
      assert.equal(p.projectType, t.type);
      assert.equal(p.name, "", `${t.id}: the name stays the user's`);
      assert.ok((p.experts ?? []).length >= MIN_EXPERTS, `${t.id}: fewer than ${MIN_EXPERTS} experts`);
      for (const e of p.experts ?? []) assert.ok(EXPERT_IDS.has(e), `${t.id}: unknown expert ${e}`);
      for (const f of p.features ?? []) assert.ok(FEATURES.has(f), `${t.id}: feature "${f}" is not in Step 3`);
      for (const key of Object.keys(STACK) as StackKey[]) {
        for (const v of (p[key] as string[] | undefined) ?? []) assert.ok((STACK[key] as readonly string[]).includes(v), `${t.id}: "${v}" is not a ${key} option`);
      }
      const idea = [p.pitch, p.description, p.usp, p.audience?.role, p.audience?.pain].join(" ");
      if (lang === "EN") assert.ok(!TURKISH.test(idea), `${t.id}: Turkish letters in the English idea text`);
      // With a name, a template is a complete project: the Input Coach rates it excellent.
      const base = lang === "EN" ? EMPTY_STATE_EN : EMPTY_STATE;
      const { score } = coachInput({ ...base, ...p, name: "Test" });
      assert.ok(score >= 90, `${t.id} (${lang}) scores ${score}`);
    }
  });
}

test("an unknown template gives no patch", () => {
  assert.equal(templatePatch("no-such-template"), null);
});
