import assert from "node:assert/strict";
import { test } from "node:test";
import { quickStartState } from "@/lib/type-presets";
import { buildPlan } from "@/lib/project-plan";
import { addWorkdays, planChecklist, planCsv, planRows } from "@/lib/plan-export";

const s = { ...quickStartState("booking", "TR")!, name: "Kuaför Randevu" };
const plan = buildPlan(s);

test("working days skip weekends", () => {
  assert.equal(addWorkdays("2026-12-25", 1), "2026-12-28"); // Fri + 1 = Mon
  assert.equal(addWorkdays("2026-12-26", 0), "2026-12-28"); // Sat rolls to Mon
  assert.equal(addWorkdays("2026-12-28", 5), "2027-01-04");
});

test("one row per task; due date never before start date", () => {
  const rows = planRows(s, plan, () => "todo", "2026-12-28");
  assert.equal(rows.length, plan.tasks.length);
  for (const r of rows) assert.ok(r.dueDate >= r.startDate, `${r.title} ${r.startDate} ${r.dueDate}`);
  assert.ok(planRows(s, plan, () => "todo", "2026-12-28", true).every((r) => r.phase === "mvp"));
});

test("CSV has a header and one line per task; checklist marks done tasks", () => {
  const rows = planRows(s, plan, (id) => (id === plan.tasks[0].id ? "done" : "todo"), "2026-12-28");
  const csv = planCsv(rows, "TR");
  assert.ok(csv.startsWith("Summary,Description,Status,"));
  assert.ok(csv.includes("Bitti"));
  const md = planChecklist(s, rows);
  assert.ok(md.includes("- [x] 1."));
  assert.equal(md.split("\n").filter((l) => l.startsWith("- [")).length, rows.length);
});
