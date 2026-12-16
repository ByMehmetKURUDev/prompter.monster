import { adminConfigured, createAdminClient } from "@/lib/supabase/admin";
import { STAT_EVENTS, entrySource, isBot, normalizePath } from "@/lib/site-stats";

/**
 * Cookieless statistics beacon (migration 0027). Body: { p: path, r?: referrer, l?: "tr"|"en" } for a page view, or
 * { e: event } for a Studio event. Nothing about the visitor is stored: only per-day counters. Always answers 204,
 * so a blocked or failed count never shows up as an error in the visitor's console.
 */
export async function POST(req: Request) {
  const done = new Response(null, { status: 204 });
  if (!adminConfigured() || isBot(req.headers.get("user-agent"))) return done;
  if (req.headers.get("sec-gpc") === "1" || req.headers.get("dnt") === "1") return done;
  let body: { p?: unknown; r?: unknown; l?: unknown; e?: unknown };
  try {
    const text = await req.text();
    if (text.length > 1000) return done;
    body = JSON.parse(text);
  } catch {
    return done;
  }
  const bumps: [string, string][] = [];
  if (typeof body.e === "string" && (STAT_EVENTS as readonly string[]).includes(body.e)) bumps.push(["ev", body.e]);
  if (typeof body.p === "string") {
    const path = normalizePath(body.p);
    if (path) {
      bumps.push(["pv", path]);
      const host = new URL(req.url).hostname;
      const src = entrySource(typeof body.r === "string" ? body.r : null, host);
      if (src) {
        bumps.push(["entry", src]);
        bumps.push(["lang", body.l === "en" ? "en" : "tr"]);
      }
    }
  }
  if (!bumps.length) return done;
  try {
    const db = createAdminClient();
    await Promise.all(bumps.map(([kind, key]) => db.rpc("bump_site_stat", { p_kind: kind, p_key: key })));
  } catch {
    /* statistics must never break anything */
  }
  return done;
}
