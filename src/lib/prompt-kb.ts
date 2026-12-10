/**
 * Knowledge base of the v2 prompt engine: what each selectable technology implies for the build, acceptance criteria
 * per feature, a brief per expert, and the rules / roadmap / definition of done that fit the kind of project.
 *
 * Everything here is plain data + pure functions (no I/O), shared by the browser (Studio) and the server (API, MCP,
 * SEO pages). Texts are short on purpose: one accurate line beats a paragraph that is wrong for half the stacks.
 */
import type { OutputLang, StudioState } from "./types";

export type L2 = Record<OutputLang, string>;

/* ------------------------------------------------------------------ */
/*  Stack notes                                                        */
/* ------------------------------------------------------------------ */

/** What a stack option is used for; several options of one Studio bucket can play different roles. */
export type StackRole =
  | "extension"
  | "frontend"
  | "mobileapp"
  | "backend"
  | "db"
  | "cache"
  | "vector"
  | "analytics"
  | "auth"
  | "model"
  | "agent"
  | "aisearch"
  | "media"
  | "realtime"
  | "storage"
  | "email"
  | "jobs"
  | "automation"
  | "mobile"
  | "search"
  | "ai"
  | "infra";

export const ROLE_LABEL: Record<StackRole, L2> = {
  extension: { TR: "Eklenti", EN: "Extension" },
  frontend: { TR: "Frontend", EN: "Frontend" },
  mobileapp: { TR: "Mobil uygulama", EN: "Mobile app" },
  backend: { TR: "Backend", EN: "Backend" },
  db: { TR: "Veritabanı", EN: "Database" },
  cache: { TR: "Önbellek", EN: "Cache" },
  vector: { TR: "Vektör veritabanı", EN: "Vector database" },
  analytics: { TR: "Analitik veritabanı", EN: "Analytics database" },
  auth: { TR: "Kimlik doğrulama", EN: "Authentication" },
  model: { TR: "AI modeli", EN: "AI model" },
  agent: { TR: "AI altyapısı", EN: "AI tooling" },
  aisearch: { TR: "AI arama", EN: "AI search" },
  media: { TR: "Medya üretimi", EN: "Media generation" },
  realtime: { TR: "Gerçek zamanlı", EN: "Realtime" },
  storage: { TR: "Dosya depolama", EN: "File storage" },
  email: { TR: "E-posta", EN: "Email" },
  jobs: { TR: "Arka plan işleri", EN: "Background jobs" },
  automation: { TR: "Otomasyon", EN: "Automation" },
  mobile: { TR: "Mobil yayın", EN: "Mobile delivery" },
  search: { TR: "Arama", EN: "Search" },
  ai: { TR: "AI", EN: "AI" },
  infra: { TR: "Altyapı", EN: "Infrastructure" },
};

interface StackNote extends L2 {
  role: StackRole;
}

/** Keyed by the exact option label of data.ts → STACK. Options without an entry are printed without a note. */
export const STACK_NOTES: Record<string, StackNote> = {
  // frontend
  "Next.js 16 (App Router)": {
    role: "frontend",
    TR: "App Router ve Server Components; veriyi sunucuda çek, istemci bileşenini yalnız etkileşim için kullan, mutasyonları Server Actions ya da route handler ile yap.",
    EN: "App Router and Server Components; fetch data on the server, keep client components for interactivity, mutate through Server Actions or route handlers.",
  },
  "React Router v7": {
    role: "frontend",
    TR: "Framework modu: veri loader / action ile, SSR varsayılan, rota başına hata sınırı.",
    EN: "Framework mode: data through loaders / actions, SSR by default, an error boundary per route.",
  },
  "Astro 6": {
    role: "frontend",
    TR: "İçerik odaklı; adalar (islands) mimarisi, yalnız etkileşimli bileşen hydrate edilir; içerik koleksiyonları tipli.",
    EN: "Content-first; islands architecture, hydrate only interactive components; typed content collections.",
  },
  SvelteKit: {
    role: "frontend",
    TR: "Sunucu `load` fonksiyonları ve form actions; yayın hedefine uygun adapter.",
    EN: "Server `load` functions and form actions; the adapter that matches the deploy target.",
  },
  "Nuxt 4": {
    role: "frontend",
    TR: "Nitro sunucu rotaları; veri `useFetch` / `useAsyncData` ile; composable'lar otomatik import edilir.",
    EN: "Nitro server routes; data via `useFetch` / `useAsyncData`; composables are auto-imported.",
  },
  "TanStack Start": {
    role: "frontend",
    TR: "Tip güvenli, dosya tabanlı rotalar; sunucu mantığı server function'larda; sunucu verisi TanStack Query ile önbelleklenir.",
    EN: "Type-safe file-based routes; server logic in server functions; server state cached with TanStack Query.",
  },
  "React Native + Expo": {
    role: "frontend",
    TR: "Expo Router ile dosya tabanlı gezinme; EAS Build ve EAS Update; native modül gerekiyorsa config plugin.",
    EN: "File-based navigation with Expo Router; EAS Build and EAS Update; config plugins when a native module is needed.",
  },
  "Vite + TanStack Router": {
    role: "frontend",
    TR: "Tek sayfa uygulama (SPA); tip güvenli rotalar, sunucu verisi TanStack Query ile; SEO gereken sayfalar ayrıca ele alınır.",
    EN: "Single-page app; type-safe routes, TanStack Query for server state; pages that need SEO are handled separately.",
  },
  "Qwik City": {
    role: "frontend",
    TR: "Resumability (hydration yok); veri `routeLoader$`, mutasyon `routeAction$` ile.",
    EN: "Resumability (no hydration); data via `routeLoader$`, mutations via `routeAction$`.",
  },
  "WordPress + Elementor": {
    role: "frontend",
    TR: "Child theme, Elementor şablonları ve global stiller; özel işlev küçük bir eklentide durur, tema dosyalarında değil.",
    EN: "Child theme, Elementor templates and global styles; custom logic lives in a small plugin, not in theme files.",
  },
  // backend
  NestJS: {
    role: "backend",
    TR: "Modül / controller / service katmanları; DTO'lar class-validator ile doğrulanır; yetki guard'larda.",
    EN: "Module / controller / service layers; DTOs validated with class-validator; authorization in guards.",
  },
  "Hono + CF Workers": {
    role: "backend",
    TR: "Edge üzerinde çalışır; girdiler zod ile doğrulanır; KV / D1 / R2 / Queues bağlamaları `env` üzerinden; uzun işler kuyruğa verilir.",
    EN: "Runs at the edge; validate input with zod; KV / D1 / R2 / Queues bindings through `env`; long work goes to a queue.",
  },
  "Elysia (Bun)": {
    role: "backend",
    TR: "Şema tabanlı doğrulama ve uçtan uca tip güvenliği (Eden); Bun çalışma zamanı.",
    EN: "Schema-based validation and end-to-end type safety (Eden); Bun runtime.",
  },
  "Go Fiber": {
    role: "backend",
    TR: "handler → service → repository katmanları; her istekte context ile zaman aşımı; sorgular sqlc ya da pgx ile.",
    EN: "handler → service → repository layers; context timeouts on every request; queries with sqlc or pgx.",
  },
  "Laravel 13": {
    role: "backend",
    TR: "Eloquent ve migration'lar; doğrulama Form Request, yetki Policy ile; ağır işler kuyrukta (queue).",
    EN: "Eloquent and migrations; validation in Form Requests, authorization in Policies; heavy work on queues.",
  },
  "Django + FastAPI": {
    role: "backend",
    TR: "Django ORM ve admin; API uçları FastAPI ve Pydantic şemalarıyla; arka plan işleri Celery ya da benzeri bir kuyrukta.",
    EN: "Django ORM and admin; API endpoints in FastAPI with Pydantic schemas; background work on Celery or a similar queue.",
  },
  "Rust Axum": {
    role: "backend",
    TR: "Extractor'lar ve Tower middleware; sqlx ile derleme zamanında denetlenen sorgular; açık hata tipleri.",
    EN: "Extractors and Tower middleware; compile-time checked queries with sqlx; explicit error types.",
  },
  "tRPC + Next": {
    role: "backend",
    TR: "Router'lar ve zod girdi şemaları; sunucu ile istemci aynı tipleri paylaşır; yetki middleware'de.",
    EN: "Routers with zod input schemas; server and client share types; authorization in middleware.",
  },
  Convex: {
    role: "backend",
    TR: "Sorgu ve mutasyon fonksiyonları; veri reaktif, şema `schema.ts` içinde; zamanlanmış işler Convex'te.",
    EN: "Query and mutation functions; reactive data, schema in `schema.ts`; scheduled jobs inside Convex.",
  },
  "WordPress (PHP 8)": {
    role: "backend",
    TR: "Hook'lar (action / filter) ve REST API uçları; her istekte nonce ve capability kontrolü; çıktı kaçışlanır (escape).",
    EN: "Hooks (actions / filters) and REST API endpoints; nonce and capability checks on every request; escape all output.",
  },
  // database
  "PostgreSQL + pgvector": {
    role: "db",
    TR: "İlişkisel şema; anlamsal arama pgvector ile; değişiklikler migration dosyalarıyla.",
    EN: "Relational schema; semantic search with pgvector; changes through migration files.",
  },
  "Neon Serverless": {
    role: "db",
    TR: "Serverless Postgres; her önizleme için ayrı veritabanı dalı (branch); bağlantılar havuz üzerinden.",
    EN: "Serverless Postgres; a database branch per preview; pooled connections.",
  },
  PlanetScale: {
    role: "db",
    TR: "Dallanan şema akışı (deploy request) ve kesintisiz şema değişikliği; bağlantılar havuz üzerinden.",
    EN: "Branching schema workflow (deploy requests) with non-blocking schema changes; pooled connections.",
  },
  Supabase: {
    role: "db",
    TR: "Postgres ve satır düzeyi güvenlik (RLS): kullanıcı verisi tutan her tabloda politika; Auth, Storage ve Realtime aynı projede.",
    EN: "Postgres with row-level security: a policy on every table that holds user data; Auth, Storage and Realtime in the same project.",
  },
  "Turso Edge": {
    role: "db",
    TR: "libSQL (SQLite uyumlu) ve edge replikaları; okuma ağırlıklı iş yüklerine uygun.",
    EN: "libSQL (SQLite-compatible) with edge replicas; suits read-heavy workloads.",
  },
  "MongoDB Atlas": {
    role: "db",
    TR: "Doküman modeli; koleksiyon başına şema doğrulama ve indeks planı.",
    EN: "Document model; schema validation and an index plan per collection.",
  },
  ClickHouse: {
    role: "analytics",
    TR: "Kolon tabanlı analitik sorgular (olay verisi, raporlar); işlemsel veri için kullanılmaz.",
    EN: "Columnar analytics queries (events, reports); not for transactional data.",
  },
  "Upstash Redis": {
    role: "cache",
    TR: "Önbellek, oran sınırlama ve kısa ömürlü durum; HTTP üzerinden, edge uyumlu.",
    EN: "Caching, rate limiting and short-lived state; over HTTP, edge-compatible.",
  },
  "Qdrant Vector DB": {
    role: "vector",
    TR: "Vektör araması (RAG); koleksiyonlar ve payload filtreleri; gömme (embedding) boyutu sabit.",
    EN: "Vector search (RAG); collections with payload filters; fixed embedding dimension.",
  },
  "MySQL / MariaDB": {
    role: "db",
    TR: "InnoDB ve yabancı anahtarlar; sorgular hazır ifadelerle (prepared statements).",
    EN: "InnoDB with foreign keys; queries through prepared statements.",
  },
  // auth
  Clerk: {
    role: "auth",
    TR: "Hazır oturum ve organizasyon yönetimi; oturum her istekte sunucuda doğrulanır; kullanıcılar webhook ile veritabanına eşlenir.",
    EN: "Hosted sessions and organizations; the session is verified on the server for every request; users are synced to the database by webhook.",
  },
  "Better Auth": {
    role: "auth",
    TR: "Oturumlar kendi veritabanında; 2FA, organizasyon gibi yetenekler eklentilerle.",
    EN: "Sessions in your own database; 2FA, organizations and similar through plugins.",
  },
  "Auth.js v5": {
    role: "auth",
    TR: "Sağlayıcılar ve veritabanı adapter'ı; oturum stratejisi (JWT ya da veritabanı) açıkça seçilir.",
    EN: "Providers plus a database adapter; choose the session strategy (JWT or database) explicitly.",
  },
  "Supabase Auth": {
    role: "auth",
    TR: "RLS ile birlikte çalışır; oturum web'de çerezde, mobilde güvenli depolamada tutulur.",
    EN: "Works together with RLS; the session lives in cookies on the web and in secure storage on mobile.",
  },
  "WorkOS SSO": {
    role: "auth",
    TR: "Kurumsal SSO (SAML / OIDC) ve Directory Sync; erişim organizasyon bazında.",
    EN: "Enterprise SSO (SAML / OIDC) and Directory Sync; access scoped per organization.",
  },
  "Custom JWT": {
    role: "auth",
    TR: "Kısa ömürlü access token ve döndürülen refresh token; httpOnly çerez; planlı anahtar rotasyonu.",
    EN: "Short-lived access token plus rotating refresh token; httpOnly cookies; planned key rotation.",
  },
  // ai
  "Claude Opus 5.5": { role: "model", TR: "En zor akıl yürütme ve uzun görevler için.", EN: "For the hardest reasoning and long-running tasks." },
  "Claude Sonnet 5": { role: "model", TR: "Varsayılan model: kalite ve maliyet dengesi.", EN: "Default model: balance of quality and cost." },
  "Claude Haiku 4.5": {
    role: "model",
    TR: "Hızlı ve ucuz adımlar (sınıflandırma, özet, yönlendirme) için.",
    EN: "For fast, cheap steps (classification, summaries, routing).",
  },
  "Claude Agent SDK": {
    role: "agent",
    TR: "Ajan döngüsü, araçlar ve alt ajanlar; izinler açıkça tanımlanır.",
    EN: "Agent loop, tools and subagents; permissions defined explicitly.",
  },
  "MCP Servers": {
    role: "agent",
    TR: "Araçlar MCP sunucusu olarak sunulur; her araçta yetki ve oran sınırı.",
    EN: "Tools exposed as MCP servers; authorization and rate limits on every tool.",
  },
  "OpenAI GPT-6": {
    role: "model",
    TR: "İkinci sağlayıcı; model çağrıları sağlayıcıdan bağımsız tek bir arayüzün arkasında durur.",
    EN: "Second provider; keep model calls behind one provider-agnostic interface.",
  },
  "Gemini 3.1 Pro": {
    role: "model",
    TR: "Uzun bağlam ve çok kipli (görsel, belge) girdiler için.",
    EN: "For long context and multimodal (image, document) input.",
  },
  "Vercel AI SDK": {
    role: "agent",
    TR: "Akışlı yanıt ve araç çağrıları için tek arayüz; sağlayıcı değiştirmek kolay.",
    EN: "One interface for streaming and tool calls; easy to switch providers.",
  },
  "Groq (open models)": {
    role: "model",
    TR: "Düşük gecikme gereken adımlarda açık modeller.",
    EN: "Open models for steps that need low latency.",
  },
  "Perplexity API": { role: "aisearch", TR: "Kaynak gösteren web araması.", EN: "Web search with cited sources." },
  Replicate: {
    role: "media",
    TR: "Görsel ve video modelleri; uzun işler asenkron çalışır, sonuç webhook ile gelir.",
    EN: "Image and video models; long jobs run async and report back by webhook.",
  },
  "fal.ai (image & video)": {
    role: "media",
    TR: "Hızlı görsel ve video üretimi; kuyruk ve webhook ile.",
    EN: "Fast image and video generation; queue plus webhooks.",
  },
  ElevenLabs: {
    role: "media",
    TR: "Ses üretimi (TTS); üretilen ses dosyaları önbelleğe alınır.",
    EN: "Speech generation (TTS); cache the generated audio.",
  },
  Pinecone: {
    role: "vector",
    TR: "Yönetilen vektör indeksi; kiracılar namespace ile ayrılır.",
    EN: "Managed vector index; tenants separated by namespace.",
  },
  // realtime & infra
  PartyKit: {
    role: "realtime",
    TR: "Oda tabanlı gerçek zamanlı sunucular (WebSocket), edge'de.",
    EN: "Room-based realtime servers (WebSocket) at the edge.",
  },
  Liveblocks: {
    role: "realtime",
    TR: "Ortak çalışma: presence, canlı imleçler ve paylaşılan durum.",
    EN: "Collaboration: presence, live cursors and shared state.",
  },
  Pusher: {
    role: "realtime",
    TR: "Kanal tabanlı yayın / abone; özel kanallarda sunucu tarafı yetkilendirme.",
    EN: "Channel-based pub/sub; server-side auth for private channels.",
  },
  "Cloudflare R2": {
    role: "storage",
    TR: "S3 uyumlu nesne depolama; yükleme imzalı URL ile doğrudan istemciden.",
    EN: "S3-compatible object storage; uploads go straight from the client through signed URLs.",
  },
  UploadThing: {
    role: "storage",
    TR: "Dosya yükleme; tip ve boyut sınırı sunucudaki dosya yönlendiricisinde.",
    EN: "File uploads; type and size limits in the server-side file router.",
  },
  Resend: {
    role: "email",
    TR: "İşlemsel e-posta; şablonlar kodda sürümlenir; alan adında SPF / DKIM doğrulaması.",
    EN: "Transactional email; templates versioned in code; SPF / DKIM verified on the domain.",
  },
  "Trigger.dev": {
    role: "jobs",
    TR: "Arka plan işleri ve zamanlanmış görevler; yeniden deneme ve gözlemlenebilirlik hazır gelir.",
    EN: "Background jobs and scheduled tasks with retries and observability built in.",
  },
  Inngest: {
    role: "jobs",
    TR: "Olay tetiklemeli, adım adım (durable) iş akışları; her adım yeniden denenebilir.",
    EN: "Event-driven durable workflows; each step can be retried.",
  },
  "n8n (self-hosted)": {
    role: "automation",
    TR: "Otomasyon akışları; tetikleyiciler webhook ya da zamanlayıcı; kimlik bilgileri n8n kasasında.",
    EN: "Automation workflows; triggers by webhook or schedule; credentials in n8n's vault.",
  },
  "Expo EAS + Push": {
    role: "mobile",
    TR: "EAS ile build ve mağaza gönderimi; push bildirimleri Expo servisi üzerinden.",
    EN: "Builds and store submission with EAS; push notifications through Expo's service.",
  },
  // search
  Algolia: {
    role: "search",
    TR: "Yönetilen arama; indeks sunucudan güncellenir, istemci yalnız arama anahtarını görür.",
    EN: "Hosted search; the index is updated from the server, the client only sees a search-only key.",
  },
  Typesense: {
    role: "search",
    TR: "Yazım hatasına dayanıklı arama; tipli koleksiyon şeması; kapsamlı (scoped) API anahtarları.",
    EN: "Typo-tolerant search; typed collection schema; scoped API keys.",
  },
  Meilisearch: {
    role: "search",
    TR: "Yazım hatasına dayanıklı arama; filtrelenebilir alanlar açıkça tanımlanır; kiracı token'ları.",
    EN: "Typo-tolerant search; filterable attributes declared explicitly; tenant tokens.",
  },
};

