/**
 * Sending a social pack to the user's own tools (4.30). Everything runs in the user's browser with the user's own
 * key; nothing passes through prompter.monster's server and no key is stored by us.
 *
 * Destinations:
 * - Mentalist (our own scheduler): REST "automation API" — GET /accounts, POST /posts with a Bearer key. Posts go in
 *   as drafts by default, so nothing is published until the user approves inside Mentalist.
 * - Webhook: any URL (Zapier, Make, n8n, Pipedream, the user's own server). One POST with the whole pack as JSON.
 * - Files: CSV / JSON / Markdown downloads (done in the component).
 */
import type { SocialPlatform, SocialPost } from "./social-pack";

export const MENTALIST_DEFAULT_URL = "https://mentalist.llc";
const MENTALIST_API = "/api/automation/v1";
const TZ = "Europe/Istanbul";
/** Türkiye is on UTC+3 all year (no daylight saving since 2016). */
const TZ_OFFSET = "+03:00";

export interface MentalistAccount {
  id: number;
  display_name: string;
  username: string;
  provider_key: string;
}

/** Which of our platforms a Mentalist account publishes to, from its provider key ("instagram_business" → instagram). */
export function platformOf(providerKey: string): SocialPlatform | null {
  const k = providerKey.toLowerCase();
  if (k.includes("linkedin")) return "linkedin";
  if (k.includes("facebook")) return "facebook";
  if (k.includes("instagram")) return "instagram";
  if (k.includes("tiktok")) return "tiktok";
  if (
    k === "x" ||
    k.includes("twitter") ||
    k.startsWith("x_") ||
    k.endsWith("_x")
  )
    return "x";
  return null;
}

/** "mentalist.llc/" or "https://mentalist.llc" → "https://mentalist.llc". Only https is accepted. */
export function normalizeBase(url: string): string | null {
  let u = url.trim();
  if (!u) return null;
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
  try {
    const p = new URL(u);
    if (p.protocol !== "https:") return null;
    return `${p.protocol}//${p.host}`;
  } catch {
    return null;
  }
}

async function call<T>(
  base: string,
  key: string,
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${base}${MENTALIST_API}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      ...(init?.headers ?? {}),
    },
  });
  const body = (await res.json().catch(() => ({}))) as { message?: string } & T;
  if (!res.ok) {
    const err = new Error(body?.message || `HTTP ${res.status}`) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  return body;
}

export async function mentalistAccounts(
  base: string,
  key: string,
): Promise<MentalistAccount[]> {
  const r = await call<{ data?: MentalistAccount[] }>(base, key, "/accounts");
  return r.data ?? [];
}

export interface SendResult {
  sent: number;
  duplicates: number;
  skipped: number;
  failed: { id: string; message: string }[];
}

/**
 * Sends each post to the accounts chosen for its platform. `mode` "draft" keeps everything unpublished in Mentalist;
 * "scheduled" plans each post at its date and time (Istanbul time). `ref` makes a repeat send return duplicates instead
 * of creating the posts twice.
 */
export async function sendToMentalist(
  base: string,
  key: string,
  posts: SocialPost[],
  accountsByPlatform: Partial<Record<SocialPlatform, number[]>>,
  opts: { mode: "draft" | "scheduled"; ref: string; mediaUrl?: string },
): Promise<SendResult> {
  const out: SendResult = { sent: 0, duplicates: 0, skipped: 0, failed: [] };
  for (const p of posts) {
    const ids = accountsByPlatform[p.platform] ?? [];
    if (!ids.length) {
      out.skipped++;
      continue;
    }
    try {
      const r = await call<{ duplicate?: boolean }>(base, key, "/posts", {
        method: "POST",
        body: JSON.stringify({
          account_ids: ids,
          caption: p.text,
          mode: opts.mode,
          ...(opts.mode === "scheduled"
            ? { schedule_at: `${p.date}T${p.time}:00${TZ_OFFSET}`, timezone: TZ }
            : {}),
          // Mentalist downloads a public https image and attaches it; Instagram (and TikTok) refuse posts without media.
          ...(opts.mediaUrl ? { media_urls: [opts.mediaUrl] } : {}),
          notes: p.media,
          source: "prompter.monster",
          external_reference: `pm:${opts.ref}:${p.id}`,
        }),
      });
      if (r.duplicate) out.duplicates++;
      else out.sent++;
    } catch (e) {
      const err = e as Error & { status?: number };
      out.failed.push({ id: p.id, message: err.message });
      // a bad key or missing permission fails every post the same way; stop early
      if (err.status === 401 || err.status === 403) break;
    }
  }
  return out;
}

/**
 * One POST with the whole pack. Sent as text/plain so the browser makes a "simple" request (no CORS preflight), which
 * Zapier, Make and n8n hooks accept; the response is not readable, so success means "the request left".
 */
export async function sendToWebhook(
  url: string,
  payload: unknown,
): Promise<void> {
  const u = new URL(url);
  if (u.protocol !== "https:") throw new Error("https only");
  await fetch(u.toString(), {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });
}
