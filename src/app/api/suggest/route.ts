import { NextResponse } from "next/server";
import { z } from "zod";
import { complete, creditHeaders, creditInfo, errorResponse, guard, requestLang } from "@/lib/ai";
import { SUGGEST_SYSTEM, parseSuggestion, suggestUserMessage } from "@/lib/ai-prompts";

export const runtime = "nodejs";

const Body = z.object({
  name: z.string().max(120).default(""),
  pitch: z.string().max(300).default(""),
  description: z.string().max(4000).default(""),
  projectType: z.string().max(60).default(""),
  features: z.array(z.string().max(80)).max(60).default([]),
});

export async function POST(req: Request) {
  try {
    const b = Body.parse(await req.json());
    const ctx = await guard(req, "suggest", req.headers.get("x-pm-source") || "web");

    const { picks, why } = parseSuggestion(await complete(ctx, SUGGEST_SYSTEM, suggestUserMessage(b)));
    return NextResponse.json({ picks, why, ...creditInfo(ctx) }, { headers: creditHeaders(ctx) });
  } catch (e) {
    return errorResponse(e, requestLang(req));
  }
}