/** Notes that only hold next to another choice: under WordPress the database and the file storage work the WordPress way. */
const NOTE_OVERRIDES: { name: string; when: (s: StudioState) => boolean; note: L2 }[] = [
  {
    name: "MySQL / MariaDB",
    when: (s) => usesWordPress(s),
    note: {
      TR: "WordPress'in kendi tabloları; özel veri için özel yazı tipleri (custom post type) ve meta alanları, gerekirse eklenti etkinleşirken kurulan özel tablo; sorgular `$wpdb->prepare` ile.",
      EN: "WordPress's own tables; custom post types and meta fields for custom data, a custom table created on plugin activation only if needed; queries through `$wpdb->prepare`.",
    },
  },
  {
    name: "Cloudflare R2",
    when: (s) => usesWordPress(s),
    note: {
      TR: "Medya dosyaları S3 uyumlu depolamaya bir offload eklentisiyle taşınır; adresler CDN üzerinden sunulur.",
      EN: "Media files are moved to S3-compatible storage by an offload plugin; URLs are served through the CDN.",
    },
  },
];

/**
 * Role of an option that has no note (free text from the API, an admin-added stack label), by the Studio bucket it
 * was picked in. The mixed buckets get a neutral label: an unknown "Realtime & Infra" option is not claimed to be realtime.
 */
const BUCKET_ROLE: Record<"frontend" | "backend" | "database" | "auth" | "ai" | "realtime" | "search", StackRole> = {
  frontend: "frontend",
  backend: "backend",
  database: "db",
  auth: "auth",
  ai: "ai",
  realtime: "infra",
  search: "search",
};

const MOBILE_APP = "React Native + Expo";
/** A mobile app next to a web front end (two clients on one API), as opposed to a mobile-only product. */
export const hasMobileApp = (s: StudioState) => s.frontend.includes(MOBILE_APP) && s.frontend.length > 1;

const EXTENSION_LINE = {
  name: "Chrome Manifest V3",
  TR: "Arka plan için service worker, sayfa için content script, arayüz için popup ya da yan panel; web uygulamasıyla aynı API'yi kullanır.",
  EN: "A service worker for the background, content scripts for the page, a popup or side panel for the UI; it talks to the same API as the web app.",
};

export interface StackLine {
  role: StackRole;
  label: string;
  name: string;
  note: string;
}

const ROLE_ORDER: StackRole[] = ["extension", "frontend", "mobileapp", "backend", "db", "cache", "vector", "analytics", "auth", "model", "agent", "ai", "aisearch", "media", "realtime", "storage", "email", "jobs", "automation", "mobile", "infra", "search"];

/** Every selected technology as a line: role label, name and (when known) what it implies. Ordered by role. */
export function stackLines(s: StudioState): StackLine[] {
  const out: StackLine[] = [];
  const seen = new Set<string>();
  // The extension itself is not a pickable stack option: the stack step describes the web app behind it.
  if (s.projectType === "chrome-ext") out.push({ role: "extension", label: ROLE_LABEL.extension[s.lang], name: EXTENSION_LINE.name, note: EXTENSION_LINE[s.lang] });
  for (const bucket of ["frontend", "backend", "database", "auth", "ai", "realtime", "search"] as const) {
    for (const name of s[bucket]) {
      if (!name || seen.has(name)) continue;
      seen.add(name);
      const kb = STACK_NOTES[name];
      // Next to a web front end the mobile app is its own client, not a second "frontend".
      const role = name === MOBILE_APP && hasMobileApp(s) ? "mobileapp" : (kb?.role ?? BUCKET_ROLE[bucket]);
      const override = NOTE_OVERRIDES.find((o) => o.name === name && o.when(s));
      out.push({ role, label: ROLE_LABEL[role][s.lang], name, note: override ? override.note[s.lang] : kb ? kb[s.lang] : "" });
    }
  }
  return out.sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role));
}

/* ------------------------------------------------------------------ */
/*  Project families                                                   */
/* ------------------------------------------------------------------ */

/** The kind of thing being built; picks the rules, roadmap wording and definition of done. */
export type Family = "web" | "content" | "mobile" | "automation" | "extension" | "internal";

export function familyOf(s: StudioState): Family {
  if (s.projectType === "mobile" || (s.frontend.includes("React Native + Expo") && s.frontend.length === 1)) return "mobile";
  if (s.projectType === "wordpress" || s.projectType === "landing" || s.frontend.includes("WordPress + Elementor")) return "content";
  if (s.projectType === "automation" || (s.frontend.length === 0 && s.realtime.includes("n8n (self-hosted)"))) return "automation";
  if (s.projectType === "chrome-ext") return "extension";
  if (s.projectType === "internal-tool") return "internal";
  return "web";
}

const TS_STACK = new Set([
  "Next.js 16 (App Router)",
  "React Router v7",
  "Astro 6",
  "SvelteKit",
  "Nuxt 4",
  "TanStack Start",
  "React Native + Expo",
  "Vite + TanStack Router",
  "Qwik City",
  "NestJS",
  "Hono + CF Workers",
  "Elysia (Bun)",
  "tRPC + Next",
  "Convex",
]);
/** Front ends that bring their own server side (routes, actions, endpoints): a project built on one is not missing a backend. */
const SERVER_CAPABLE = new Set(["Next.js 16 (App Router)", "React Router v7", "Astro 6", "SvelteKit", "Nuxt 4", "TanStack Start", "Qwik City", "WordPress + Elementor"]);
const hasServer = (s: StudioState) => s.backend.length > 0 || s.frontend.some((x) => SERVER_CAPABLE.has(x));

const usesTypeScript = (s: StudioState) => [...s.frontend, ...s.backend].some((x) => TS_STACK.has(x));
const usesWordPress = (s: StudioState) => s.frontend.includes("WordPress + Elementor") || s.backend.includes("WordPress (PHP 8)");

const AUTH_FEATURES = ["Email/Pass + Magic Link", "Social OAuth (Google/Github)", "2FA & Passkeys", "RBAC + Permissions", "Multi-tenancy", "Team Invite & Roles"];
const BILLING_FEATURES = ["Billing & Subscriptions", "In-app Purchases"];
const AI_FEATURES = ["AI Assistant Copilot", "Agent Memory & Tools (MCP)"];

export const hasAuth = (s: StudioState) => s.auth.length > 0 || s.features.some((f) => AUTH_FEATURES.includes(f));
export const hasBilling = (s: StudioState) => s.payments.length > 0 || s.features.some((f) => BILLING_FEATURES.includes(f));
export const hasAi = (s: StudioState) => s.ai.length > 0 || s.features.some((f) => AI_FEATURES.includes(f)) || s.experts.includes("ai") || s.experts.includes("agents");

/* ------------------------------------------------------------------ */
/*  Rules of the trade, per project type                               */
/* ------------------------------------------------------------------ */

interface TypeRule extends L2 {
  /** Leave the rule out when it doesn't apply to this project (e.g. a payout rule without payments). */
  when?: (s: StudioState) => boolean;
}

const pays = (s: StudioState) => s.payments.length > 0;
const anyFeature = (s: StudioState, ...list: string[]) => list.some((f) => s.features.includes(f));

const tenantScoped = (s: StudioState) => anyFeature(s, "Multi-tenancy", "Team Invite & Roles", "RBAC + Permissions");
/** Postgres databases of the stack list: row-level security is available to enforce a rule in the database itself. */
const hasRowLevelSecurity = (s: StudioState) => s.database.some((d) => d === "Supabase" || d === "PostgreSQL + pgvector" || d === "Neon Serverless");

/**
 * The marketplace (split payment) product of the selected providers, as a parenthetical for the `{split}` placeholder
 * of a rule. Only providers whose product we can name with certainty are listed; "" when none is selected.
 */
function splitProducts(s: StudioState): string {
  const names = [s.payments.includes("stripe") ? "Stripe Connect" : "", s.payments.includes("iyzico") ? (s.lang === "TR" ? "Iyzico Pazaryeri" : "Iyzico Marketplace") : ""].filter(Boolean);
  return names.length ? ` (${names.join(", ")})` : "";
}

/**
 * The decisions an experienced team makes up front for each kind of product: the ones an AI tool otherwise invents
 * differently on every run. Keyed by project type id. Stack-neutral unless a rule names the technology it holds for.
 * (The FAQ on each /prompt/<type> page describes these rules; keep the two in step.)
 */
