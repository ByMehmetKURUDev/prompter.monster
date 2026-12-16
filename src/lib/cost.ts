/**
 * Monthly running-cost estimate (Faz C) from the selected stack: each service's free tier and first paid plan,
 * from the providers' public pricing pages. Prices change: every row carries its source and the check date, and
 * the view says so. Rows we have not checked show a link instead of a number.
 */
import { MODEL_PRICES } from "./model-prices";
import type { StudioState } from "./types";

export const PRICES_CHECKED = "2026-12-16";

export interface PriceRow {
  /** Service as shown to the user. */
  service: string;
  /** What it does in this project. */
  role: { TR: string; EN: string };
  free: { TR: string; EN: string };
  /** First paid step in USD per month; null = usage-based or not checked (see `paid`). */
  paidUsd: number | null;
  paid: { TR: string; EN: string };
  source: string;
}

const P = (service: string, roleTr: string, roleEn: string, freeTr: string, freeEn: string, paidUsd: number | null, paidTr: string, paidEn: string, source: string): PriceRow => ({
  service,
  role: { TR: roleTr, EN: roleEn },
  free: { TR: freeTr, EN: freeEn },
  paidUsd,
  paid: { TR: paidTr, EN: paidEn },
  source,
});

const VERCEL = P("Vercel", "Barındırma", "Hosting", "Hobby: ticari olmayan projeler için ücretsiz", "Hobby: free for non-commercial projects", 20, "Pro: 20 $/ay (geliştirici koltuğu başına), 20 $ kullanım kredisi dahil", "Pro: $20/mo per developer seat, $20 usage credit included", "https://vercel.com/pricing");
const CF_WORKERS = P("Cloudflare Workers", "Sunucu / barındırma", "Server / hosting", "Günde 100.000 istek, istek başına 10 ms CPU", "100,000 requests a day, 10 ms CPU per request", 5, "Paid: hesap başına en az 5 $/ay", "Paid: $5/mo minimum per account", "https://developers.cloudflare.com/workers/platform/pricing/");
const RAILWAY = P("Railway", "Sunucu / barındırma", "Server / hosting", "Ayda 5 $ kullanım kredisi", "$5 of usage credit a month", 5, "Hobby: 5 $/ay (5 $ kullanım dahil)", "Hobby: $5/mo (includes $5 of usage)", "https://railway.com/pricing");
const WP_HOST = P("WordPress hosting", "Barındırma", "Hosting", "Yok", "None", null, "Paylaşımlı hosting sağlayıcıya göre değişir", "Shared hosting varies by provider", "https://wordpress.org/hosting/");

const ROWS: Record<string, PriceRow> = {
  Supabase: P("Supabase", "Veritabanı, giriş, dosya", "Database, auth, files", "2 proje, 500 MB veritabanı, 50.000 MAU; 1 hafta işlem olmazsa durur", "2 projects, 500 MB database, 50,000 MAU; pauses after a week idle", 25, "Pro: 25 $/ay'dan başlar", "Pro: from $25/mo", "https://supabase.com/pricing"),
  "Neon Serverless": P("Neon", "Veritabanı", "Database", "Proje başına 100 CU-saat ve 1 GB", "100 CU-hours and 1 GB per project", null, "Launch: kullanım bazlı, tipik ~15 $/ay", "Launch: usage-based, typically ~$15/mo", "https://neon.com/pricing"),
  "Turso Edge": P("Turso", "Veritabanı", "Database", "100 veritabanı, 5 GB", "100 databases, 5 GB", 5.99, "Developer: 5,99 $/ay", "Developer: $5.99/mo", "https://turso.tech/pricing"),
  "MongoDB Atlas": P("MongoDB Atlas", "Veritabanı", "Database", "512 MB (Free)", "512 MB (Free)", 30, "Flex: saatlik, en çok 30 $/ay", "Flex: hourly, up to $30/mo", "https://www.mongodb.com/pricing"),
  "Upstash Redis": P("Upstash Redis", "Önbellek / kuyruk", "Cache / queue", "250 MB, 10 GB bant genişliği", "250 MB, 10 GB bandwidth", null, "Kullandıkça: 100.000 komut başına 0,20 $", "Pay as you go: $0.20 per 100K commands", "https://upstash.com/pricing/redis"),
  Clerk: P("Clerk", "Giriş", "Auth", "Hobby: uygulama başına 50.000 aylık geri dönen kullanıcı (MFA yok)", "Hobby: 50,000 monthly retained users per app (no MFA)", 25, "Pro: 25 $/ay (yıllık 20 $)", "Pro: $25/mo ($20 billed yearly)", "https://clerk.com/pricing"),
  "Better Auth": P("Better Auth", "Giriş", "Auth", "Açık kaynak, ücretsiz", "Open source, free", 0, "Kendi sunucunda çalışır", "Runs on your own server", "https://www.better-auth.com"),
  "Auth.js v5": P("Auth.js", "Giriş", "Auth", "Açık kaynak, ücretsiz", "Open source, free", 0, "Kendi sunucunda çalışır", "Runs on your own server", "https://authjs.dev"),
  "Supabase Auth": P("Supabase Auth", "Giriş", "Auth", "Supabase planına dahil", "Included in the Supabase plan", 0, "Supabase planına dahil", "Included in the Supabase plan", "https://supabase.com/pricing"),
  Resend: P("Resend", "E-posta", "Email", "Ayda 3.000 e-posta, günde 100", "3,000 emails a month, 100 a day", 20, "Pro: 20 $/ay (50.000 e-posta)", "Pro: $20/mo (50,000 emails)", "https://resend.com/pricing"),
  "Cloudflare R2": P("Cloudflare R2", "Dosya depolama", "File storage", "10 GB/ay, çıkış trafiği ücretsiz", "10 GB a month, free egress", null, "GB-ay başına 0,015–0,0185 $ (2027'de artıyor)", "$0.015–0.0185 per GB-month (rising in 2027)", "https://developers.cloudflare.com/r2/pricing/"),
  "Expo EAS + Push": P("Expo EAS", "Mobil derleme ve güncelleme", "Mobile builds and updates", "15 Android + 15 iOS derleme, 1.000 MAU güncelleme", "15 Android + 15 iOS builds, updates to 1,000 MAU", 19, "Starter: 19 $/ay + kullanım", "Starter: $19/mo + usage", "https://expo.dev/pricing"),
  "n8n (self-hosted)": P("n8n", "Otomasyon", "Automation", "Kendi sunucunda açık kaynak", "Open source on your own server", null, "Sunucu maliyeti (ör. Railway)", "Server cost (e.g. Railway)", "https://n8n.io/pricing/"),
};

