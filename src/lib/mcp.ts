/**
 * Prompter.Monster MCP server — tool catalogue and JSON-RPC dispatcher (transport: /api/mcp, Streamable HTTP, stateless).
 * Every tool reuses api-core / ai, so the Studio, the REST API and MCP always produce the same prompts.
 */
import { z } from "zod";
import { AiRouteError, complete, guard } from "./ai";
import { REFINE_SYSTEM, refineUserMessage } from "./ai-prompts";
import { ApiInputError, GenerateInput, SITE, expertList, exportFiles, generate, listTypes, typePreset, type GenerateInputT } from "./api-core";
import type { ApiIdentity } from "./api-keys";
import { COMPLIANCE, EXPERTS, FORMATS, MONETIZATION, PAYMENTS, PROJECT_CATEGORIES } from "./data";
import { getShared } from "./share";
import { buildPlan, prTemplate, taskPrompt, verifyPrompt, TASK_STATUSES, type PlanTask, type TaskStatus } from "./project-plan";
import { adminConfigured, createAdminClient } from "./supabase/admin";
import { teamRulesFor } from "./team-server";
import type { StudioState } from "./types";

export const MCP_PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"] as const;
export const MCP_SERVER_INFO = { name: "prompt-monster", title: "Prompter.Monster", version: "4.5.0", websiteUrl: `${SITE}/developers` };
const KEYS_URL = `${SITE}/account/api`;

export const MCP_INSTRUCTIONS = [
  "Prompter.Monster turns a product idea into a production-grade master build prompt for AI coding tools (Claude Code, Cursor, v0, Lovable, Bolt, ChatGPT).",
  "Typical flow: list_project_types → pick the closest projectType → generate_build_prompt (free, deterministic, no AI credits) → export_files for CLAUDE.md / AGENTS.md / .cursorrules (Monster Pro) → optionally refine_prompt (spends AI credits, needs an API key).",
  "Building a saved project (needs an API key): list_my_projects → get_project_plan → get_task (next open task's prompt) → do the work → update_task_status doing/done → repeat.",
  "Fill name, a one-line pitch and a 100–200 word description; pass 5–12 concrete v1 features; name the audience's role and pain. Leave stack/experts empty to use the project type's presets.",
  `Without an API key the Free plan applies (3 experts, ChatGPT Markdown or Claude XML, no file exports). Keys: ${KEYS_URL}`,
].join("\n");

/* ───────────── JSON-RPC types ───────────── */

type Id = string | number | null;
export interface RpcRequest {
  jsonrpc: "2.0";
  id?: Id;
  method: string;
  params?: Record<string, unknown>;
}
export type RpcResponse = { jsonrpc: "2.0"; id: Id; result: unknown } | { jsonrpc: "2.0"; id: Id; error: { code: number; message: string; data?: unknown } };

export const rpcResult = (id: Id, result: unknown): RpcResponse => ({ jsonrpc: "2.0", id, result });
export const rpcError = (id: Id, code: number, message: string, data?: unknown): RpcResponse => ({ jsonrpc: "2.0", id, error: { code, message, ...(data === undefined ? {} : { data }) } });

export function isRequest(m: unknown): m is RpcRequest & { id: Id } {
  return Boolean(m && typeof m === "object" && (m as RpcRequest).jsonrpc === "2.0" && typeof (m as RpcRequest).method === "string" && "id" in (m as object));
}
export function isNotification(m: unknown): m is RpcRequest {
  return Boolean(m && typeof m === "object" && (m as RpcRequest).jsonrpc === "2.0" && typeof (m as RpcRequest).method === "string" && !("id" in (m as object)));
}

/* ───────────── Tools ───────────── */

interface TextContent {
  type: "text";
  text: string;
}
export interface ToolResult {
  content: TextContent[];
  isError?: boolean;
}
export interface ToolCtx {
  req: Request;
  identity: ApiIdentity | null;
  /** Set when the per-minute limit refused this request (tools/call only). */
  rateLimited?: string;
}
interface ToolDef {
  name: string;
  title: string;
  description: string;
  /** Built per request: enums (experts, categories) follow the admin catalog. */
  inputSchema: () => Record<string, unknown>;
  annotations: { title: string; readOnlyHint?: boolean; destructiveHint?: boolean; idempotentHint?: boolean; openWorldHint?: boolean };
  run: (args: Record<string, unknown>, ctx: ToolCtx) => Promise<ToolResult>;
}