export const TYPE_RULES: Record<string, TypeRule[]> = {
  "saas-dash": [
    {
      when: (s) => tenantScoped(s) && hasRowLevelSecurity(s),
      TR: "Çok kiracılı yapı: her kayıt bir kuruma (tenant) bağlıdır ve her sorgu kurum filtresiyle çalışır; kural veritabanında satır düzeyi güvenlikle (RLS) de zorlanır.",
      EN: "Multi-tenant: every record belongs to an organization (tenant) and every query runs with the tenant filter; the rule is also enforced in the database with row-level security (RLS).",
    },
    {
      when: (s) => tenantScoped(s) && !hasRowLevelSecurity(s),
      TR: "Çok kiracılı yapı: her kayıt bir kuruma (tenant) bağlıdır ve her sorgu kurum filtresiyle çalışır; filtre tek bir veri erişim katmanında zorlanır, tek tek sorgulara bırakılmaz.",
      EN: "Multi-tenant: every record belongs to an organization (tenant) and every query runs with the tenant filter; the filter is enforced in one data-access layer, not left to individual queries.",
    },
    {
      when: hasBilling,
      TR: "Abonelik tek bir durum makinesidir: plan değişikliği, başarısız ödeme, iptal ve yeniden başlatma orada tanımlıdır; müşteri faturalarını ve ödeme yöntemini kendi yönetir (müşteri portalı).",
      EN: "The subscription is one state machine: plan change, failed payment, cancellation and reactivation are defined there; customers manage their own invoices and payment method (customer portal).",
    },
  ],
  "ai-wrapper": [
    {
      TR: "Model çağrıları sağlayıcıdan bağımsız tek bir katmanın arkasında durur; yedek model ile zaman aşımı davranışı tanımlıdır ve model değiştirmek tek dosyalık iştir.",
      EN: "Model calls sit behind one provider-agnostic layer; the fallback model and the timeout behavior are defined, and switching models is a one-file change.",
    },
    {
      TR: "Her model çağrısının token ve maliyet kaydı tutulur; kullanıcı ve plan başına kullanım sınırı sunucuda zorlanır.",
      EN: "Tokens and cost are recorded for every model call; usage limits per user and per plan are enforced on the server.",
    },
    {
      TR: "Kullanıcı girdisi sistem talimatından ayrı tutulur; araç çağrıları bir izin listesiyle sınırlanır (prompt injection'a karşı).",
      EN: "User input is kept apart from system instructions; tool calls are limited to an allow-list (against prompt injection).",
    },
  ],
  plg: [
    {
      TR: "Ölçüm baştan kurulur: aktivasyon oranı, ilk değere ulaşma süresi (TTV), haftalık aktif takım ve genişleme geliri için olay şeması ve pano.",
      EN: "Measurement is built in from the start: an event schema and a dashboard for activation rate, time to value (TTV), weekly active teams and expansion revenue.",
    },
    {
      TR: "Yeni kullanıcı ilk oturumunda ürünün ana değerine ulaşır; kayıt ile ilk değer arasındaki her adım ölçülür ve gerekçesi yoksa kaldırılır.",
      EN: "A new user reaches the product's core value in the first session; every step between sign-up and first value is measured and removed unless it earns its place.",
    },
    {
      when: hasBilling,
      TR: "Yükseltme istemi, kullanıcı ücretsiz sınıra gerçekten dayandığı anda gösterilir; sınırlar sunucuda zorlanır.",
      EN: "The upgrade prompt appears at the moment the user actually hits a free limit; the limits are enforced on the server.",
    },
  ],
  "chrome-ext": [
    {
      TR: "Manifest V3: uzaktan yüklenen kod yok; arka plan mantığı her an durdurulabilen bir service worker'da çalışır ve durumunu chrome.storage'da tutar.",
      EN: "Manifest V3: no remotely hosted code; background logic runs in a service worker that can be stopped at any time and keeps its state in chrome.storage.",
    },
    {
      TR: "Yalnız gereken izinler istenir; her host izninin gerekçesi yazılır, mümkünse isteğe bağlı (optional) izin kullanılır; ağ isteklerini değiştirmek gerekiyorsa declarativeNetRequest kullanılır.",
      EN: "Only the permissions that are needed are requested; every host permission has a written justification and is optional where possible; where network requests must be modified, declarativeNetRequest is used.",
    },
    {
      when: hasAuth,
      TR: "Eklenti, web uygulamasından aldığı kısa ömürlü token'ı chrome.storage'da tutar ve süresi dolunca yeniler; uzun ömürlü gizli anahtar eklentiye konmaz.",
      EN: "The extension keeps a short-lived token issued by the web app in chrome.storage and refreshes it on expiry; no long-lived secret ships in the extension.",
    },
  ],
  headless: [
    {
      when: pays,
      TR: "Ödeme sağlayıcıları tek bir arayüzün arkasında durur; sipariş, ödeme ve iade durumları sağlayıcıdan bağımsız bir durum makinesinde tutulur.",
      EN: "Payment providers sit behind one interface; order, payment and refund states live in a provider-independent state machine.",
    },
    {
      TR: "Fiyatlar en küçük para biriminde tamsayı olarak saklanır; stok ödeme onaylanınca düşer ve aynı ürünün fazla satılması veritabanı seviyesinde engellenir.",
      EN: "Prices are stored as integers in the minor currency unit; stock is decremented when payment is confirmed and overselling is prevented at the database level.",
    },
    {
      TR: "Her ürün sayfasında Product yapılandırılmış verisi (JSON-LD), canonical adres ve boyutu optimize edilmiş görseller vardır.",
      EN: "Every product page has Product structured data (JSON-LD), a canonical URL and size-optimized images.",
    },
  ],
  marketplace: [
    {
      when: pays,
      TR: "Ödeme bölüştürme, sağlayıcının pazaryeri ürünüyle{split} yapılır; tahsilat, komisyon kesintisi ve satıcıya aktarım bir durum makinesidir.",
      EN: "Split payments use the provider's marketplace product{split}; charge, commission deduction and payout to the seller form a state machine.",
    },
    {
      TR: "Satıcı kabulü adımlıdır: başvuru, belge doğrulama, mağaza kurulumu, ilk ürün; doğrulanmamış satıcı satış yapamaz.",
      EN: "Seller onboarding is stepped: application, document verification, store setup, first product; an unverified seller cannot sell.",
    },
    {
      TR: "Satıcı yalnız kendi siparişlerini ve teslimat için gereken alıcı bilgisini görür; alıcı ve satıcı verisi her sorguda ayrılır.",
      EN: "A seller sees only their own orders and the buyer details needed for delivery; buyer and seller data are separated in every query.",
    },
  ],
  d2c: [
    {
      when: pays,
      TR: "Yinelenen ödeme sağlayıcının abonelik ürünü ve kart saklama (tokenizasyon) özelliğiyle yapılır; kart verisi sunucuda tutulmaz. Başarısız ödeme artan aralıklarla yeniden denenir.",
      EN: "Recurring payments use the provider's subscription product and card vault (tokenization); card data never sits on the server. A failed payment is retried with increasing intervals.",
    },
    {
      TR: "Abonelik bir durum makinesidir (deneme, aktif, duraklatılmış, iptal) ve her geçiş bir bildirim tetikler; iptalden önce duraklatma ve atlama seçeneği sunulur, iptal nedeni sorulur ve kaydedilir.",
      EN: "The subscription is a state machine (trial, active, paused, cancelled) and every transition triggers a notification; pause and skip are offered before cancellation, and the cancellation reason is asked for and recorded.",
    },
    {
      TR: "Her gönderimin bir kesim tarihi vardır: bu tarihten sonra yapılan adres ya da plan değişikliği bir sonraki kutuya uygulanır.",
      EN: "Every shipment has a cut-off date: an address or plan change after it applies to the next box.",
    },
  ],
  b2b: [
    {
      TR: "ERP ya da muhasebe sistemi varsa tek doğruluk kaynağı odur: ürün, stok ve cari bilgisi oradan senkronlanır; gelen olay iki kez gelse de tek kez işlenir.",
      EN: "Where an ERP or accounting system exists it is the single source of truth: products, stock and account data sync from it; an incoming event is processed once even if it arrives twice.",
    },
    {
      TR: "Fiyat modeli: fiyat listesi + müşteri grubu + miktar kademesi; müşteri yalnız kendi fiyatını ve kredi limitini görür.",
      EN: "Pricing model: price list + customer group + quantity tier; a customer sees only their own prices and credit limit.",
    },
    {
      TR: "Sipariş onayı ve vadeli ödeme (cari hesap) rol bazlıdır; her onay kimin, ne zaman verdiğiyle kaydedilir.",
      EN: "Order approval and payment terms (account credit) are role-based; every approval is recorded with who gave it and when.",
    },
  ],
  neobank: [
    {
      TR: "Bakiye tek bir sayı olarak tutulmaz: her para hareketi çift kayıtlı, değiştirilemeyen bir işlem defterine (ledger) yazılır ve bakiye bu kayıtlardan türetilir.",
      EN: "The balance is never stored as a single number: every money movement is written to an immutable double-entry ledger and the balance is derived from it.",
    },
    {
      TR: "Tutarlar en küçük para biriminde tamsayı olarak saklanır; her kayıt para birimini taşır ve kur dönüşümü kullanılan kurla birlikte kaydedilir.",
      EN: "Amounts are stored as integers in the minor currency unit; every record carries its currency and a conversion is recorded with the rate that was used.",
    },
    {
      // With PCI DSS selected the compliance rule already says this.
      when: (s) => !s.compliance.includes("PCI DSS"),
      TR: "Kart verisi hiçbir zaman saklanmaz; sağlayıcının tokenizasyonu kullanılır.",
      EN: "Card data is never stored; the provider's tokenization is used.",
    },
    {
      TR: "Para hareketi başlatan her istek bir idempotency anahtarı taşır; hassas işlem yeniden kimlik doğrulama ister ve denetim kaydına yazılır.",
      EN: "Every request that moves money carries an idempotency key; a sensitive action requires re-authentication and is written to the audit log.",
    },
  ],
  crypto: [
    {
      TR: "Fiyat ve zincir verisi sağlayıcıdan bağımsız bir katmandan gelir (ör. fiyat için CoinGecko, zincir verisi için Alchemy ya da Helius); sağlayıcı kesilince son bilinen değer zaman damgasıyla gösterilir.",
      EN: "Price and on-chain data come through a provider-independent layer (e.g. CoinGecko for prices, Alchemy or Helius for on-chain data); when a provider is down the last known value is shown with its timestamp.",
    },
    {
      TR: "Ürün bilgi amaçlıdır: yatırım tavsiyesi sayılabilecek ifade kullanılmaz ve ilgili ekranlarda yasal uyarı gösterilir.",
      EN: "The product is for information only: no wording that could count as investment advice, and a legal disclaimer on the relevant screens.",
    },
    {
      TR: "Özel anahtar ya da kurtarma ifadesi (seed phrase) hiçbir zaman istenmez ve saklanmaz; cüzdan bağlantısı yalnız okuma içindir.",
      EN: "Private keys and seed phrases are never asked for or stored; wallet connections are read-only.",
    },
    {
      TR: "Miktar ve fiyat hesaplarında kayan nokta kullanılmaz (ondalık kitaplık ya da tamsayı); maliyet bazı ve kâr / zarar hesabı tek bir yerde tanımlıdır.",
      EN: "Amounts and prices are never calculated in floating point (a decimal library or integers); cost basis and profit / loss are defined in one place.",
    },
  ],
  invoice: [
    {
      TR: "Tutarlar en küçük para biriminde (kuruş) tamsayı olarak saklanır; vergi satır bazında hesaplanır ve yuvarlama kuralı tek bir yerde tanımlıdır.",
      EN: "Amounts are stored as integers in the minor currency unit (cents); tax is calculated per line and the rounding rule is defined in one place.",
    },
    {
      TR: "Kesilen fatura değiştirilmez: düzeltme iptal ya da iade faturasıyla yapılır; fatura numaraları sıralı ve kesintisizdir.",
      EN: "An issued invoice is never edited: corrections are made with a cancellation or credit note; invoice numbers are sequential with no gaps.",
    },
  ],
  social: [
    {
      TR: "Akış başlangıçta kronolojik ve takip ağırlıklı basit bir skorla sıralanır; etkileşime dayalı sıralamaya geçmek için gereken veri baştan toplanır.",
      EN: "The feed starts with a simple chronological, follow-weighted score; the data needed to move to engagement-based ranking is collected from day one.",
    },
    {
      TR: "Moderasyon baştan vardır: içerik bildirme, otomatik filtre, moderatör kuyruğu ve kademeli yaptırım (uyarı, kısıtlama, askıya alma).",
      EN: "Moderation is there from the start: content reporting, automated filters, a moderator queue and graduated sanctions (warning, restriction, suspension).",
    },
    {
      TR: "Engelleme ve gizlilik ayarları her sorguda uygulanır: engellenen kullanıcının içeriği hiçbir listede görünmez.",
      EN: "Blocks and privacy settings apply to every query: a blocked user's content appears in no list.",
    },
  ],
  creator: [
    {
      when: pays,
      TR: "Üretici ödemeleri, sağlayıcının pazaryeri ürünüyle{split} yapılır: platform komisyonu düşülür, aktarım ve aylık mutabakat kaydedilir.",
      EN: "Creator payouts use the provider's marketplace product{split}: the platform commission is deducted, payouts and a monthly reconciliation are recorded.",
    },
    {
      TR: "İçerik erişimi katman bazlıdır ve sunucuda zorlanır; ücretli medya imzalı ve süreli adreslerle sunulur, önizleme kuralı içerik başına tanımlanır.",
      EN: "Content access is tier-based and enforced on the server; paid media is served through signed, expiring URLs and the preview rule is set per item.",
    },
  ],
  jobboard: [
    {
      TR: "Her ilan sayfasında canonical adres ve JobPosting yapılandırılmış verisi vardır; süresi dolan ilan listelerden ve site haritasından çıkar.",
      EN: "Every listing page has a canonical URL and JobPosting structured data; an expired listing leaves the lists and the sitemap.",
    },
    {
      TR: "Aday verisinin saklama süresi tanımlıdır; aday verisini sildirebilir ve başvuru anında aydınlatma metni gösterilir.",
      EN: "Candidate data has a defined retention period; candidates can have their data deleted and see a privacy notice when they apply.",
    },
    {
      TR: "İşveren yalnız kendi ilanlarına gelen başvuruları görür; özgeçmiş dosyaları imzalı ve süreli adreslerle açılır.",
      EN: "An employer sees only the applications to their own listings; résumé files open through signed, expiring URLs.",
    },
  ],
  edtech: [
    {
      TR: "Ders videoları bir video servisinde barındırılır (ör. Cloudflare Stream, Mux) ve imzalı, süreli oynatma adresiyle sunulur; dosya doğrudan indirilemez.",
      EN: "Lesson videos are hosted on a video service (e.g. Cloudflare Stream, Mux) and served through signed, expiring playback URLs; the file cannot be downloaded directly.",
    },
    {
      TR: "İlerleme sunucuda tutulur; tamamlama kriteri kurs başına tanımlıdır ve sertifika bu kriter sağlanınca, doğrulama bağlantısıyla (PDF) üretilir.",
      EN: "Progress is kept on the server; the completion criterion is defined per course and the certificate (a PDF with a verification link) is issued once it is met.",
    },
    {
      TR: "Öğrenci yalnız kayıtlı olduğu kursun içeriğine erişir; eğitmen yalnız kendi kurslarını ve öğrencilerini görür.",
      EN: "A student reaches only the content of courses they are enrolled in; an instructor sees only their own courses and students.",
    },
  ],
  health: [
    {
      TR: "Sağlık verisi özel nitelikli kişisel veridir: uygulama katmanında şifrelenir, erişim en az yetki ilkesiyle verilir, her erişim denetim kaydına yazılır ve saklama süreleri tanımlıdır.",
      EN: "Health data is special-category personal data: encrypted at the application layer, accessed under least privilege, every access written to the audit log, with defined retention periods.",
    },
    {
      TR: "Görüntülü görüşme hazır bir WebRTC sağlayıcısıyla kurulur (ör. Daily, LiveKit); odaya yalnız randevunun tarafları, randevu saatinde girebilir.",
      EN: "Video visits run on an existing WebRTC provider (e.g. Daily, LiveKit); only the parties of the appointment can enter the room, at the appointment time.",
    },
    {
      TR: "Ürün tıbbi tavsiye üretmez; acil durumlar için yönlendirme metni her zaman görünür.",
      EN: "The product does not give medical advice; guidance for emergencies is always visible.",
    },
  ],
  proptech: [
    {
      TR: "Harita araması konum indeksiyle çalışır (Postgres'te PostGIS): sınırlayıcı kutu ve yarıçap sorguları, yakınlaştırma düzeyine göre kümeleme.",
      EN: "Map search runs on a spatial index (PostGIS on Postgres): bounding-box and radius queries, clustering by zoom level.",
    },
    {
      TR: "İlan, mahalle ve şehir sayfaları programatik üretilir; her birinde benzersiz içerik, canonical adres ve yapılandırılmış veri vardır.",
      EN: "Listing, neighborhood and city pages are generated programmatically; each has unique content, a canonical URL and structured data.",
    },
    {
      TR: "Yayından kalkan ilan arama sonuçlarından hemen düşer; ilan sahibinin iletişim bilgisi yalnız giriş yapmış kullanıcıya gösterilir.",
      EN: "A listing taken down leaves search results at once; the owner's contact details are shown to signed-in users only.",
    },
  ],
  logistics: [
    {
      TR: "Canlı konum: mobil istemci konumu aralıklarla gönderir (pil ve veri tüketimi bütçesiyle), sunucu zaman serisi olarak saklar ve operasyon paneline gerçek zamanlı yayınlar.",
      EN: "Live location: the mobile client sends its position at intervals (within a battery and data budget), the server stores it as a time series and broadcasts it to the operations dashboard in real time.",
    },
    {
      TR: "Rota optimizasyonu başlangıçta harici bir API ile yapılır (ör. Mapbox Optimization); çözücü tek bir arayüzün arkasında durur, ileride değiştirilebilir.",
      EN: "Route optimization starts with an external API (e.g. Mapbox Optimization); the solver sits behind one interface so it can be replaced later.",
    },
    {
      TR: "Her gönderinin durum geçmişi değiştirilemeyen olaylar olarak tutulur; teslimat kanıtı (imza ya da fotoğraf) kayıtla birlikte saklanır.",
      EN: "Every shipment's status history is kept as immutable events; proof of delivery (signature or photo) is stored with the record.",
    },
  ],
  ondemand: [
    {
      TR: "Eşleştirme başlangıçta mesafe, müsaitlik ve puan ağırlıklı basit bir skorla yapılır; ileride öğrenen modele geçmek için her eşleşmenin girdisi ve sonucu kaydedilir.",
      EN: "Matching starts with a simple score weighted by distance, availability and rating; the inputs and outcome of every match are recorded so a learning model can replace it later.",
    },
    {
      TR: "Talep bir durum makinesidir (arandı, eşleşti, yolda, tamamlandı, iptal); iki sağlayıcı aynı talebi aynı anda kabul edemez.",
      EN: "A request is a state machine (searching, matched, on the way, completed, cancelled); two providers cannot accept the same request at the same time.",
    },
    {
      TR: "Fiyat talep anında hesaplanıp sabitlenir; iptal ve gelmeme (no-show) ücret kuralları açıkça tanımlıdır.",
      EN: "The price is calculated and fixed at request time; cancellation and no-show fee rules are defined explicitly.",
    },
    {
      when: pays,
      TR: "Hizmet verene ödeme, sağlayıcının pazaryeri ürünüyle{split} yapılır; platform komisyonu her işlemde kaydedilir.",
      EN: "Providers are paid through the payment provider's marketplace product{split}; the platform commission is recorded on every transaction.",
    },
  ],
  booking: [
    {
      TR: "Çifte rezervasyon veritabanı seviyesinde engellenir (Postgres'te exclusion constraint, diğerlerinde benzersiz kısıt ve iyimser kilitleme); yalnız arayüz kontrolüne güvenilmez.",
      EN: "Double bookings are prevented at the database level (an exclusion constraint on Postgres, a unique constraint plus optimistic locking elsewhere); a UI check alone is never trusted.",
    },
    {
      TR: "Tüm zamanlar UTC saklanır; işletmenin ve müşterinin saat dilimi ayrı tutulur ve gösterimde ona çevrilir.",
      EN: "All times are stored in UTC; the business's and the customer's time zones are kept separately and applied on display.",
    },
    {
      TR: "İptal ve erteleme kuralları (son saat, ücret) işletme başına ayarlanır; hatırlatma randevudan önce gönderilir.",
      EN: "Cancellation and rescheduling rules (deadline, fee) are set per business; a reminder goes out before the appointment.",
    },
  ],
  crm: [
    {
      TR: "Özelleştirilebilir alanlar esnek bir şemayla tutulur (Postgres'te JSONB) ve doğrulama kuralları tanımlıdır; raporlanan alanlar indekslenir.",
      EN: "Custom fields are kept in a flexible schema (JSONB on Postgres) with defined validation rules; fields used in reports are indexed.",
    },
    {
      TR: "Veri içe aktarma adımlıdır: dosya yükleme, sütun eşleme, ön izleme ve hatalı satır raporu; içe aktarma geri alınabilir.",
      EN: "Data import is stepped: file upload, column mapping, preview and an error report for bad rows; an import can be undone.",
    },
    {
      TR: "Kayıt sahipliği ve görünürlük rol bazlıdır; her değişiklik kim, ne zaman, eski ve yeni değerle kaydedilir.",
      EN: "Record ownership and visibility are role-based; every change is recorded with who, when, the old and the new value.",
    },
  ],
  nocode: [
    {
      TR: "Sayfa içeriği sürümlenen bir blok şeması (JSON) olarak saklanır; düzenleyicideki her işlem geri alınabilir.",
      EN: "Page content is stored as a versioned block schema (JSON); every action in the editor can be undone.",
    },
    {
      TR: "Yayınlanan site statik çıktı olarak CDN'den sunulur; her yayın bir sürümdür, önceki sürüme tek adımda dönülür ve önbellek temizlenir.",
      EN: "A published site is served as static output from a CDN; every publish is a version, rollback to the previous one is a single step and purges the cache.",
    },
    {
      TR: "Özel alan adı CNAME doğrulamasıyla bağlanır ve sertifika otomatik alınır (ör. Cloudflare for SaaS).",
      EN: "A custom domain is connected through CNAME verification and its certificate is issued automatically (e.g. Cloudflare for SaaS).",
    },
    {
      TR: "Kullanıcının oluşturduğu içerik ve kod, platformdan ayrı bir kökende (origin) çalışır; yayınlanan site düzenleyicinin oturumuna erişemez.",
      EN: "User-created content and code run on an origin separate from the platform; a published site cannot reach the editor's session.",
    },
  ],
  "ai-agents": [
    {
      TR: "Önce tek ajanla kur; sorumluluklar gerçekten ayrıştığında alt ajanlara böl. Her ajanın rolü, araçları ve teslim çıktısı kendi ajan dosyasında tanımlıdır.",
      EN: "Build with a single agent first; split into subagents only when responsibilities really diverge. Each agent's role, tools and deliverable are defined in its own agent file.",
    },
    {
      TR: "Görev başına token bütçesi ve döngü sınırı vardır; bütçe aşılınca ajan durur. Pahalı ya da geri alınamayan adım insan onayı bekler.",
      EN: "Every task has a token budget and a loop limit; the agent stops when the budget is exceeded. An expensive or irreversible step waits for human approval.",
    },
    {
      TR: "Her araç çağrısı kaydedilir; ajanlar yalnız izin listesindeki araçları, en az yetkiyle kullanır.",
      EN: "Every tool call is logged; agents use only allow-listed tools, with least privilege.",
    },
  ],
  automation: [
    {
      TR: "Her olay bir idempotency anahtarı taşır ve işlenen olaylar kaydedilir; ikinci kez gelen olay atlanır ve loglanır.",
      EN: "Every event carries an idempotency key and processed events are recorded; a duplicate event is skipped and logged.",
    },
    {
      TR: "Akış tanımları araçtan bağımsız yazılır (tetikleyici, adımlar, çıktı, hata davranışı); aynı tanım n8n'de de Make'te de kurulabilir.",
      EN: "Workflow definitions are written tool-independently (trigger, steps, output, failure behavior); the same definition can be built in n8n or in Make.",
    },
    {
      TR: "Başarısız çalıştırma artan aralıklarla yeniden denenir; son denemeden sonra dead-letter kuyruğuna düşer ve uyarı üretir.",
      EN: "A failed run is retried with increasing intervals; after the last attempt it lands in a dead-letter queue and raises an alert.",
    },
  ],
  wordpress: [
    {
      when: (s) => usesWordPress(s),
      TR: "Kurulum tekrarlanabilir olmalı: child theme yapısı, gerekli eklentiler ve ayarlar WP-CLI komutlarıyla yazılır.",
      EN: "The setup must be repeatable: the child-theme structure, the required plugins and the settings are written as WP-CLI commands.",
    },
    {
      TR: "Hız: sayfa önbelleği, görsel optimizasyonu ve CDN; eklenti sayısı en azda tutulur ve her eklentinin gerekçesi yazılır.",
      EN: "Speed: page caching, image optimization and a CDN; the number of plugins is kept to a minimum and each one is justified in writing.",
    },
    {
      TR: "Bakım planı: otomatik yedek, güncelleme takvimi, güvenlik duvarı (WAF) ve giriş koruması (deneme sınırı, iki adımlı doğrulama).",
      EN: "Maintenance plan: automatic backups, an update schedule, a firewall (WAF) and login protection (attempt limits, two-factor).",
    },
  ],
  landing: [
    {
      when: (s) => !usesWordPress(s),
      TR: "Sayfalar statik üretilir; form ve e-posta için küçük bir sunucu fonksiyonu yeter.",
      EN: "Pages are generated statically; a small server function is enough for the form and email.",
    },
    {
      TR: "Ekranın ilk bölümü animasyon beklemeden görünür; animasyonlar LCP'yi geciktirmez ve prefers-reduced-motion ayarına uyar.",
      EN: "The first screen renders without waiting for animation; animations don't delay LCP and respect prefers-reduced-motion.",
    },
    {
      TR: "Her sayfanın tek bir dönüşüm hedefi ve tek bir ana eylem çağrısı (CTA) vardır.",
      EN: "Every page has one conversion goal and one primary call to action.",
    },
  ],
  mobile: [
    {
      when: (s) => hasBilling(s),
      TR: "Uygulama içinde tüketilen dijital içerik ve abonelikler mağaza faturalamasıyla satılır (StoreKit / Google Play Billing; ör. RevenueCat üzerinden); mağaza dışı ödeme yalnız mağaza kurallarının izin verdiği yerde kullanılır.",
      EN: "Digital content and subscriptions consumed in the app are sold through store billing (StoreKit / Google Play Billing, e.g. via RevenueCat); payment outside the store is used only where the store rules allow it.",
    },
    {
      when: (s) => hasBilling(s),
      TR: "Abonelik yetkisi sunucuda tutulur; deneme süresi, yenileme ve iade durumları mağazanın sunucu bildirimleriyle güncellenir.",
      EN: "The subscription entitlement is kept on the server; trial, renewal and refund states are updated from the stores' server notifications.",
    },
    {
      TR: "Uygulama açılışta ağı beklemez: son bilinen veriyi gösterir, arka planda günceller.",
      EN: "The app doesn't wait for the network on launch: it shows the last known data and refreshes in the background.",
    },
  ],
  "internal-tool": [
    {
      TR: "Yetkiler rol ve izin tablosuyla modellenir ve sunucuda zorlanır; kullanıcı yalnız yetkili olduğu satırları görür.",
      EN: "Permissions are modeled as a role and permission table and enforced on the server; a user sees only the rows they are allowed to.",
    },
    {
      TR: "Her yazma işlemi kim, ne zaman, eski ve yeni değer bilgisiyle denetim kaydına yazılır.",
      EN: "Every write is recorded in the audit log with who, when, the old and the new value.",
    },
    {
      TR: "Tablo, form ve filtre bileşenleri yeniden kullanılabilir tasarlanır; yeni bir ekran eklemek çoğunlukla yapılandırma işidir.",
      EN: "Table, form and filter components are designed for reuse; adding a new screen is mostly configuration.",
    },
  ],
};

