import { NextResponse } from "next/server";
import { z } from "zod";
import { complete, creditHeaders, creditInfo, errorResponse, guard, requestLang } from "@/lib/ai";
import { ENHANCE_SYSTEM, enhanceUserMessage } from "@/lib/ai-prompts";

export const runtime = "nodejs";

const Body = z.object({
  name: z.string().max(120).default(""),
  pitch: z.string().max(300).default(""),
  description: z.string().max(4000).default(""),
  projectType: z.string().max(60).default(""),
  lang: z.enum(["TR", "EN"]).default("TR"),
});

export async function POST(req: Request) {
  try {
    const b = Body.parse(await req.json());
    const ctx = await guard(req, "enhance", req.headers.get("x-pm-source") || "web");
    const text = await complete(ctx, ENHANCE_SYSTEM, enhanceUserMessage(b));
    return NextResponse.json({ text, ...creditInfo(ctx) }, { headers: creditHeaders(ctx) });
  } catch (e) {
    return errorResponse(e, requestLang(req));
  }
}