/** Unchecked services: shown with a link to their pricing page, no number. */
const LINKS: Record<string, string> = {
  PlanetScale: "https://planetscale.com/pricing",
  "Qdrant Vector DB": "https://qdrant.tech/pricing/",
  ClickHouse: "https://clickhouse.com/pricing",
  "WorkOS SSO": "https://workos.com/pricing",
  PartyKit: "https://www.partykit.io",
  Liveblocks: "https://liveblocks.io/pricing",
  Pusher: "https://pusher.com/channels/pricing/",
  UploadThing: "https://uploadthing.com/pricing",
  "Trigger.dev": "https://trigger.dev/pricing",
  Inngest: "https://www.inngest.com/pricing",
  Algolia: "https://www.algolia.com/pricing/",
  Typesense: "https://cloud.typesense.org/pricing",
  Meilisearch: "https://www.meilisearch.com/pricing",
  Pinecone: "https://www.pinecone.io/pricing/",
  Replicate: "https://replicate.com/pricing",
  "fal.ai (image & video)": "https://fal.ai/pricing",
  ElevenLabs: "https://elevenlabs.io/pricing",
  "Perplexity API": "https://docs.perplexity.ai/guides/pricing",
  "OpenAI GPT-6": "https://openai.com/api/pricing/",
  "Gemini 3.1 Pro": "https://ai.google.dev/gemini-api/docs/pricing",
  "Groq (open models)": "https://groq.com/pricing",
};

const CLAUDE: Record<string, string> = { "Claude Opus 5.5": "claude-opus-5-5", "Claude Sonnet 5": "claude-sonnet-5", "Claude Haiku 4.5": "claude-haiku-4-5" };

export interface CostEstimate {
  rows: PriceRow[];
  links: { service: string; url: string }[];
  /** Sum of the first paid plans that have a fixed price (usage-based rows are left out and listed). */
  paidTotal: number;
  usageBased: string[];
  /** AI per 1,000 calls (2,000 input + 800 output tokens each), per Claude model picked. */
  ai: { model: string; per1000: number }[];
}

/** Hosting implied by the stack (none of the stack options is a host by itself, except Workers and WordPress). */
function hostingOf(s: StudioState): PriceRow | null {
  if (s.backend.includes("Hono + CF Workers") || s.realtime.includes("Cloudflare R2")) return CF_WORKERS;
  if (s.frontend.includes("WordPress + Elementor") || s.backend.includes("WordPress (PHP 8)")) return WP_HOST;
  if (s.backend.some((b) => ["NestJS", "Go Fiber", "Laravel 13", "Django + FastAPI", "Rust Axum", "Elysia (Bun)"].includes(b))) return RAILWAY;
  if (s.frontend.length && !s.frontend.every((f) => f === "React Native + Expo")) return VERCEL;
  return null;
}

export function costEstimate(s: StudioState): CostEstimate {
  const picked = [...s.frontend, ...s.backend, ...s.database, ...s.auth, ...s.ai, ...s.realtime, ...s.search];
  const rows: PriceRow[] = [];
  const host = hostingOf(s);
  if (host) rows.push(host);
  const seen = new Set(rows.map((r) => r.service));
  for (const name of picked) {
    const r = ROWS[name];
    if (r && !seen.has(r.service)) {
      // Supabase Auth with Supabase is the same bill.
      if (r.service === "Supabase Auth" && seen.has("Supabase")) continue;
      rows.push(r);
      seen.add(r.service);
    }
  }
  const links = picked.filter((n) => LINKS[n]).map((n) => ({ service: n, url: LINKS[n] }));
  const ai = picked
    .filter((n) => CLAUDE[n])
    .map((n) => {
      const p = MODEL_PRICES.find((m) => m.prefix === CLAUDE[n]);
      return p ? { model: n, per1000: (1000 * (2000 * p.input + 800 * p.output)) / 1_000_000 } : null;
    })
    .filter((x): x is { model: string; per1000: number } => x !== null);
  return {
    rows,
    links,
    paidTotal: rows.reduce((a, r) => a + (r.paidUsd ?? 0), 0),
    usageBased: rows.filter((r) => r.paidUsd === null).map((r) => r.service),
    ai,
  };
}