/** The rules of the trade that apply to this project (its type's rules, minus those whose condition fails). */
export function typeRulesFor(s: StudioState): string[] {
  return (TYPE_RULES[s.projectType] ?? []).filter((r) => !r.when || r.when(s)).map((r) => r[s.lang].replace("{split}", splitProducts(s)));
}

/* ------------------------------------------------------------------ */
/*  Rules and definition of done                                       */
/* ------------------------------------------------------------------ */

const COMPLIANCE_RULES: Record<string, L2> = {
  "KVKK/GDPR": {
    TR: "KVKK / GDPR: kişisel veri envanteri tut, yalnız gereken veriyi topla, açık rıza gereken yerde iste; kullanıcı verisini dışa aktarabilsin ve sildirebilsin.",
    EN: "GDPR / KVKK: keep a personal-data inventory, collect only what is needed, ask for consent where required; users can export and delete their data.",
  },
  SOC2: {
    TR: "SOC 2: kritik işlemler denetim kaydına yazılır, erişimler en az yetki ilkesiyle verilir ve düzenli gözden geçirilir.",
    EN: "SOC 2: critical actions are written to an audit log, access follows least privilege and is reviewed regularly.",
  },
  "3D Secure": {
    TR: "3D Secure: kartlı ödemelerde zorunlu; doğrulama başarısızsa sipariş oluşmaz.",
    EN: "3D Secure: required for card payments; no order is created when authentication fails.",
  },
  "E-Fatura": {
    TR: "e-Fatura / e-Arşiv: Türkiye'deki satışlarda fatura bir özel entegratör API'si üzerinden kesilir; gönderim, durum sorgulama ve hata durumunda yeniden deneme ayrı adımlardır, fatura durumu siparişle birlikte saklanır.",
    EN: "e-Invoice (Turkey): invoices for sales in Turkey are issued through an accredited integrator's API; submission, status checks and retry on error are separate steps, and the invoice status is stored with the order.",
  },
  "PCI DSS": {
    TR: "PCI DSS: kart verisi sunucuya hiç değmez; ödeme sağlayıcının barındırdığı alanlar ya da ödeme sayfası kullanılır.",
    EN: "PCI DSS: card data never touches the server; use the payment provider's hosted fields or checkout page.",
  },
};