const text = (t: string): TextContent => ({ type: "text", text: t });
const ok = (...blocks: string[]): ToolResult => ({ content: blocks.map(text) });
const fail = (msg: string): ToolResult => ({ content: [text(msg)], isError: true });

const strArr = (description: string, maxItems: number, items: Record<string, unknown> = { type: "string" }) => ({ type: "array", items, maxItems, description });

const STACK_SCHEMA = {
  type: "object",
  description: "Tech stack per layer (omit to use the project type's suggestion).",
  properties: {
    frontend: strArr("e.g. Next.js 16, Tailwind, shadcn/ui", 4),
    backend: strArr("e.g. Next.js Route Handlers, Hono", 4),
    database: strArr("e.g. Supabase Postgres", 4),
    auth: strArr("e.g. Supabase Auth, Clerk", 3),
    ai: strArr("e.g. Claude Sonnet 5, OpenAI embeddings", 4),
    realtime: strArr("Realtime / infra, e.g. Cloudflare Workers, Upstash", 4),
    search: strArr("e.g. pgvector, Algolia", 3),
  },
};

/** JSON Schema mirroring api-core's GenerateInput (kept by hand so descriptions can guide the model). Also used by the OpenAPI spec. */
export function generateSchema(withOutput: boolean, outputs: string[] = ["mega", "experts"]) {
  return {
    type: "object",
    properties: {
      name: { type: "string", description: "Product name.", maxLength: 120 },
      pitch: { type: "string", description: "One-line pitch (what + for whom + outcome), ≤300 chars.", maxLength: 300 },
      description: { type: "string", description: "What the product does, 100–200 words: core loop, key screens, what makes v1 done.", maxLength: 4000 },
      projectType: { type: "string", description: "Project type id from list_project_types (applies stack, feature, expert and payment presets)." },
      audience: {
        type: "object",
        description: "Target user.",
        properties: {
          role: { type: "string", description: "Who, e.g. 'freelance designers in the EU'" },
          pain: { type: "string", description: "The problem in their words" },
          budget: { type: "string", description: "e.g. '$10–30/mo'" },
        },
      },
      competitors: strArr("Up to 5 competitors or alternatives.", 5),
      usp: { type: "string", description: "Why this wins against the competitors.", maxLength: 400 },
      monetization: strArr(`Revenue model(s), e.g. ${MONETIZATION.slice(0, 3).join(", ")}.`, 6),
      stack: STACK_SCHEMA,
      features: strArr("5–12 concrete v1 features, one per item.", 40),
      payments: strArr("Payment provider ids.", 8, { type: "string", enum: PAYMENTS.map((p) => p.id) }),
      compliance: strArr(`Compliance needs, e.g. ${COMPLIANCE.join(", ")}.`, 6),
      experts: strArr("Expert ids (see list_experts). Free plan: first 3 are kept; Pro: up to 18. Omit to use the project type's picks.", 18, {
        type: "string",
        enum: EXPERTS.map((e) => e.id),
      }),
      format: { type: "string", enum: [...FORMATS], default: "Claude XML", description: "Output format. Free: ChatGPT Markdown, Claude XML. Pro: all five." },
      lang: { type: "string", enum: ["EN", "TR"], default: "EN", description: "Output language." },
      ...(withOutput
        ? {
            output: {
              type: "string",
              enum: outputs,
              default: "mega",
              description: `mega = one master prompt; experts = one prompt per expert${outputs.includes("files") ? "; files = project files for coding agents (Pro)" : ""}.`,
            },
          }
        : {}),
    },
    required: ["name"],
  };
}

function parseGenerate(args: Record<string, unknown>, output: "mega" | "experts" | "files"): GenerateInputT | string {
  const parsed = GenerateInput.safeParse({ ...args, output });
  if (!parsed.success) return `Invalid arguments — ${parsed.error.issues.map((i) => `${i.path.join(".") || "input"}: ${i.message}`).join("; ")}`;
  return parsed.data;
}

