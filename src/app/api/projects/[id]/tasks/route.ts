import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

const Body = z.object({
  taskId: z.string().min(1).max(80),
  status: z.enum(["todo", "doing", "done", "blocked"]),
  note: z.string().max(500).optional(),
});

async function requireUser() {
  if (!supabaseConfigured()) return { error: NextResponse.json({ error: "Hesap sistemi yapılandırılmamış.", code: "no_supabase" }, { status: 503 }) };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: "Giriş yapın.", code: "unauthenticated" }, { status: 401 }) };
  return { supabase, user };
}

/** Task statuses of a saved project (migration 0026). Empty list when the table isn't there yet. */
export async function GET(_req: Request, { params }: Ctx) {
  const ctx = await requireUser();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const { data, error } = await ctx.supabase.from("project_tasks").select("task_id,status,note,updated_by,updated_at").eq("project_id", id).eq("owner_id", ctx.user.id);
  if (error) return NextResponse.json({ tasks: [], unavailable: true }, { headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ tasks: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(req: Request, { params }: Ctx) {
  const ctx = await requireUser();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  let b: z.infer<typeof Body>;
  try {
    b = Body.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Geçersiz istek.", code: "bad_request" }, { status: 400 });
  }
  const row = { project_id: id, owner_id: ctx.user.id, task_id: b.taskId, status: b.status, note: b.note?.trim() || null, updated_by: "user", updated_at: new Date().toISOString() };
  const { error } = await ctx.supabase.from("project_tasks").upsert(row, { onConflict: "project_id,task_id" });
  if (error) return NextResponse.json({ error: error.message, code: "db_error" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