/** Working rules that fit this project (language family, database, payments, compliance). */
export function rulesFor(s: StudioState, paymentNames: string): string[] {
  const tr = s.lang === "TR";
  const fam = familyOf(s);
  const wp = usesWordPress(s);
  const ts = usesTypeScript(s);
  const out: string[] = [...typeRulesFor(s)];
  if (wp) {
    out.push(
      tr
        ? "WordPress kodlama standartlarına uy; girdiyi temizle (sanitize), çıktıyı kaçışla (escape); her form ve AJAX isteğinde nonce ve yetki (capability) kontrolü yap; çekirdek ve üçüncü taraf eklenti dosyalarını değiştirme."
        : "Follow the WordPress coding standards; sanitize input, escape output; check a nonce and the capability on every form and AJAX request; never edit core or third-party plugin files.",
    );
  }
  if (hasMobileApp(s)) {
    out.push(
      tr
        ? "İki istemci var (mobil uygulama ve web arayüzü): ikisi aynı API'yi ve aynı şema tiplerini kullanır; iş kuralı istemcilerde tekrar yazılmaz."
        : "There are two clients (the mobile app and the web front end): both use the same API and the same schema types; business rules are not re-implemented in the clients.",
    );
  }
  if (ts) {
    out.push(tr ? "TypeScript strict; `any` yok. Dışarıdan gelen her girdi sınırda bir şema ile doğrulanır." : "TypeScript strict mode; no `any`. Every external input is validated against a schema at the boundary.");
  }
  if (!wp && !ts) {
    out.push(tr ? "Dışarıdan gelen her girdi sınırda doğrulanır; kullanılan dilin en sıkı tip ve lint ayarları açık." : "Every external input is validated at the boundary; the strictest type and lint settings of the language in use are on.");
  }
  out.push(tr ? "Gizli anahtarlar yalnız ortam değişkenlerinde durur; kodda, logda ve istemci paketinde asla." : "Secrets live only in environment variables, never in code, logs or the client bundle.");
  // A site without sign-in has nothing to authorize (its forms are covered by their own acceptance criterion).
  if (hasAuth(s) || (hasServer(s) && fam !== "content")) out.push(tr ? "Yetki her istekte sunucuda kontrol edilir, yalnız arayüzde değil." : "Authorization is checked on the server for every request, never only in the UI.");
  if (s.database.length > 0 && !(wp && !ts)) {
    out.push(tr ? "Şema değişiklikleri depoda sürümlenir (migration ya da şema dosyası); elle değişiklik yok." : "Schema changes are versioned in the repo (migrations or schema files); no manual changes.");
  }
  if (fam === "content") {
    out.push(tr ? "Her şablon ve form yayından önce kontrol edilir: bağlantılar, form gönderimi, mobil görünüm." : "Every template and form is checked before release: links, form submission, mobile layout.");
  } else if (fam === "automation") {
    out.push(tr ? "Her akış örnek veriyle test edilir; her akışın hata senaryosu en az bir kez denenir." : "Every workflow is tested on sample data; the failure path of every workflow is exercised at least once.");
  } else {
    out.push(tr ? "Her özellik testle gelir: mantık için birim testi, kritik akış için bir uçtan uca test." : "Every feature ships with tests: unit tests for logic, one end-to-end test for the critical flow.");
  }
  if (paymentNames) {
    out.push(
      tr
        ? `Ödeme akışı: ${paymentNames} → imzası doğrulanan webhook → aynı olay iki kez gelse de tek kez işlenir → sipariş ya da abonelik durumu güncellenir → işlem kaydedilir.`
        : `Payment flow: ${paymentNames} → signature-verified webhook → processed once even if the event arrives twice → the order or subscription status is updated → the change is logged.`,
    );
  }
  for (const c of s.compliance) {
    const r = COMPLIANCE_RULES[c];
    out.push(r ? r[s.lang] : tr ? `${c}: gereklerini listele ve kapsamdaki her özellikte uygula.` : `${c}: list its requirements and apply them to every feature in scope.`);
  }
  out.push(
    tr ? "Kapsamın dışına çıkma: istenmeyen özellik, soyutlama ya da bağımlılık ekleme." : "Stay in scope: no unrequested features, abstractions or dependencies.",
    tr ? "Yer tutucu, TODO ya da uydurma veri bırakma; emin olmadığın yerde varsayımını yaz." : "No placeholders, TODOs or invented facts; where you are unsure, state your assumption.",
  );
  return out;
}

const DONE: Record<Family, L2> = {
  web: {
    TR: "Kritik akışlar uçtan uca testle geçiyor; Lighthouse (performans, erişilebilirlik, SEO) 90 ve üzeri; bilinen kritik güvenlik açığı yok.",
    EN: "Critical flows pass end-to-end tests; Lighthouse (performance, accessibility, SEO) is 90 or higher; no known critical vulnerabilities.",
  },
  content: {
    TR: "Core Web Vitals yeşil (LCP < 2,5 sn, INP < 200 ms, CLS < 0,1); her sayfada başlık, açıklama ve yapılandırılmış veri var; formlar uçtan uca çalışıyor.",
    EN: "Core Web Vitals are green (LCP < 2.5 s, INP < 200 ms, CLS < 0.1); every page has a title, description and structured data; forms work end to end.",
  },
  mobile: {
    TR: "iOS ve Android'de kritik akışlar çalışıyor; soğuk açılış 2 saniyenin altında; çevrimdışıyken veri kaybı yok; mağaza inceleme kurallarına aykırı bir şey yok.",
    EN: "Critical flows work on iOS and Android; cold start is under 2 seconds; no data loss while offline; nothing violates the store review guidelines.",
  },
  automation: {
    TR: "Her akış örnek veriyle uçtan uca çalışıyor; aynı olay iki kez gelince tek kez işleniyor; başarısız çalıştırma yeniden deneniyor ve uyarı üretiyor.",
    EN: "Every workflow runs end to end on sample data; the same event arriving twice is processed once; a failed run is retried and raises an alert.",
  },
  extension: {
    TR: "Eklenti temiz bir tarayıcı profilinde yükleniyor; yalnız gereken izinleri istiyor; mağaza politikalarına uygun.",
    EN: "The extension loads in a clean browser profile; it asks only for the permissions it needs; it complies with the store policies.",
  },
  internal: {
    TR: "Roller ve yetkiler doğru çalışıyor; kritik işlemler denetim kaydına yazılıyor; ekip gerçek veriyle kullanabiliyor.",
    EN: "Roles and permissions work correctly; critical actions are written to the audit log; the team can use it with real data.",
  },
};

const DONE_MOBILE_APP: L2 = {
  TR: "Mobil uygulamada kritik akışlar iOS ve Android'de çalışıyor.",
  EN: "The critical flows of the mobile app work on iOS and Android.",
};

export const doneFor = (s: StudioState): string => DONE[familyOf(s)][s.lang] + (hasMobileApp(s) && familyOf(s) !== "mobile" ? ` ${DONE_MOBILE_APP[s.lang]}` : "");

/** The closing self-check, fitted to the kind of project: criteria, tests, a look at the result, security, report. */
export function finalCheckFor(s: StudioState): string[] {
  const tr = s.lang === "TR";
  const fam = familyOf(s);
  const runTests: L2 = {
    TR: "Testleri çalıştır (birim testleri ve kritik akışlar için uçtan uca); hepsi geçene kadar düzelt.",
    EN: "Run the tests (unit tests and end-to-end for the critical flows); fix until they all pass.",
  };
  const test: Record<Family, L2> = {
    web: runTests,
    internal: runTests,
    content: {
      TR: "Her şablonu mobil ve masaüstünde aç; formları gerçekten gönderip sonucun ulaştığını doğrula; kırık bağlantı kalmasın.",
      EN: "Open every template on mobile and desktop; actually submit the forms and confirm the result arrives; leave no broken links.",
    },
    mobile: {
      TR: "Testleri çalıştır; kritik akışları iOS ve Android simülatöründe dene; hepsi geçene kadar düzelt.",
      EN: "Run the tests; run the critical flows on the iOS and Android simulators; fix until they all pass.",
    },
    automation: {
      TR: "Her akışı örnek veriyle uçtan uca çalıştır; aynı olayı iki kez gönder ve tek kez işlendiğini doğrula.",
      EN: "Run every workflow end to end on sample data; send the same event twice and confirm it is processed once.",
    },
    extension: {
      TR: "Testleri çalıştır; eklentiyi temiz bir tarayıcı profilinde yükleyip kritik akışları dene.",
      EN: "Run the tests; load the extension in a clean browser profile and try the critical flows.",
    },
  };
  const look: Record<Family, L2> = {
    web: {
      TR: "Kritik ekranların ekran görüntüsünü al; boş, hata ve yükleniyor durumlarını kontrol et. Lighthouse 90'ın altındaysa nedenini bul ve düzelt.",
      EN: "Take screenshots of the critical screens; check the empty, error and loading states. If Lighthouse is below 90, find the cause and fix it.",
    },
    content: {
      TR: "Core Web Vitals'ı ölç; yeşil değilse nedenini bul ve düzelt. Her sayfanın başlığını, açıklamasını ve yapılandırılmış verisini kontrol et.",
      EN: "Measure Core Web Vitals; if they are not green, find the cause and fix it. Check the title, description and structured data of every page.",
    },
    mobile: {
      TR: "Soğuk açılışı, çevrimdışı davranışı ve bildirim izni akışını kontrol et; küçük ve büyük ekranda görünümü doğrula.",
      EN: "Check cold start, offline behavior and the notification permission flow; verify the layout on a small and a large screen.",
    },
    automation: {
      TR: "Bir adımı bilerek başarısız kıl; yeniden denemenin çalıştığını ve uyarının geldiğini gör.",
      EN: "Fail a step on purpose; see the retry work and the alert arrive.",
    },
    extension: {
      TR: "İstenen her izin için nedenini yaz; desteklenen sitelerde ve desteklenmeyen bir sayfada dene.",
      EN: "Write down the reason for every permission requested; try it on the supported sites and on an unsupported page.",
    },
    internal: {
      TR: "Her rolle giriş yapıp görmemesi gereken veriyi göremediğini doğrula; kritik bir işlemin denetim kaydına düştüğünü kontrol et.",
      EN: "Sign in with every role and confirm it cannot see data it should not; check that a critical action lands in the audit log.",
    },
  };
  return [
    tr ? "Kapsamdaki her özelliğin kabul kriterini tek tek işaretle; eksik varken “bitti” deme." : "Tick off the acceptance criterion of every feature in scope; don't call it done while anything is missing.",
    test[fam][s.lang] + (hasMobileApp(s) && fam !== "mobile" ? (tr ? " Mobil uygulamanın kritik akışlarını iOS ve Android simülatöründe dene." : " Run the mobile app's critical flows on the iOS and Android simulators.") : ""),
    look[fam][s.lang],
    tr ? "Güvenlik turu: gizli anahtar sızıntısı yok, yetki sunucuda kontrol ediliyor, her girdi doğrulanıyor." : "Security pass: no leaked secrets, authorization checked on the server, every input validated.",
    tr ? "Kısa bir rapor yaz: ne yapıldı, test sonuçları, varsayımlar, bilinen riskler, sıradaki adım." : "Write a short report: what was built, test results, assumptions, known risks, next step.",
  ];
}

/* ------------------------------------------------------------------ */
/*  Feature acceptance criteria                                        */
/* ------------------------------------------------------------------ */

