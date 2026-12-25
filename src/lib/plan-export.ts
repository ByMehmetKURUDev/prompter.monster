/**
 * Exporting the project plan to the user's own project tool (4.31): CSV for tools that import a spreadsheet (column
 * mapping happens in the tool), a Markdown checklist that pastes as to-dos into Notion, GitHub and the like, JSON, and
 * the same webhook path as the social pack. No AI, no network here; dates are working days from a chosen start.
 */
import type { PlanTask, ProjectPlan, TaskStatus } from "./project-plan";
import type { StudioState } from "./types";

export interface PlanRow {
  id: string;
  n: number;
  title: string;
  description: string;
  phase: "mvp" | "v2";
  status: TaskStatus;
  estimateDays: string;
  startDate: string;
  dueDate: string;
  dependsOn: string;
  labels: string;
}

/** Adds `n` working days (Mon–Fri) to an ISO date; n = 0 rolls a weekend forward to Monday. */
export function addWorkdays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  const weekend = () => t.getUTCDay() === 0 || t.getUTCDay() === 6;
  while (weekend()) t.setUTCDate(t.getUTCDate() + 1);
  let left = Math.max(0, Math.round(n));
  while (left > 0) {
    t.setUTCDate(t.getUTCDate() + 1);
    if (!weekend()) left--;
  }
  return t.toISOString().slice(0, 10);
}

function describe(s: StudioState, t: PlanTask, plan: ProjectPlan): string {
  const tr = s.lang !== "EN";
  const deps = t.deps.map((d) => plan.tasks.find((x) => x.id === d)).filter(Boolean) as PlanTask[];
  // The output is often also the first acceptance criterion; list it once.
  const acc = t.acceptance.filter((a) => a.trim() !== t.out.trim());
  return [
    t.out,
    acc.length ? `${tr ? "Kabul ölçütleri" : "Acceptance criteria"}:\n${acc.map((a) => `- ${a}`).join("\n")}` : "",
    deps.length ? `${tr ? "Önce" : "After"}: ${deps.map((x) => `${x.n}. ${x.title}`).join(", ")}` : "",
    `${tr ? "Tahmin" : "Estimate"}: ${t.days[0]}–${t.days[1]} ${tr ? "iş günü" : "working days"}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function planRows(s: StudioState, plan: ProjectPlan, statusOf: (id: string) => TaskStatus, start: string, onlyMvp = false): PlanRow[] {
  return plan.tasks
    .filter((t) => !onlyMvp || t.phase === "mvp")
    .map((t) => ({
      id: t.id,
      n: t.n,
      title: `${t.n}. ${t.title}`,
      description: describe(s, t, plan),
      phase: t.phase,
      status: statusOf(t.id),
      estimateDays: `${t.days[0]}-${t.days[1]}`,
      startDate: addWorkdays(start, t.start),
      // the end is exclusive in the plan (start 0, end 2 = two days), so the last working day is end − 1
      dueDate: addWorkdays(start, Math.max(t.start, t.end - 1)),
      dependsOn: t.deps.map((d) => String(plan.tasks.find((x) => x.id === d)?.n ?? "")).filter(Boolean).join(" "),
      labels: [t.phase === "mvp" ? "MVP" : "v2", t.stepTitle].join(", "),
    }));
}

const STATUS_LABEL: Record<TaskStatus, { tr: string; en: string }> = {
  todo: { tr: "Yapılacak", en: "To Do" },
  doing: { tr: "Sürüyor", en: "In Progress" },
  done: { tr: "Bitti", en: "Done" },
  blocked: { tr: "Engelli", en: "Blocked" },
};

function cell(v: string): string {
  return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/** One row per task. English headers, because most import screens pre-map English column names. */
export function planCsv(rows: PlanRow[], lang: "TR" | "EN"): string {
  const head = ["Summary", "Description", "Status", "Phase", "Estimate (days)", "Start date", "Due date", "Depends on", "Labels"];
  const body = rows.map((r) =>
    [r.title, r.description, lang === "EN" ? STATUS_LABEL[r.status].en : STATUS_LABEL[r.status].tr, r.phase.toUpperCase(), r.estimateDays, r.startDate, r.dueDate, r.dependsOn, r.labels]
      .map(cell)
      .join(","),
  );
  return [head.join(","), ...body].join("\r\n") + "\r\n";
}

/** A Markdown checklist: pasting it into Notion or a GitHub issue gives one to-do per task. */
export function planChecklist(s: StudioState, rows: PlanRow[]): string {
  const tr = s.lang !== "EN";
  const title = `${s.name || (tr ? "Proje" : "Project")} — ${tr ? "plan" : "plan"}`;
  const lines = rows.map((r) => `- [${r.status === "done" ? "x" : " "}] ${r.title} (${r.startDate} → ${r.dueDate}${r.phase === "v2" ? ", v2" : ""})`);
  return [`# ${title}`, "", ...lines, ""].join("\n");
}
