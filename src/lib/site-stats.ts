/**
 * Cookieless site statistics (Admin → Trafik, migration 0027). Nothing is stored on the visitor's device and no IP or
 * identifier reaches the database: the browser sends the page path, the referring site and event names, and the server
 * adds 1 to a per-day counter. Shared by the beacon (client) and /api/m (server), so both agree on what is counted.
 */

export const STAT_EVENTS = [
  "generate",
  "quick_start",
  "template_open",
  "project_space",
  "byok_connect",
  "share",
  "sign_up",
  "login",
  "view_pricing",
  "begin_checkout",
  "purchase",
  "pro_interest",
  "idea_start",
] as const;
export type StatEvent = (typeof STAT_EVENTS)[number];

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python|httpclient|facebookexternalhit|embedly/i;

export function isBot(ua: string | null | undefined): boolean {
  return !ua || BOT.test(ua);
}

/** A page path without query or hash; paths that carry a person's or a share's id are grouped. Null for paths not counted. */
export function normalizePath(raw: string): string | null {
  let p = String(raw || "").split(/[?#]/)[0];
  if (!p.startsWith("/") || p.length > 200) return null;
  if (/^\/(api|admin|_next|auth)(\/|$)/.test(p)) return null;
  p = p.replace(/\/+$/, "") || "/";
  p = p.replace(/^(\/en)?\/(u|p|join|unsubscribe)\/[^/]+.*$/, (_m, en: string | undefined, seg: string) => `${en ?? ""}/${seg}/*`);
  if (!/^[\w\-/.*%]+$/.test(p)) return null;
  return p.slice(0, 120);
}

/** The referring site's host, or null when the visit came from inside the site. "direct" when there is no referrer. */
export function entrySource(referrer: string | null | undefined, ownHost: string): string | null {
  if (!referrer) return "direct";
  try {
    const h = new URL(referrer).hostname.replace(/^www\./, "").toLowerCase();
    if (!h) return "direct";
    if (h === ownHost.replace(/^www\./, "").toLowerCase()) return null;
    return h.slice(0, 120);
  } catch {
    return "direct";
  }
}