/** Keyed by the exact feature label of data.ts → FEATURE_GROUPS. */
export const FEATURE_CRITERIA: Record<string, L2> = {
  "Email/Pass + Magic Link": {
    TR: "Kayıt, giriş ve şifre sıfırlama çalışır; sihirli bağlantı tek kullanımlık ve sürelidir; giriş denemelerinde oran sınırı vardır.",
    EN: "Sign-up, sign-in and password reset work; the magic link is single-use and expires; sign-in attempts are rate-limited.",
  },
  "Social OAuth (Google/Github)": {
    TR: "Google ve GitHub ile giriş çalışır; aynı e-postaya sahip hesaplar güvenli biçimde eşlenir; sağlayıcı hatası kullanıcıya anlaşılır gösterilir.",
    EN: "Sign-in with Google and GitHub works; accounts with the same email are linked safely; provider errors are shown clearly.",
  },
  "2FA & Passkeys": {
    TR: "TOTP ile iki adımlı doğrulama ve kurtarma kodları vardır; passkey ile kayıt ve giriş yapılır; kapatmak yeniden doğrulama ister.",
    EN: "TOTP two-factor with recovery codes; sign-up and sign-in with passkeys; turning it off requires re-authentication.",
  },
  "RBAC + Permissions": {
    TR: "Roller ve izinler sunucuda zorlanır; yetkisiz istek 403 döner; arayüz yetkisi olmayan eylemi göstermez.",
    EN: "Roles and permissions are enforced on the server; an unauthorized request returns 403; the UI hides actions the user may not take.",
  },
  "Multi-tenancy": {
    TR: "Her kayıt bir kuruma bağlıdır; bir kurumun kullanıcısı başka kurumun verisine erişemez ve bu testle kanıtlanır.",
    EN: "Every record belongs to an organization; a user of one organization cannot reach another's data, and a test proves it.",
  },
  "Team Invite & Roles": {
    TR: "E-postayla davet tek kullanımlık ve süreli bağlantıyla yapılır; rol değiştirme ve üyeyi çıkarma çalışır; son yönetici çıkarılamaz.",
    EN: "Email invites use a single-use, expiring link; changing roles and removing members works; the last admin cannot be removed.",
  },
  "Dashboard + Command Palette": {
    TR: "Ana panel temel metrikleri ve son etkinliği gösterir; ⌘K komut paleti gezinme ve sık eylemleri kapsar; boş durum yönlendiricidir.",
    EN: "The dashboard shows the key metrics and recent activity; the ⌘K palette covers navigation and frequent actions; the empty state guides the user.",
  },
  "Advanced CRUD + Bulk Ops": {
    TR: "Liste filtreleme, sıralama ve sayfalama destekler; toplu seçimle işlem yapılır; silme geri alınabilir ya da onay ister.",
    EN: "Lists support filtering, sorting and pagination; bulk selection runs actions; deletion is undoable or asks for confirmation.",
  },
  "File Upload + CDN": {
    TR: "Dosya tipi ve boyutu sunucuda doğrulanır; yükleme ilerlemesi görünür; dosyalara yalnız yetkili kullanıcı erişir.",
    EN: "File type and size are validated on the server; upload progress is visible; only authorized users can reach the files.",
  },
  "Realtime Presence": {
    TR: "Kimlerin çevrimiçi olduğu anlık görünür; bağlantı kopunca otomatik yeniden bağlanır; sekme kapanınca kullanıcı listeden düşer.",
    EN: "Who is online shows live; it reconnects automatically after a drop; the user leaves the list when the tab closes.",
  },
  "Global Search (⌘K)": {
    TR: "Arama yazım hatasına dayanıklıdır; sonuçlar kullanıcının yetkisine göre filtrelenir; klavyeyle gezilebilir.",
    EN: "Search tolerates typos; results are filtered by the user's permissions; it is fully keyboard-navigable.",
  },
  "Notifications Center": {
    TR: "Uygulama içi bildirim listesi okundu durumunu tutar; kullanıcı bildirim türlerini açıp kapatabilir.",
    EN: "The in-app list tracks read state; users can switch notification types on and off.",
  },
  "Comments & Threads": {
    TR: "Yorumlar yanıt zinciri ve @bahsetme destekler; düzenleme ve silme yalnız sahibi ve yöneticiler içindir.",
    EN: "Comments support reply threads and @mentions; editing and deleting are limited to the author and admins.",
  },
  "Ratings & Reviews": {
    TR: "Kullanıcı başına tek değerlendirme yapılır; ortalama puan doğru hesaplanır; uygunsuz içerik bildirilebilir ve gizlenebilir.",
    EN: "One rating per user; the average is computed correctly; inappropriate content can be reported and hidden.",
  },
  "Chat + Video Call": {
    TR: "Birebir ve grup mesajlaşma çalışır; mesajlar sıralı ve kalıcıdır; görüntülü arama hazır bir sağlayıcı (WebRTC) üzerinden kurulur.",
    EN: "One-to-one and group messaging work; messages are ordered and persisted; video calls run through an existing provider (WebRTC).",
  },
  "Calendar & Scheduling": {
    TR: "Müsaitlik ve saat dilimi doğru işlenir; çakışan randevu oluşmaz; onay ve hatırlatma gönderilir.",
    EN: "Availability and time zones are handled correctly; double bookings cannot happen; confirmations and reminders are sent.",
  },
  "Kanban / Board View": {
    TR: "Kartlar sürükle bırak ile taşınır ve sıra kalıcıdır; arayüz iyimser güncellenir, hata olursa geri alınır.",
    EN: "Cards move by drag and drop and the order persists; the UI updates optimistically and rolls back on error.",
  },
  "Analytics Charts": {
    TR: "Grafikler tarih aralığına göre filtrelenir; veri yokken anlaşılır boş durum gösterilir; sorgular indeks kullanır.",
    EN: "Charts filter by date range; a clear empty state shows when there is no data; the queries use indexes.",
  },
  "Billing & Subscriptions": {
    TR: "Plan satın alma, yükseltme, düşürme ve iptal çalışır; ödeme sonucu webhook ile işlenip yetki güncellenir; fatura geçmişi görünür.",
    EN: "Buying, upgrading, downgrading and cancelling a plan work; payment results arrive by webhook and update the entitlement; invoice history is visible.",
  },
  "API Keys & Rate Limit": {
    TR: "Anahtar yalnız oluşturulurken gösterilir ve özet (hash) olarak saklanır; anahtar başına oran sınırı vardır; iptal anında geçerlidir.",
    EN: "A key is shown only once and stored hashed; each key has a rate limit; revoking takes effect immediately.",
  },
  "Webhooks & Events": {
    TR: "Gönderimler imzalıdır; başarısız teslimat artan aralıklarla yeniden denenir; teslimat günlüğü görüntülenebilir.",
    EN: "Deliveries are signed; failed deliveries retry with backoff; a delivery log can be inspected.",
  },
  "Audit Logs": {
    TR: "Kim, neyi, ne zaman yaptı kaydedilir; kayıtlar değiştirilemez; filtrelenip dışa aktarılabilir.",
    EN: "Who did what and when is recorded; entries cannot be modified; the log can be filtered and exported.",
  },
  "Admin Panel + Impersonate": {
    TR: "Yönetici kullanıcı arayıp askıya alabilir; “kullanıcı olarak gör” yalnız yöneticiye açıktır ve denetim kaydına yazılır.",
    EN: "Admins can find and suspend users; “view as user” is admin-only and written to the audit log.",
  },
  "Affiliate System": {
    TR: "Ortak başına takip bağlantısı vardır; komisyon doğru hesaplanır; ödeme raporu alınabilir.",
    EN: "Each affiliate has a tracking link; commission is calculated correctly; a payout report is available.",
  },
  "Referral + Credits": {
    TR: "Kullanıcıya özel davet bağlantısı vardır; ödül koşulu açıktır ve bir kez verilir; kötüye kullanıma karşı tavan vardır.",
    EN: "Each user has an invite link; the reward condition is clear and granted once; a cap protects against abuse.",
  },
  "In-app Onboarding Tour": {
    TR: "İlk girişte adım adım tur başlar ve atlanabilir; tamamlanma oranı ölçülür.",
    EN: "A step-by-step tour starts on first sign-in and can be skipped; completion is measured.",
  },
  "AI Assistant Copilot": {
    TR: "Yanıtlar akışlı gelir; asistan yalnız kullanıcının erişebildiği veriyi bağlam olarak kullanır; kullanıcı başına kullanım sınırı vardır.",
    EN: "Responses stream; the assistant uses only data the user may access as context; usage is capped per user.",
  },
  "Agent Memory & Tools (MCP)": {
    TR: "Araç çağrıları yetkilendirilir ve kaydedilir; kalıcı bellek kullanıcı ya da kurum kapsamındadır ve silinebilir.",
    EN: "Tool calls are authorized and logged; persistent memory is scoped to the user or organization and can be deleted.",
  },
  "Scheduled Jobs & Triggers": {
    TR: "Zamanlanmış işler tekrar çalışsa da aynı sonucu verir (idempotent); başarısızlıkta yeniden dener ve uyarı üretir.",
    EN: "Scheduled jobs are idempotent; on failure they retry and raise an alert.",
  },
  "Human-in-the-loop Approvals": {
    TR: "Riskli adım onay gelene kadar bekler; onay ve ret, kimin verdiğiyle birlikte kaydedilir.",
    EN: "A risky step waits for approval; approvals and rejections are recorded with who gave them.",
  },
  "Workflow Builder": {
    TR: "Akış tetikleyici ve adımlardan kurulur; taslak ve yayın ayrıdır; her çalıştırmanın günlüğü görünür.",
    EN: "A workflow is built from a trigger and steps; draft and published are separate; every run has a visible log.",
  },
  "Integrations (Slack/Notion/Sheets)": {
    TR: "Bağlantı OAuth ile kurulur; token şifreli saklanır; kullanıcı bağlantıyı kesebilir ve hata durumu görünür.",
    EN: "Connections use OAuth; tokens are stored encrypted; users can disconnect and see error states.",
  },
  "CMS & Blog": {
    TR: "İçerik taslak ve yayın durumuna sahiptir; kalıcı bağlantı (slug) ve SEO alanları düzenlenir; yayından önce önizleme yapılır.",
    EN: "Content has draft and published states; slug and SEO fields are editable; preview works before publishing.",
  },
  "Contact Forms & Lead Capture": {
    TR: "Form sunucuda doğrulanır ve spam'e karşı korunur; gönderim bildirim e-postası üretir ve panelde listelenir.",
    EN: "Forms are validated on the server and protected against spam; a submission sends a notification email and is listed in the panel.",
  },
  "SEO Pages & Sitemap": {
    TR: "Her sayfada benzersiz başlık, açıklama ve canonical vardır; sitemap.xml ve robots.txt üretilir; yapılandırılmış veri doğrulanır.",
    EN: "Every page has a unique title, description and canonical; sitemap.xml and robots.txt are generated; structured data validates.",
  },
  "Multi-language (i18n)": {
    TR: "Her dilin kendi adresi ve hreflang etiketi vardır; metinler çeviri dosyalarındadır, kodda sabit metin kalmaz.",
    EN: "Each language has its own URL and hreflang tag; strings live in translation files, none hard-coded.",
  },
  "Push Notifications": {
    TR: "İzin doğru anda istenir; cihaz token'ları yönetilir; kullanıcı bildirim türlerini kapatabilir.",
    EN: "Permission is requested at the right moment; device tokens are managed; users can switch notification types off.",
  },
  "Offline Mode & Sync": {
    TR: "Çevrimdışıyken okuma ve yazma çalışır; bağlantı gelince kuyruk gönderilir; çakışma kuralı açıkça tanımlıdır.",
    EN: "Reading and writing work offline; the queue syncs when the connection returns; the conflict rule is defined explicitly.",
  },
  "In-app Purchases": {
    TR: "Satın alma mağaza faturalamasıyla (StoreKit / Play Billing) yapılır; makbuz sunucuda doğrulanır; satın alımlar geri yüklenebilir.",
    EN: "Purchases go through store billing (StoreKit / Play Billing); receipts are verified on the server; purchases can be restored.",
  },
};

/** Acceptance criterion of a feature; "" for one the knowledge base doesn't know (free text from the API, an admin-added label). */
export function criteriaFor(feature: string, lang: OutputLang): string {
  return FEATURE_CRITERIA[feature]?.[lang] ?? "";
}

/** "<feature> — <criterion>", or the bare name when there is no criterion. */
export function featureLine(feature: string, lang: OutputLang): string {
  const c = criteriaFor(feature, lang);
  return c ? `${feature} — ${c}` : feature;
}

/** What to do about features without a criterion (printed once, after the list). */
export const OWN_CRITERIA: L2 = {
  TR: "Kriteri yazılmamış özellikler için önce ölçülebilir bir kabul kriteri yaz (mutlu yol, hata, yetkisiz erişim) ve onay iste.",
  EN: "For features listed without a criterion, first write a measurable acceptance criterion (happy path, errors, unauthorized access) and ask for approval.",
};

export const lacksCriteria = (features: string[]): boolean => features.some((f) => !FEATURE_CRITERIA[f]);

/* ------------------------------------------------------------------ */
/*  Expert briefs                                                      */
/* ------------------------------------------------------------------ */

export interface ExpertBrief {
  task: L2;
  deliver: L2;
  done: L2;
}