const categoryNames = () => PROJECT_CATEGORIES.map((c) => c.cat.replace(/^[^\w]+/u, "").trim());

const TOOLS: ToolDef[] = [
  {
    name: "list_project_types",
    title: "List project types",
    description: "Lists Prompter.Monster's project types (id, name, category, one-line description). Pick the closest id and pass it as projectType to generate_build_prompt.",
    inputSchema: () => ({
      type: "object",
      properties: {
        lang: { type: "string", enum: ["EN", "TR"], default: "EN", description: "Language of names and descriptions." },
        category: { type: "string", enum: categoryNames(), description: "Optional category filter." },
      },
    }),
    annotations: { title: "List project types", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    async run(args) {
      const lang = String(args.lang ?? "EN").toUpperCase() === "TR" ? "TR" : "EN";
      const q = typeof args.category === "string" ? args.category.toLowerCase() : "";
      const rows = listTypes(lang).filter((t) => !q || t.category.toLowerCase().includes(q));
      if (!rows.length) return fail(`No project types match "${args.category}". Categories: ${categoryNames().join(", ")}`);
      return ok(rows.map((t) => `- ${t.id}: ${t.name} (${t.category})${t.description ? ` — ${t.description}` : ""}`).join("\n"));
    },
  },
  {
    name: "get_type_preset",
    title: "Get a project type's preset",
    description: "Returns the preset the Studio applies for a project type: recommended experts, tech stack, v1 features, payments, monetization and compliance.",
    inputSchema: () => ({ type: "object", properties: { id: { type: "string", description: "Project type id from list_project_types." } }, required: ["id"] }),
    annotations: { title: "Get a project type's preset", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    async run(args) {
      const id = String(args.id ?? "");
      const preset = typePreset(id);
      if (!preset) return fail(`Unknown project type "${id}". Call list_project_types first.`);
      return ok(JSON.stringify(preset, null, 2));
    },
  },
  {
    name: "list_experts",
    title: "List expert personas",
    description: "Lists the 18 expert personas (id, role, speciality) that write sections of the build prompt. Free plan: 3 experts per prompt, Pro: all 18.",
    inputSchema: () => ({ type: "object", properties: {} }),
    annotations: { title: "List expert personas", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    async run() {
      return ok(expertList().map((e) => `- ${e.id}: ${e.role} — ${e.spec}`).join("\n"));
    },
  },
  {
    name: "generate_build_prompt",
    title: "Generate a master build prompt",
    description:
      "Builds a production-grade master build prompt from a product idea (PRD, architecture, data model, UX, security, payments, launch — written by expert personas). Deterministic and free: no AI credits. Paste the result into Claude Code, Cursor, v0, Lovable or ChatGPT, or start building from it.",
    inputSchema: () => generateSchema(true),
    annotations: { title: "Generate a master build prompt", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    async run(args, ctx) {
      const input = parseGenerate(args, args.output === "experts" ? "experts" : "mega");
      if (typeof input === "string") return fail(input);
      const r = generate(input, ctx.identity?.plan ?? "free", await teamRulesFor(ctx.identity?.userId));
      const meta = [
        `Plan: ${r.plan} · Type: ${r.projectTypeName} · Format: ${r.format} · Language: ${r.lang} · Experts: ${r.experts.join(", ")}`,
        ...r.notes.map((n) => `Note: ${n}`),
        `Edit in the Studio: ${r.studioUrl}`,
      ].join("\n");
      if (r.prompts) return ok(...Object.entries(r.prompts).map(([id, p]) => `### Expert: ${id}\n\n${p}`), meta);
      return ok(r.megaPrompt ?? "", meta);
    },
  },
  {
    name: "export_files",
    title: "Export project files (Pro)",
    description:
      "Monster Pro: returns ready-to-save project files for coding agents — CLAUDE.md, AGENTS.md, .cursorrules, .github/copilot-instructions.md, .claude/agents/*.md (one subagent per expert), .taskmaster/docs/prd.txt and prompt-monster.json. Write each file to the repository root at the given path.",
    inputSchema: () => generateSchema(false),
    annotations: { title: "Export project files (Pro)", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    async run(args, ctx) {
      if (!ctx.identity) return fail(`export_files needs Monster Pro and an API key. Add "Authorization: Bearer pm_live_…" to the MCP config — keys: ${KEYS_URL}`);
      if (ctx.identity.plan !== "pro") return fail(`export_files is a Monster Pro feature. Upgrade at ${SITE}/pricing — generate_build_prompt stays free.`);
      const input = parseGenerate(args, "files");
      if (typeof input === "string") return fail(input);
      const files = exportFiles(input, ctx.identity.plan, undefined, await teamRulesFor(ctx.identity.userId));
      return ok(
        `${Object.keys(files).length} files — save each at the path shown (relative to the repository root):`,
        ...Object.entries(files).map(([path, body]) => `=== FILE: ${path} ===\n${body}`),
      );
    },
  },
  {
    name: "get_shared_prompt",
    title: "Get a shared prompt",
    description: `Fetches a prompt someone shared on Prompter.Monster (${SITE}/p/<slug>) — pass the slug or the full URL.`,
    inputSchema: () => ({ type: "object", properties: { slug: { type: "string", description: "Share slug or URL, e.g. 'ai-invoice-app-x1y2'." } }, required: ["slug"] }),
    annotations: { title: "Get a shared prompt", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    async run(args) {
      const raw = String(args.slug ?? "").trim();
      const slug = raw.replace(/^.*\/p\//, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
      const s = await getShared(slug);
      if (!s) return fail(`No shared prompt found for "${raw}".`);
      return ok(s.output, `Shared prompt "${s.name}" v${s.version} · ${s.format} · ${s.lang} · experts: ${(s.experts ?? []).join(", ")} · ${SITE}/p/${s.slug}`);
    },
  },
  {
    name: "refine_prompt",
    title: "Refine a prompt with Claude (credits)",
    description:
      "Claude rewrites a build prompt into a strictly better version (same structure; adds acceptance criteria, edge cases, non-functional requirements). Needs an API key; spends 3 AI credits from the key owner's plan (Free: 5/day, Pro: 1,000/month).",
    inputSchema: () => ({
      type: "object",
      properties: {
        prompt: { type: "string", description: "The prompt to improve (50–60,000 chars).", minLength: 50, maxLength: 60000 },
        expertRole: { type: "string", description: "Persona to write as, e.g. 'Staff Engineer / CTO'.", default: "expert" },
        lang: { type: "string", enum: ["EN", "TR"], default: "EN" },
        format: { type: "string", description: "Format to preserve, e.g. 'Claude XML'.", default: "Claude XML" },
      },
      required: ["prompt"],
    }),
    annotations: { title: "Refine a prompt with Claude (credits)", readOnlyHint: true, idempotentHint: false, openWorldHint: true },
    async run(args, ctx) {
      if (!ctx.identity) return fail(`refine_prompt spends AI credits, so it needs an API key: add "Authorization: Bearer pm_live_…" to the MCP config. Create a key at ${KEYS_URL}`);
      const Body = z.object({
        prompt: z.string().min(50).max(60000),
        expertRole: z.string().max(120).default("expert"),
        lang: z.enum(["TR", "EN"]).default("EN"),
        format: z.string().max(40).default("Claude XML"),
      });
      const parsed = Body.safeParse(args);
      if (!parsed.success) return fail(`Invalid arguments — ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
      try {
        const g = await guard(ctx.req, "refine", "mcp", { userId: ctx.identity.userId });
        const out = await complete(g, REFINE_SYSTEM, refineUserMessage(parsed.data));
        const credits = g.monthLimit != null ? `${g.monthLimit - (g.monthUsed ?? 0)} left this month` : `${g.remaining} left today`;
        return ok(out, `Used ${g.cost} AI credits (${g.plan} plan) · ${credits}.`);
      } catch (e) {
        if (e instanceof AiRouteError) return fail(e.message);
        console.error("[mcp:refine]", e);
        return fail("The AI call failed. Your credits were not used — please try again.");
      }
    },
  },
];


/* ───────────── Project plan for the user's own agent (Faz B/C) ───────────── */

const NEED_KEY = `Your saved projects need your API key: add "Authorization: Bearer pm_live_…" to the MCP config. Create a key at ${KEYS_URL}`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function ownedProject(userId: string, projectId: string): Promise<{ id: string; name: string; state: StudioState } | string> {
  if (!UUID.test(projectId)) return "projectId must be a project id from list_my_projects.";
  if (!adminConfigured()) return "Saved projects are not available on this server.";
  const { data } = await createAdminClient().from("projects").select("id,name,state").eq("id", projectId).eq("owner_id", userId).maybeSingle();
  if (!data) return `No project ${projectId} in your library. Call list_my_projects.`;
  return { id: data.id as string, name: data.name as string, state: data.state as StudioState };
}

async function statuses(projectId: string): Promise<Map<string, { status: TaskStatus; note: string | null }>> {
  const { data } = await createAdminClient().from("project_tasks").select("task_id,status,note").eq("project_id", projectId);
  return new Map((data ?? []).map((r) => [r.task_id as string, { status: r.status as TaskStatus, note: (r.note as string | null) ?? null }]));
}

/** The first task that isn't done and whose dependencies are all done. */
function nextTask(tasks: PlanTask[], st: Map<string, { status: TaskStatus }>): PlanTask | null {
  const done = (id: string) => st.get(id)?.status === "done";
  return tasks.find((x) => !done(x.id) && st.get(x.id)?.status !== "blocked" && x.deps.every(done)) ?? null;
}

const PLAN_TOOLS: ToolDef[] = [
  {
    name: "list_my_projects",
    title: "List my saved projects",
    description: "Lists the projects saved in your Prompter.Monster library (needs your API key). Use the id with get_project_plan and get_task.",
    inputSchema: () => ({ type: "object", properties: {} }),
    annotations: { title: "List my saved projects", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    async run(_args, ctx) {
      if (!ctx.identity) return fail(NEED_KEY);
      if (!adminConfigured()) return fail("Saved projects are not available on this server.");
      const { data } = await createAdminClient().from("projects").select("id,name,project_type,updated_at").eq("owner_id", ctx.identity.userId).order("updated_at", { ascending: false }).limit(50);
      if (!data?.length) return ok(`No saved projects yet. Save one in the Studio: ${SITE}/studio`);
      return ok(data.map((p) => `- ${p.name} · ${p.project_type} · id ${p.id} · updated ${String(p.updated_at).slice(0, 10)}`).join("\n"));
    },
  },
  {
    name: "get_project_plan",
    title: "Get a project's plan",
    description: "The project's plan: tasks in order with dependencies, MVP / v2 phase, estimate ranges and each task's current status. Deterministic, no AI credits.",
    inputSchema: () => ({ type: "object", properties: { projectId: { type: "string", description: "Project id from list_my_projects." } }, required: ["projectId"] }),
    annotations: { title: "Get a project's plan", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    async run(args, ctx) {
      if (!ctx.identity) return fail(NEED_KEY);
      const p = await ownedProject(ctx.identity.userId, String(args.projectId ?? ""));
      if (typeof p === "string") return fail(p);
      const plan = buildPlan(p.state);
      const st = await statuses(p.id);
      const next = nextTask(plan.tasks, st);
      const lines = plan.tasks.map((x) => {
        const s = st.get(x.id);
        return `${x.n}. [${s?.status ?? "todo"}] ${x.title} (id ${x.id}; ${x.phase.toUpperCase()}; ${x.days[0]}–${x.days[1]} d${x.deps.length ? `; after ${x.deps.join(", ")}` : ""})${s?.note ? ` — note: ${s.note}` : ""}`;
      });
      return ok(
        [`Plan for "${p.name}" (${plan.tasks.length} tasks; MVP ≈ ${Math.round(plan.soloDays.mvp)} working days solo).`, "", ...lines, "", next ? `Next task: ${next.id} — call get_task.` : "Every task is done or blocked."].join("\n"),
      );
    },
  },
  {
    name: "get_task",
    title: "Get a task's prompt",
    description: "The ready prompt for one task (or the next open one when taskId is omitted), with its acceptance criteria, a self-check prompt and a PR description template. Mark progress with update_task_status.",
    inputSchema: () => ({
      type: "object",
      properties: { projectId: { type: "string", description: "Project id from list_my_projects." }, taskId: { type: "string", description: "Task id from get_project_plan; omit for the next open task." } },
      required: ["projectId"],
    }),
    annotations: { title: "Get a task's prompt", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    async run(args, ctx) {
      if (!ctx.identity) return fail(NEED_KEY);
      const p = await ownedProject(ctx.identity.userId, String(args.projectId ?? ""));
      if (typeof p === "string") return fail(p);
      const plan = buildPlan(p.state);
      const want = String(args.taskId ?? "").trim();
      const task = want ? plan.tasks.find((x) => x.id === want) : nextTask(plan.tasks, await statuses(p.id));
      if (!task) return want ? fail(`No task "${want}". Call get_project_plan for the ids.`) : ok("Every task is done or blocked. Nothing to do next.");
      return ok(taskPrompt(p.state, plan, task), `--- Self-check (run after the work) ---\n${verifyPrompt(p.state, task)}`, `--- PR description ---\n${prTemplate(p.state, task)}`, `When you start, call update_task_status with status "doing"; when every criterion passes, "done".`);
    },
  },
  {
    name: "update_task_status",
    title: "Update a task's status",
    description: "Marks a task todo / doing / done / blocked with an optional short note (≤500 chars, no code). The project owner sees it in the Studio's project area.",
    inputSchema: () => ({
      type: "object",
      properties: {
        projectId: { type: "string" },
        taskId: { type: "string" },
        status: { type: "string", enum: TASK_STATUSES },
        note: { type: "string", maxLength: 500, description: "What happened, e.g. 'tests pass, PR #12'." },
      },
      required: ["projectId", "taskId", "status"],
    }),
    annotations: { title: "Update a task's status", readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(args, ctx) {
      if (!ctx.identity) return fail(NEED_KEY);
      const p = await ownedProject(ctx.identity.userId, String(args.projectId ?? ""));
      if (typeof p === "string") return fail(p);
      const taskId = String(args.taskId ?? "");
      const status = String(args.status ?? "") as TaskStatus;
      if (!TASK_STATUSES.includes(status)) return fail(`status must be one of ${TASK_STATUSES.join(", ")}.`);
      if (!buildPlan(p.state).tasks.some((x) => x.id === taskId)) return fail(`No task "${taskId}". Call get_project_plan for the ids.`);
      const note = typeof args.note === "string" ? args.note.trim().slice(0, 500) || null : null;
      const { error } = await createAdminClient()
        .from("project_tasks")
        .upsert({ project_id: p.id, owner_id: ctx.identity.userId, task_id: taskId, status, note, updated_by: "agent", updated_at: new Date().toISOString() }, { onConflict: "project_id,task_id" });
      if (error) return fail("Couldn't save the status. Please try again.");
      return ok(`"${taskId}" is now ${status}.`);
    },
  },
];

TOOLS.push(...PLAN_TOOLS);

const TOOL_BY_NAME = new Map(TOOLS.map((t) => [t.name, t]));
export const MCP_TOOL_NAMES = TOOLS.map((t) => t.name);

/** Public catalogue (tools/list, the developers page). */
export function toolCatalogue() {
  return TOOLS.map(({ name, title, description, inputSchema, annotations }) => ({ name, title, description, inputSchema: inputSchema(), annotations }));
}

/* ───────────── Prompts (slash commands in Claude Code: /mcp__prompt-monster__new_project) ───────────── */

const PROMPTS = [
  {
    name: "new_project",
    title: "Idea → master build prompt",
    description: "Turns a one-line product idea into a full master build prompt using the Prompter.Monster tools.",
    arguments: [
      { name: "idea", description: "The product idea in a sentence or two.", required: true },
      { name: "lang", description: "Output language: EN (default) or TR.", required: false },
    ],
  },
];

function getPrompt(name: string, args: Record<string, unknown>) {
  if (name !== "new_project") return null;
  const idea = String(args.idea ?? "").trim() || "(ask me for the idea first)";
  const lang = String(args.lang ?? "EN").toUpperCase() === "TR" ? "TR" : "EN";
  return {
    description: PROMPTS[0].description,
    messages: [
      {
        role: "user",
        content: text(
          [
            "Use the Prompter.Monster MCP tools to turn my idea into a master build prompt.",
            "1. Call list_project_types and choose the closest projectType.",
            "2. Draft the inputs: name, one-line pitch, a 100–200 word description, audience (role, pain, budget), 2–3 competitors, the USP, and 5–12 concrete v1 features. Ask me at most 3 short questions only if something essential is missing.",
            `3. Call generate_build_prompt with format "Claude XML" and lang "${lang}". Leave stack and experts empty unless I specified them.`,
            "4. Show me a short summary of the prompt, then ask whether to (a) start building from it here, (b) export the project files with export_files (Pro), or (c) refine it with refine_prompt.",
            "",
            `My idea: ${idea}`,
          ].join("\n"),
        ),
      },
    ],
  };
}

/* ───────────── Dispatcher ───────────── */

export function negotiateVersion(requested: unknown): string {
  return typeof requested === "string" && (MCP_PROTOCOL_VERSIONS as readonly string[]).includes(requested) ? requested : MCP_PROTOCOL_VERSIONS[0];
}

/** Handles one JSON-RPC message; returns null for notifications and client responses. */
export async function handleRpc(msg: unknown, ctx: ToolCtx): Promise<RpcResponse | null> {
  if (isNotification(msg)) return null; // notifications/initialized, cancelled, … — nothing to do (stateless)
  if (msg && typeof msg === "object" && !("method" in msg) && ("result" in msg || "error" in msg)) return null; // a response from the client
  if (!isRequest(msg)) {
    const id = msg && typeof msg === "object" && "id" in msg ? ((msg as { id: Id }).id ?? null) : null;
    return rpcError(id, -32600, "Invalid Request: expected a JSON-RPC 2.0 message.");
  }
  const { id, method } = msg;
  const params = (msg.params && typeof msg.params === "object" ? msg.params : {}) as Record<string, unknown>;

  switch (method) {
    case "initialize":
      return rpcResult(id, {
        protocolVersion: negotiateVersion(params.protocolVersion),
        capabilities: { tools: { listChanged: false }, prompts: { listChanged: false } },
        serverInfo: MCP_SERVER_INFO,
        instructions: MCP_INSTRUCTIONS,
      });
    case "ping":
      return rpcResult(id, {});
    case "tools/list":
      return rpcResult(id, { tools: toolCatalogue() });
    case "tools/call": {
      const name = typeof params.name === "string" ? params.name : "";
      const tool = TOOL_BY_NAME.get(name);
      if (!tool) return rpcError(id, -32602, `Unknown tool "${name}". Available: ${MCP_TOOL_NAMES.join(", ")}`);
      if (ctx.rateLimited) return rpcResult(id, fail(ctx.rateLimited));
      const args = (params.arguments && typeof params.arguments === "object" ? params.arguments : {}) as Record<string, unknown>;
      try {
        return rpcResult(id, await tool.run(args, ctx));
      } catch (e) {
        if (e instanceof ApiInputError) return rpcResult(id, fail(e.message));
        console.error(`[mcp:${name}]`, e);
        return rpcResult(id, fail("The tool failed unexpectedly. Please try again."));
      }
    }
    case "prompts/list":
      return rpcResult(id, { prompts: PROMPTS });
    case "prompts/get": {
      const p = getPrompt(String(params.name ?? ""), (params.arguments ?? {}) as Record<string, unknown>);
      return p ? rpcResult(id, p) : rpcError(id, -32602, `Unknown prompt "${String(params.name ?? "")}".`);
    }
    // Not advertised, but some clients probe them — answer with empty lists instead of errors.
    case "resources/list":
      return rpcResult(id, { resources: [] });
    case "resources/templates/list":
      return rpcResult(id, { resourceTemplates: [] });
    case "logging/setLevel":
      return rpcResult(id, {});
    default:
      return rpcError(id, -32601, `Method not found: ${method}`);
  }
}