/** Keyed by built-in expert id. Stack-neutral: the technology section carries the stack specifics. */
export const EXPERT_BRIEFS: Record<string, ExpertBrief> = {
  cto: {
    task: {
      TR: "Sistem mimarisini tasarla: bileşenler ve sınırları, veri modeli, API sözleşmesi, yetkilendirme modeli, önbellek ve arka plan işleri. Seçilen stack'in bu projede güçlü olduğu ve zorlanacağı yerleri açıkla; ölçekleme planını yaz.",
      EN: "Design the system architecture: components and their boundaries, data model, API contract, authorization model, caching and background jobs. Explain where the chosen stack is strong for this project and where it will strain; write the scaling plan.",
    },
    deliver: {
      TR: "Mimari özeti (bileşen şeması Mermaid ile), veri modeli (tablo, alan, ilişki, indeks), API sözleşmesi (uç, girdi, çıktı, hata kodları), klasör yapısı, ölçekleme ve maliyet notu.",
      EN: "Architecture summary (component diagram in Mermaid), data model (tables, fields, relations, indexes), API contract (endpoint, input, output, error codes), folder structure, scaling and cost notes.",
    },
    done: {
      TR: "Kapsamdaki her özelliğin veri modelinde ve API'de karşılığı var; yetki kuralı her uç için yazılı; tek hata noktaları ve önlemleri belirtilmiş.",
      EN: "Every feature in scope maps to the data model and the API; the authorization rule is written for every endpoint; single points of failure and their mitigations are named.",
    },
  },
  pm: {
    task: {
      TR: "PRD yaz: çözülen sorun, hedef kullanıcı, kullanıcı hikâyeleri (Jobs-to-be-Done), kabul kriterleri, uç durumlar, kapsam dışı kalanlar ve başarı metrikleri (North Star, aktivasyon, elde tutma). Yol haritasını RICE ile önceliklendir ve ilk sürümün (MVP) kapsamını çiz.",
      EN: "Write the PRD: the problem, target user, user stories (Jobs-to-be-Done), acceptance criteria, edge cases, what is out of scope, and success metrics (North Star, activation, retention). Prioritize the roadmap with RICE and draw the scope of the first release (MVP).",
    },
    deliver: {
      TR: "PRD belgesi, hikâye başına kabul kriterleri tablosu, RICE puanlı öncelik listesi, MVP kapsamı ve kapsam dışı listesi.",
      EN: "The PRD, a table of acceptance criteria per story, a RICE-scored priority list, the MVP scope and an out-of-scope list.",
    },
    done: {
      TR: "Her hikâyenin test edilebilir kabul kriteri var; MVP tek cümleyle anlatılabiliyor; her metrik ölçülebilir bir olaya bağlı.",
      EN: "Every story has testable acceptance criteria; the MVP can be stated in one sentence; every metric maps to a measurable event.",
    },
  },
  design: {
    task: {
      TR: "Tasarım sistemini kur: renk, tipografi, aralık ve bileşen kuralları; seçilen arayüz teknolojisinin bileşen kütüphanesiyle uyumlu olsun. En kritik 3 akışın ekranlarını boş, hata ve yükleniyor durumlarıyla tarif et. Klavye ve ekran okuyucu kullanımını baştan hesaba kat.",
      EN: "Set up the design system: color, typography, spacing and component rules that fit the component library of the chosen UI technology. Describe the screens of the 3 most critical flows, including their empty, error and loading states. Design for keyboard and screen-reader use from the start.",
    },
    deliver: {
      TR: "Tasarım tokenları (tablo), bileşen envanteri, 3 kritik akışın ekran ekran tarifi, mobil ve masaüstü düzen kuralları.",
      EN: "Design tokens (table), component inventory, screen-by-screen description of the 3 critical flows, layout rules for mobile and desktop.",
    },
    done: {
      TR: "Kontrast WCAG AA'yı karşılıyor; her ekranın boş, hata ve yükleniyor durumu tarifli; bileşenler tokenların dışında değer kullanmıyor.",
      EN: "Contrast meets WCAG AA; every screen has its empty, error and loading state described; components use no values outside the tokens.",
    },
  },
  growth: {
    task: {
      TR: "Büyüme planını yaz: aktivasyon hunisi, “aha” anının tanımı, davet ve paylaşım döngüsü, onboarding kontrol listesi ve ilk 90 gün için haftalık deney listesi (hipotez, metrik, başarı eşiği).",
      EN: "Write the growth plan: activation funnel, definition of the aha moment, invite and sharing loop, onboarding checklist, and a weekly experiment list for the first 90 days (hypothesis, metric, success threshold).",
    },
    deliver: {
      TR: "Huni şeması (adım, olay, hedef oran), onboarding kontrol listesi, deney tablosu, davet mekaniğinin kuralları.",
      EN: "Funnel diagram (step, event, target rate), onboarding checklist, experiment table, rules of the invite mechanic.",
    },
    done: {
      TR: "Her huni adımı bir analitik olayına bağlı; her deneyin metriği ve başarı eşiği yazılı.",
      EN: "Every funnel step maps to an analytics event; every experiment has a metric and a success threshold.",
    },
  },
  seo: {
    task: {
      TR: "Arama ve AI arama (AEO) planını yaz: site mimarisi ve adres yapısı, sayfa şablonları (başlık, açıklama, schema.org), programatik sayfa fırsatları, iç bağlantı kuralları ve ChatGPT ya da Perplexity gibi yanıt motorlarında kaynak gösterilmeyi sağlayan içerik biçimi.",
      EN: "Write the search and AI-search (AEO) plan: site architecture and URL structure, page templates (title, description, schema.org), programmatic page opportunities, internal-linking rules, and the content format that gets cited by answer engines such as ChatGPT and Perplexity.",
    },
    deliver: {
      TR: "Adres haritası, şablon başına meta ve yapılandırılmış veri örneği, programatik sayfa listesi, iç bağlantı kuralları, teknik SEO kontrol listesi.",
      EN: "URL map, a meta and structured-data example per template, programmatic page list, internal-linking rules, technical SEO checklist.",
    },
    done: {
      TR: "Her şablonda benzersiz başlık, açıklama, canonical ve yapılandırılmış veri var; site haritası ve robots kuralları tanımlı.",
      EN: "Every template has a unique title, description, canonical and structured data; sitemap and robots rules are defined.",
    },
  },
  devops: {
    task: {
      TR: "Yayın ve operasyon planını yaz: CI/CD hattı (önizleme ve üretim), ortamlar, gizli anahtar yönetimi, gözlemlenebilirlik (log, iz, uyarı), SLO'lar, olay müdahale rehberi (runbook), maliyet tahmini ve ölçekleme eşikleri. Seçilen barındırma ortamına göre somut ol.",
      EN: "Write the release and operations plan: CI/CD pipeline (preview and production), environments, secrets management, observability (logs, traces, alerts), SLOs, incident runbook, cost estimate and scaling thresholds. Be concrete for the chosen hosting.",
    },
    deliver: {
      TR: "CI/CD yapılandırması, ortam ve gizli anahtar tablosu, uyarı kuralları, runbook, aylık maliyet tablosu.",
      EN: "CI/CD configuration, environment and secrets table, alert rules, runbook, monthly cost table.",
    },
    done: {
      TR: "Önizleme ve üretim yayını tek komutla yapılıyor; geri alma adımı yazılı ve denenmiş; kritik uyarıların sahibi belli.",
      EN: "Preview and production deploys run with one command; the rollback step is written and tested; critical alerts have an owner.",
    },
  },
  security: {
    task: {
      TR: "Güvenlik ve uyum planını yaz: tehdit modeli (STRIDE), OWASP Top 10 kontrol listesi, oturum ve yetki sertleştirme, veri sınıflandırma, seçilen uyumluluk gereklerinin haritası (veri envanteri, saklama süreleri, silme akışı) ve denetim kaydı şeması.",
      EN: "Write the security and compliance plan: threat model (STRIDE), OWASP Top 10 checklist, session and authorization hardening, data classification, a map of the selected compliance requirements (data inventory, retention periods, deletion flow) and the audit-log schema.",
    },
    deliver: {
      TR: "STRIDE tablosu (tehdit, etki, önlem), kontrol listesi, veri envanteri, denetim kaydı şeması, güvenlik test senaryoları.",
      EN: "STRIDE table (threat, impact, mitigation), checklist, data inventory, audit-log schema, security test scenarios.",
    },
    done: {
      TR: "Yüksek riskli her tehdidin önlemi ve testi var; kişisel verinin nerede tutulduğu ve nasıl silindiği yazılı.",
      EN: "Every high-risk threat has a mitigation and a test; where personal data lives and how it is deleted is documented.",
    },
  },
  copy: {
    task: {
      TR: "Ürünün metinlerini yaz: açılış sayfası (başlık, alt başlık, CTA, 3 fayda bloğu, itiraz yanıtları), fiyat sayfası, 5 e-postalık onboarding dizisi ve arayüz mikro metinleri (boş durumlar, hatalar, onaylar). Hedef kullanıcının kendi kelimeleriyle yaz.",
      EN: "Write the product copy: landing page (headline, subheadline, CTA, 3 benefit blocks, objection handling), pricing page, a 5-email onboarding sequence and UI microcopy (empty states, errors, confirmations). Use the target user's own words.",
    },
    deliver: {
      TR: "Bölüm bölüm açılış sayfası metni, fiyat sayfası metni, 5 e-posta (konu ve gövde), mikro metin tablosu.",
      EN: "Section-by-section landing copy, pricing copy, 5 emails (subject and body), a microcopy table.",
    },
    done: {
      TR: "Her bölümde tek ve net bir CTA var; her iddia üründe gerçekten bulunan bir özelliğe dayanıyor; metin çıktı dilinde doğal okunuyor.",
      EN: "Each section has one clear CTA; every claim rests on a feature that exists in the product; the copy reads naturally in the output language.",
    },
  },
  data: {
    task: {
      TR: "Ölçüm planını yaz: North Star ve destekleyici metrikler, olay ve özellik sözlüğü, huni ve elde tutma tanımları, veri ambarı şeması, pano listesi ve veri kalitesi testleri. Kişisel veriyi işaretle.",
      EN: "Write the measurement plan: North Star and supporting metrics, event and property dictionary, funnel and retention definitions, warehouse schema, dashboard list and data-quality tests. Flag personal data.",
    },
    deliver: {
      TR: "Olay sözlüğü (olay, özellikleri, ne zaman tetiklenir), metrik tanımları, pano listesi, veri kalitesi testleri.",
      EN: "Event dictionary (event, properties, when it fires), metric definitions, dashboard list, data-quality tests.",
    },
    done: {
      TR: "Her metrik sözlükteki olaylardan hesaplanabiliyor; olay adları tek bir adlandırma kuralına uyuyor.",
      EN: "Every metric can be computed from events in the dictionary; event names follow one naming convention.",
    },
  },
  ai: {
    task: {
      TR: "AI katmanını tasarla: hangi adımda hangi model (ana ve yedek), prompt zinciri, gerekiyorsa RAG (parçalama, gömme, arama), araç çağrıları, akışlı yanıt deneyimi, değerlendirme (eval) seti ve maliyet ile gecikme bütçesi.",
      EN: "Design the AI layer: which model at which step (primary and fallback), the prompt chain, RAG if needed (chunking, embeddings, retrieval), tool calls, the streaming experience, an evaluation set and a cost and latency budget.",
    },
    deliver: {
      TR: "Model yönlendirme tablosu, sistem promptları, RAG tasarımı, eval seti (girdi ve beklenen çıktı), istek başına maliyet hesabı.",
      EN: "Model routing table, system prompts, RAG design, eval set (input and expected output), cost per request.",
    },
    done: {
      TR: "Eval seti geçme eşiğini karşılıyor; zaman aşımı ve hata durumundaki davranış tanımlı; kullanıcı başına maliyet sınırı var.",
      EN: "The eval set meets its pass threshold; behavior on timeout and error is defined; there is a per-user cost cap.",
    },
  },
  qa: {
    task: {
      TR: "Test stratejisini yaz: test piramidi (birim, entegrasyon, uçtan uca), kritik akışların uçtan uca senaryoları, sözleşme testleri, CI kalite kapıları ve kararsız (flaky) test politikası. Seçilen stack'in test araçlarını kullan.",
      EN: "Write the test strategy: test pyramid (unit, integration, end-to-end), end-to-end scenarios for the critical flows, contract tests, CI quality gates and a flaky-test policy. Use the test tooling of the chosen stack.",
    },
    deliver: {
      TR: "Test planı, kritik akış senaryoları (adım adım), örnek test dosyaları, CI kalite kapısı yapılandırması.",
      EN: "Test plan, critical-flow scenarios (step by step), sample test files, CI quality-gate configuration.",
    },
    done: {
      TR: "Kritik akışların tamamı otomatik testle kapsanıyor; testler CI'da her değişiklikte koşuyor; başarısız test yayını durduruyor.",
      EN: "All critical flows are covered by automated tests; tests run in CI on every change; a failing test blocks the release.",
    },
  },
  monet: {
    task: {
      TR: "Fiyatlandırmayı tasarla: ücretsiz katman mı deneme mi, hedef kullanıcının ödeme gücüne göre paketler ve sınırları, yıllık indirim, yükseltme tetikleyicileri ve kayıp (churn) azaltma akışları. Seçilen gelir modeli ve ödeme sağlayıcılarıyla uyumlu olsun.",
      EN: "Design the pricing: free tier or trial, plans and limits sized to the target user's willingness to pay, annual discount, upgrade triggers and churn-reduction flows. Keep it consistent with the selected monetization model and payment providers.",
    },
    deliver: {
      TR: "Paket tablosu (fiyat, sınırlar, özellikler), yükseltme tetikleyicileri, iptal ve geri kazanım akışı, fiyat sayfasının yapısı.",
      EN: "Plan table (price, limits, features), upgrade triggers, cancellation and win-back flow, the structure of the pricing page.",
    },
    done: {
      TR: "Her paket sınırı üründe teknik olarak zorlanabiliyor; birim ekonomisi (maliyet ve gelir) hesaplanmış.",
      EN: "Every plan limit can be enforced in the product; unit economics (cost and revenue) are calculated.",
    },
  },
  agents: {
    task: {
      TR: "Çoklu ajan sistemini tasarla: ajan rolleri ve sorumlulukları, orkestratör ve alt ajan düzeni, ajan dosyaları (CLAUDE.md, AGENTS.md, .claude/agents), kısa ve uzun süreli bellek, araçlar ve MCP sunucuları, zamanlayıcı ve tetikleyiciler, insan onayı gereken adımlar, diğerlerini denetleyen bir bekçi ajan, token ve maliyet bütçesi, bir eval seti.",
      EN: "Design the multi-agent system: agent roles and responsibilities, orchestrator and subagent layout, agent files (CLAUDE.md, AGENTS.md, .claude/agents), short- and long-term memory, tools and MCP servers, schedules and triggers, steps that need human approval, a watchdog agent that audits the others, a token and cost budget, and an eval set.",
    },
    deliver: {
      TR: "Ajan tablosu (rol, araçlar, izinler), orkestrasyon şeması, ajan dosyaları, bellek planı, onay gerektiren adımların listesi, eval seti.",
      EN: "Agent table (role, tools, permissions), orchestration diagram, agent files, memory plan, list of steps that need approval, eval set.",
    },
    done: {
      TR: "Her ajanın izinleri en az yetki ilkesine uyuyor; geri alınamayan her eylem insan onayından geçiyor; maliyet bütçesi aşılınca sistem duruyor.",
      EN: "Every agent follows least privilege; every irreversible action passes human approval; the system stops when the cost budget is exceeded.",
    },
  },
  automation: {
    task: {
      TR: "Otomasyon katmanını kur: akışlar (tetikleyici → adımlar → çıktı), webhook sözleşmeleri, idempotency anahtarları, hata, yeniden deneme ve dead-letter kuralları, gizli anahtar yönetimi. Dış entegrasyonları (Slack, Notion, Google Sheets, e-posta) ve uygulamanın sunduğu MCP araçlarını tanımla; her akış için izleme ve uyarı kur.",
      EN: "Build the automation layer: workflows (trigger → steps → output), webhook contracts, idempotency keys, error, retry and dead-letter rules, secrets handling. Define the external integrations (Slack, Notion, Google Sheets, email) and the MCP tools the app exposes; add monitoring and alerts for every workflow.",
    },
    deliver: {
      TR: "Akış tablosu (tetikleyici, adımlar, çıktı, hata davranışı), webhook şemaları, entegrasyon listesi, izleme ve uyarı kuralları.",
      EN: "Workflow table (trigger, steps, output, failure behavior), webhook schemas, integration list, monitoring and alert rules.",
    },
    done: {
      TR: "Her akış örnek veriyle uçtan uca çalışıyor; aynı olay iki kez gelince tek kez işleniyor; başarısız çalıştırma uyarı üretiyor.",
      EN: "Every workflow runs end to end on sample data; the same event arriving twice is processed once; a failed run raises an alert.",
    },
  },
  motion: {
    task: {
      TR: "Hareket ve 3D deneyimini tasarla: sahneler, geçişler ve mikro etkileşimler (Three.js / React Three Fiber, GSAP ve ScrollTrigger uygun olan yerde). Performans bütçesi (60 fps, LCP'yi geciktirmeyen lazy-load, GPU maliyeti), mobil yedekler ve prefers-reduced-motion ile erişilebilirlik.",
      EN: "Design the motion and 3D experience: scenes, transitions and micro-interactions (Three.js / React Three Fiber, GSAP and ScrollTrigger where they fit). A performance budget (60 fps, lazy-loading that doesn't delay LCP, GPU cost), mobile fallbacks and accessibility through prefers-reduced-motion.",
    },
    deliver: {
      TR: "Animasyon tablosu (amaç, süre, tetikleyici, easing), sahne tarifleri, performans bütçesi, mobil ve reduced-motion yedekleri.",
      EN: "Animation table (purpose, duration, trigger, easing), scene descriptions, performance budget, mobile and reduced-motion fallbacks.",
    },
    done: {
      TR: "Animasyonlar 60 fps'te akıyor ve LCP'yi geciktirmiyor; prefers-reduced-motion açıkken hareket kapanıyor.",
      EN: "Animations run at 60 fps and don't delay LCP; motion switches off under prefers-reduced-motion.",
    },
  },
  ads: {
    task: {
      TR: "Performans pazarlama altyapısını kur: GA4, Meta Pixel ve Conversions API (sunucu tarafı), olay şeması ve UTM kuralları, çerez iznine uyumlu etiketleme. İlk Google ve Meta kampanya yapısını (kitle, bütçe, kreatif açıları), açılış sayfası CRO kontrol listesini, A/B test planını ve CAC ile ROAS hedeflerini yaz.",
      EN: "Set up performance marketing: GA4, Meta Pixel and the Conversions API (server-side), an event schema and UTM rules, consent-aware tagging. Write the first Google and Meta campaign structure (audiences, budget, creative angles), a landing-page CRO checklist, an A/B test plan and CAC and ROAS targets.",
    },
    deliver: {
      TR: "Olay ve dönüşüm şeması, UTM kuralları, kampanya yapısı tablosu, kreatif açı listesi, CRO kontrol listesi, A/B test planı.",
      EN: "Event and conversion schema, UTM rules, campaign-structure table, creative-angle list, CRO checklist, A/B test plan.",
    },
    done: {
      TR: "Dönüşümler sunucu tarafında da ölçülüyor; etiketler çerez iznine uyuyor; CAC ve ROAS hedefleri sayıyla yazılı.",
      EN: "Conversions are also measured server-side; tags respect cookie consent; CAC and ROAS targets are written as numbers.",
    },
  },
  launch: {
    task: {
      TR: "Lansman planını yaz: lansman günü takvimi (saat saat), lansman teklifi ve indirim kodları, bekleme listesi ve e-posta dizisi, içerik üreticisi ve ortaklık listesi, topluluk kanalları ve ilk 100 kullanıcıya ulaşma planı. Geri bildirim döngüsünü ve lansman sonrası 30 günlük ritmi ekle.",
      EN: "Write the launch plan: an hour-by-hour launch-day schedule, the launch offer and discount codes, a waitlist and email sequence, a creator and partner list, community channels and a plan to reach the first 100 users. Add the feedback loop and a 30-day post-launch cadence.",
    },
    deliver: {
      TR: "Lansman takvimi, teklif ve kod listesi, e-posta dizisi, topluluk ve ortaklık listesi, ilk 100 kullanıcı planı, 30 günlük takip planı.",
      EN: "Launch schedule, offer and code list, email sequence, community and partner list, first-100-users plan, 30-day follow-up plan.",
    },
    done: {
      TR: "Lansman günündeki her saatin işi ve sahibi belli; her kanalın bağlantısı izlenebiliyor; geri bildirim toplama yolu hazır.",
      EN: "Every hour of launch day has a task and an owner; every channel has a trackable link; the way to collect feedback is ready.",
    },
  },
  mobile: {
    task: {
      TR: "Mobil uygulamayı planla: uygulama mimarisi, gezinme, çevrimdışı çalışma ve senkronizasyon, push bildirimleri, uygulama içi satın alma, build ve sürüm yönetimi. App Store ve Google Play için ASO: başlık, alt başlık, anahtar kelimeler, ekran görüntüsü senaryosu, ülkeye göre fiyat ve mağaza inceleme kurallarına uyum.",
      EN: "Plan the mobile app: app architecture, navigation, offline mode and sync, push notifications, in-app purchases, builds and release management. ASO for the App Store and Google Play: title, subtitle, keywords, screenshot storyboard, per-country pricing and store-review compliance.",
    },
    deliver: {
      TR: "Uygulama mimarisi, gezinme haritası, çevrimdışı ve senkron planı, bildirim ve satın alma akışları, yayın hattı, mağaza listesi metinleri.",
      EN: "App architecture, navigation map, offline and sync plan, notification and purchase flows, release pipeline, store-listing copy.",
    },
    done: {
      TR: "Uygulama iki platformda da kuruluyor ve kritik akışlar çalışıyor; çevrimdışıyken veri kaybı yok; mağaza inceleme kurallarına aykırı bir şey yok.",
      EN: "The app installs on both platforms and the critical flows work; no data loss while offline; nothing violates the store review guidelines.",
    },
  },
};

/** Deliverables and done-test for an expert without a brief (admin-added, or a built-in whose task was rewritten). */
export const GENERIC_BRIEF: { deliver: L2; done: L2 } = {
  deliver: {
    TR: "Görevin istediği çıktıların tamamı; işe yaradığı yerde tablo ve şema ile.",
    EN: "Everything the task asks for; with tables and diagrams where they help.",
  },
  done: {
    TR: "Görevdeki her madde karşılandı ve çıktı proje bağlamıyla tutarlı.",
    EN: "Every item of the task is covered and the output is consistent with the project context.",
  },
};

/** Experts whose brief is about what the user sees: the only ones a UI-only builder prompt (v0) carries. */
export const UI_EXPERTS = ["design", "copy", "motion", "seo", "mobile"];

/** Layers this project needs but has no technology for, as role labels in the output language. */
export function missingLayers(s: StudioState): string[] {
  const fam = familyOf(s);
  const lab = (r: StackRole) => ROLE_LABEL[r][s.lang];
  const out: string[] = [];
  const app = fam !== "automation" && fam !== "content"; // a product with its own data, as opposed to a site or a set of workflows
  if (fam !== "automation" && s.frontend.length === 0) out.push(lab("frontend"));
  if (app && !hasServer(s)) out.push(lab("backend"));
  if (app && s.database.length === 0) out.push(lab("db"));
  if (s.auth.length === 0 && s.features.some((f) => AUTH_FEATURES.includes(f))) out.push(lab("auth"));
  if (s.ai.length === 0 && (s.features.some((f) => AI_FEATURES.includes(f)) || s.experts.includes("ai") || s.experts.includes("agents"))) out.push(lab("model"));
  return out;
}

/* ------------------------------------------------------------------ */
/*  Roadmap                                                            */
/* ------------------------------------------------------------------ */

export type StepId = "prd" | "design" | "data" | "auth" | "core" | "ai" | "measure" | "launch";

export interface RoadmapStep {
  id: StepId;
  /** 1-based position in this project's roadmap. */
  n: number;
  title: string;
  /** What exists when the step is finished. */
  out: string;
  /** Selected experts whose brief is carried out in this step. */
  experts: string[];
  /** Selected features built in this step (only for the steps that own specific features). */
  features: string[];
}

/** A project with work for search engines: the SEO expert, public content features, or no sign-in wall at all. */
const searchFacing = (s: StudioState) => s.experts.includes("seo") || anyFeature(s, "SEO Pages & Sitemap", "CMS & Blog") || !hasAuth(s);

/** Which step owns a feature: sign-in and billing features, AI features and SEO pages have their own step. */
export function featureStep(feature: string): StepId {
  if (AUTH_FEATURES.includes(feature) || BILLING_FEATURES.includes(feature)) return "auth";
  if (AI_FEATURES.includes(feature)) return "ai";
  if (feature === "SEO Pages & Sitemap") return "measure";
  return "core";
}

/** Steps an expert's brief belongs to, in order of preference; the first one that exists in the roadmap wins. */
const EXPERT_STEPS: Record<string, StepId[]> = {
  pm: ["prd"],
  design: ["design", "core"],
  motion: ["design", "core"],
  copy: ["design", "launch"],
  cto: ["data", "core"],
  security: ["auth", "core"],
  monet: ["auth", "prd"],
  ai: ["ai", "core"],
  agents: ["ai", "core"],
  automation: ["core"],
  mobile: ["core"],
  qa: ["launch"],
  devops: ["launch"],
  launch: ["launch"],
  seo: ["measure"],
  data: ["measure"],
  ads: ["measure"],
  growth: ["measure"],
};

/**
 * The build steps that apply to this project, in order (5 to 8). The standard full-stack product with sign-in,
 * billing and AI gets the classic 8; steps that don't apply (no AI, no sign-in, no UI…) are left out instead of
 * being faked. Every selected expert and every feature with a home is attached to its step.
 */
export function roadmapFor(s: StudioState): RoadmapStep[] {
  const tr = s.lang === "TR";
  const fam = familyOf(s);
  const T = (a: string, b: string) => (tr ? a : b);
  const steps: Omit<RoadmapStep, "n" | "experts" | "features">[] = [];

  if (fam === "content") {
    steps.push({ id: "prd", title: T("Kapsam ve sayfa planı", "Scope and page plan"), out: T("Onaylanmış sayfa listesi; her sayfanın amacı ve dönüşüm hedefi", "An agreed page list with the purpose and conversion goal of every page") });
  } else if (fam === "automation") {
    steps.push({ id: "prd", title: T("Kapsam ve akış listesi", "Scope and workflow list"), out: T("Otomatikleştirilecek süreçler, tetikleyicileri ve başarı ölçütleri", "The processes to automate, their triggers and success measures") });
  } else {
    steps.push({ id: "prd", title: T("PRD ve kullanıcı hikâyeleri", "PRD and user stories"), out: T("Onaylanmış kapsam ve her hikâye için kabul kriterleri", "An agreed scope and acceptance criteria for every story") });
  }

  if (fam !== "automation") {
    const title =
      fam === "content"
        ? T("Tema, sayfa şablonları ve tasarım sistemi", "Theme, page templates and design system")
        : fam === "mobile"
          ? T("Gezinme yapısı ve ekran tasarımları", "Navigation structure and screen designs")
          : fam === "extension"
            ? T("Eklenti arayüzleri ve tasarım sistemi", "Extension surfaces and design system")
            : T("Tasarım sistemi ve kritik ekranlar", "Design system and critical screens");
    steps.push({ id: "design", title, out: T("Tasarım tokenları, bileşenler ve en kritik 3 akışın ekranları", "Design tokens, components and the screens of the 3 most critical flows") });
  }

  if (fam === "automation") {
    steps.push({ id: "data", title: T("Akış haritası ve veri sözleşmeleri", "Workflow map and data contracts"), out: T("Her akışın tetikleyicisi, adımları ve webhook şemaları", "The trigger, steps and webhook schemas of every workflow") });
  } else if (fam === "content") {
    steps.push({ id: "data", title: T("İçerik modeli ve sayfa haritası", "Content model and site map"), out: T("Sayfa hiyerarşisi, içerik türleri ve alanları", "Page hierarchy, content types and their fields") });
  } else {
    steps.push({ id: "data", title: T("Veri modeli ve API sözleşmesi", "Data model and API contract"), out: T("Migration dosyaları ve girdi / çıktı / hata kodları tanımlı API uçları", "Migration files and API endpoints with defined input, output and error codes") });
  }

  const auth = hasAuth(s);
  const billing = hasBilling(s);
  if (auth && billing) {
    steps.push({ id: "auth", title: T("Kimlik doğrulama ve ödeme", "Authentication and payments"), out: T("Çalışan giriş akışı ve ödeme → webhook → yetki zinciri", "A working sign-in flow and the payment → webhook → entitlement chain") });
  } else if (auth) {
    steps.push({ id: "auth", title: T("Kimlik doğrulama ve yetkilendirme", "Authentication and authorization"), out: T("Çalışan giriş akışı ve sunucuda zorlanan yetkiler", "A working sign-in flow and server-enforced permissions") });
  } else if (billing) {
    steps.push({ id: "auth", title: T("Ödeme", "Payments"), out: T("Çalışan ödeme → webhook → sipariş ya da abonelik durumu zinciri", "A working payment → webhook → order or subscription status chain") });
  }

  steps.push({
    id: "core",
    title: fam === "content" ? T("Sayfalar ve içerik özellikleri", "Pages and content features") : fam === "automation" ? T("Akışların kurulumu", "Building the workflows") : T("Çekirdek özellikler", "Core features"),
    out: T("Kapsamdaki özellikler, her biri kabul kriterini karşılar hâlde", "The features in scope, each meeting its acceptance criteria"),
  });

  if (hasAi(s)) {
    steps.push({ id: "ai", title: T("AI entegrasyonu", "AI integration"), out: T("Model çağrıları, değerlendirme (eval) seti ve kullanıcı başına maliyet sınırı", "Model calls, an evaluation set and a per-user cost cap") });
  }

  steps.push({
    id: "measure",
    title:
      fam === "mobile"
        ? T("Mağaza optimizasyonu (ASO) ve analitik", "Store optimization (ASO) and analytics")
        : fam === "extension"
          ? T("Mağaza sayfası ve analitik", "Store listing and analytics")
          : fam === "content" || (fam === "web" && searchFacing(s))
            ? T("SEO / AEO ve analitik", "SEO / AEO and analytics")
            : fam === "web"
              ? T("Analitik ve ölçüm", "Analytics and measurement")
              : T("İzleme ve analitik", "Monitoring and analytics"),
    out: T("Ölçüm olayları, panolar ve yayın öncesi kontrol listesi", "Tracking events, dashboards and a pre-release checklist"),
  });

  steps.push({
    id: "launch",
    title:
      fam === "internal" || fam === "automation"
        ? T("Test, yayın ve devreye alma", "Testing, release and rollout")
        : fam === "extension"
          ? T("Test, mağaza gönderimi ve lansman", "Testing, store submission and launch")
          : T("Test, yayın ve lansman", "Testing, release and launch"),
    out: T("Geçen testler, üretim yayını ve denenmiş bir geri alma adımı", "Passing tests, the production release and a tested rollback step"),
  });

  const ids = new Set(steps.map((x) => x.id));
  const stepOfExpert = (id: string): StepId => {
    if (id === "monet") return billing && ids.has("auth") ? "auth" : "prd";
    if (id === "automation" && fam === "automation" && ids.has("data")) return "data";
    return (EXPERT_STEPS[id] ?? ["core"]).find((x) => ids.has(x)) ?? "core";
  };
  return steps.map((st, i) => ({
    ...st,
    n: i + 1,
    experts: s.experts.filter((id) => stepOfExpert(id) === st.id),
    features: st.id === "core" ? [] : s.features.filter((f) => featureStep(f) === st.id),
  }));
}
