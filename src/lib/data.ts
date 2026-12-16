import type {
  Expert,
  FeatureGroup,
  PaymentProvider,
  ProjectCategory,
  StudioState,
} from "./types";

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  {
    cat: "🚀 STARTUP",
    items: [
      { id: "saas-dash", name: "SaaS Dashboard", icon: "📊", badge: "HOT" },
      { id: "ai-wrapper", name: "AI SaaS Wrapper", icon: "🤖", badge: "NEW" },
      { id: "plg", name: "PLG Product", icon: "📈", badge: "HOT" },
      { id: "chrome-ext", name: "Chrome Extension + App", icon: "🧩", badge: "" },
    ],
  },
  {
    cat: "🦾 AI & AUTOMATION",
    items: [
      { id: "ai-agents", name: "AI Agent System", icon: "🕸️", badge: "HOT" },
      { id: "automation", name: "n8n Automation", icon: "🔁", badge: "NEW" },
    ],
  },
  {
    cat: "🌐 WEB & MOBILE",
    items: [
      { id: "wordpress", name: "WordPress Site", icon: "🌐", badge: "HOT" },
      { id: "landing", name: "Landing / Portfolio", icon: "✨", badge: "" },
      { id: "mobile", name: "Mobile App", icon: "📱", badge: "NEW" },
      { id: "internal-tool", name: "Internal Tool", icon: "🛠️", badge: "" },
    ],
  },
  {
    cat: "🛒 COMMERCE",
    items: [
      { id: "headless", name: "Headless E-Commerce", icon: "🛍️", badge: "HOT" },
      { id: "marketplace", name: "Multi-Vendor Marketplace", icon: "🏪", badge: "" },
      { id: "d2c", name: "D2C Subscription Box", icon: "📦", badge: "NEW" },
      { id: "b2b", name: "B2B Wholesale Portal", icon: "🏭", badge: "" },
    ],
  },
  {
    cat: "💸 FINTECH",
    items: [
      { id: "neobank", name: "Neobank Dashboard", icon: "🏦", badge: "NEW" },
      { id: "crypto", name: "Crypto/DeFi Tracker", icon: "₿", badge: "HOT" },
      { id: "invoice", name: "Invoice & Billing SaaS", icon: "🧾", badge: "" },
    ],
  },
  {
    cat: "👥 COMMUNITY",
    items: [
      { id: "social", name: "Social Network", icon: "💬", badge: "" },
      { id: "creator", name: "Creator Economy", icon: "🎬", badge: "NEW" },
      { id: "jobboard", name: "Job Board ATS", icon: "💼", badge: "" },
    ],
  },
  {
    cat: "🏥 VERTICAL",
    items: [
      { id: "edtech", name: "EdTech LMS", icon: "🎓", badge: "" },
      { id: "health", name: "HealthTech Telemedicine", icon: "🩺", badge: "NEW" },
      { id: "proptech", name: "PropTech Real Estate", icon: "🏠", badge: "" },
      { id: "logistics", name: "Logistics Tracking", icon: "🚚", badge: "" },
      { id: "ondemand", name: "On-Demand Uber-like", icon: "🚕", badge: "HOT" },
      { id: "booking", name: "Booking SaaS", icon: "📅", badge: "" },
      { id: "crm", name: "CRM/ERP", icon: "🗂️", badge: "" },
      { id: "nocode", name: "No-Code Builder", icon: "🧱", badge: "NEW" },
    ],
  },
];

export const ALL_PROJECT_TYPES = PROJECT_CATEGORIES.flatMap((c) => c.items);

/**
 * Ready-made projects of the Studio ("Hazır şablonlar"): the label shown in the menu and the project type each one
 * builds on. What a template fills in (idea text, stack, features, experts) lives in templates.ts, which the Studio
 * loads when a template is first used.
 */
export interface TemplateRef {
  id: string;
  /** Project type whose recommendation the template starts from. */
  type: string;
  tr: string;
  en: string;
}

export const TEMPLATES: TemplateRef[] = [
  { id: "linear", type: "saas-dash", tr: "Linear tarzı iş takibi", en: "Linear-style issue tracker" },
  { id: "notion", type: "ai-wrapper", tr: "Notion tarzı AI wiki", en: "Notion-style AI wiki" },
  { id: "shopify", type: "headless", tr: "Shopify tarzı online mağaza", en: "Shopify-style online store" },
  { id: "ubereats", type: "ondemand", tr: "Uber Eats tarzı yemek siparişi", en: "Uber Eats-style food delivery" },
  { id: "calcom", type: "booking", tr: "Cal.com tarzı randevu", en: "Cal.com-style scheduling" },
  { id: "producthunt", type: "social", tr: "Product Hunt tarzı topluluk", en: "Product Hunt-style community" },
  { id: "framer", type: "nocode", tr: "Framer tarzı site oluşturucu", en: "Framer-style site builder" },
  { id: "stripe", type: "invoice", tr: "Stripe tarzı ödeme paneli", en: "Stripe-style payments dashboard" },
  { id: "superhuman", type: "saas-dash", tr: "Superhuman tarzı e-posta", en: "Superhuman-style email" },
  { id: "loom", type: "plg", tr: "Loom tarzı video mesaj", en: "Loom-style video messaging" },
  { id: "gumroad", type: "creator", tr: "Gumroad tarzı dijital satış", en: "Gumroad-style digital sales" },
  { id: "substack", type: "creator", tr: "Substack tarzı bülten", en: "Substack-style newsletter" },
  { id: "raycast", type: "ai-wrapper", tr: "Raycast tarzı AI komut paleti", en: "Raycast-style AI command palette" },
  { id: "retool", type: "nocode", tr: "Retool tarzı iç araç oluşturucu", en: "Retool-style internal tools" },
  { id: "vercel", type: "saas-dash", tr: "Vercel tarzı deploy platformu", en: "Vercel-style deploy platform" },
  // Turkey pack: products built for the Turkish market (iyzico/PayTR, e-Fatura, KVKK).
  { id: "trendyol", type: "marketplace", tr: "Trendyol tarzı pazaryeri", en: "Multi-vendor marketplace (Trendyol-style)" },
  { id: "getir", type: "ondemand", tr: "Getir tarzı hızlı market", en: "15-minute grocery delivery (Getir-style)" },
  { id: "parasut", type: "invoice", tr: "Paraşüt tarzı ön muhasebe", en: "Small-business bookkeeping (Parasut-style)" },
  { id: "sahibinden", type: "marketplace", tr: "Sahibinden tarzı ilan sitesi", en: "Classifieds site (Sahibinden-style)" },
  { id: "armut", type: "marketplace", tr: "Armut tarzı hizmet pazaryeri", en: "Local services marketplace (Armut-style)" },
];

export const STACK = {
  frontend: ["Next.js 16 (App Router)", "React Router v7", "Astro 6", "SvelteKit", "Nuxt 4", "TanStack Start", "React Native + Expo", "Vite + TanStack Router", "Qwik City", "WordPress + Elementor"],
  backend: ["NestJS", "Hono + CF Workers", "Elysia (Bun)", "Go Fiber", "Laravel 13", "Django + FastAPI", "Rust Axum", "tRPC + Next", "Convex", "WordPress (PHP 8)"],
  database: ["PostgreSQL + pgvector", "Neon Serverless", "PlanetScale", "Supabase", "Turso Edge", "MongoDB Atlas", "ClickHouse", "Upstash Redis", "Qdrant Vector DB", "MySQL / MariaDB"],
  auth: ["Clerk", "Better Auth", "Auth.js v5", "Supabase Auth", "WorkOS SSO", "Custom JWT"],
  ai: [
    "Claude Opus 5.5",
    "Claude Sonnet 5",
    "Claude Haiku 4.5",
    "Claude Agent SDK",
    "MCP Servers",
    "OpenAI GPT-6",
    "Gemini 3.1 Pro",
    "Vercel AI SDK",
    "Groq (open models)",
    "Perplexity API",
    "Replicate",
    "fal.ai (image & video)",
    "ElevenLabs",
    "Pinecone",
  ],
  realtime: ["PartyKit", "Liveblocks", "Pusher", "Cloudflare R2", "UploadThing", "Resend", "Trigger.dev", "Inngest", "n8n (self-hosted)", "Expo EAS + Push"],
  search: ["Algolia", "Typesense", "Meilisearch"],
} as const;

/**
 * Stack labels renamed when the list was refreshed (September 2026). Saved projects, forks, API input and admin
 * catalog entries still carry the old names; `normalizeStackLabel` maps them to today's option.
 */
export const LEGACY_STACK_LABELS: Record<string, string> = {
  "Next.js 15 (App Router)": "Next.js 16 (App Router)",
  "Remix v2": "React Router v7",
  "Astro 4": "Astro 6",
  "SvelteKit 2": "SvelteKit",
  "Nuxt 3": "Nuxt 4",
  "React Native Expo": "React Native + Expo",
  "Vite + TanStack": "Vite + TanStack Router",
  "Laravel 11": "Laravel 13",
  "Django 5 + FastAPI": "Django + FastAPI",
  "Lucia + Oslo": "Better Auth",
  "OpenAI GPT-4o": "OpenAI GPT-6",
  "Claude 3.5 Sonnet": "Claude Sonnet 5",
  "Groq Llama 3 70B": "Groq (open models)",
  "Replicate SDXL": "Replicate",
  "Fal.ai Flux": "fal.ai (image & video)",
};

export function normalizeStackLabel(label: string): string {
  return LEGACY_STACK_LABELS[label] ?? label;
}

/** Old stack labels → current ones, without duplicates (order kept). */
export function normalizeStackList(list: readonly string[] | undefined | null): string[] {
  const out: string[] = [];
  for (const v of list ?? []) {
    const n = normalizeStackLabel(v);
    if (!out.includes(n)) out.push(n);
  }
  return out;
}

/** A state with every stack bucket normalized (other fields untouched). */
export function normalizeStackState<T extends Partial<Record<"frontend" | "backend" | "database" | "auth" | "ai" | "realtime" | "search", string[]>>>(s: T): T {
  const next = { ...s };
  for (const k of ["frontend", "backend", "database", "auth", "ai", "realtime", "search"] as const) {
    if (Array.isArray(next[k])) (next as Record<string, string[]>)[k] = normalizeStackList(next[k]);
  }
  return next;
}

export type StackKey = keyof typeof STACK;

export const STACK_LABELS: Record<StackKey, string> = {
  frontend: "FRONTEND",
  backend: "BACKEND",
  database: "DATABASE + VECTOR",
  auth: "AUTH",
  ai: "AI STACK",
  realtime: "REALTIME & INFRA",
  search: "SEARCH",
};

/** Default AI suggestion per project type (used when no API key is configured). */
export const STACK_SUGGESTIONS: Record<string, string[]> = {
  "saas-dash": ["Next.js 16 (App Router)", "Hono + CF Workers", "Neon Serverless", "Clerk", "Typesense"],
  // One database for users, credits and vectors (pgvector); a dedicated vector DB is a later, optional step.
  "ai-wrapper": ["Next.js 16 (App Router)", "Elysia (Bun)", "PostgreSQL + pgvector", "Better Auth", "Claude Sonnet 5", "Vercel AI SDK", "Groq (open models)"],
  // The web app behind the extension (accounts, sync, billing) and a fast model for the in-page assistant.
  "chrome-ext": ["Next.js 16 (App Router)", "Hono + CF Workers", "Supabase", "Supabase Auth", "Claude Haiku 4.5", "Resend"],
  headless: ["Next.js 16 (App Router)", "Go Fiber", "PlanetScale", "Algolia"],
  marketplace: ["Next.js 16 (App Router)", "NestJS", "PostgreSQL + pgvector", "Better Auth", "Meilisearch"],
  neobank: ["Next.js 16 (App Router)", "Go Fiber", "PostgreSQL + pgvector", "WorkOS SSO"],
  social: ["Next.js 16 (App Router)", "tRPC + Next", "Supabase", "Supabase Auth", "Liveblocks"],
  edtech: ["Next.js 16 (App Router)", "NestJS", "Supabase", "Supabase Auth", "UploadThing"],
  "ai-agents": ["Next.js 16 (App Router)", "Hono + CF Workers", "Supabase", "Supabase Auth", "Claude Opus 5.5", "Claude Agent SDK", "MCP Servers", "Trigger.dev"],
  automation: ["Hono + CF Workers", "Supabase", "n8n (self-hosted)", "Claude Sonnet 5", "Resend"],
  wordpress: ["WordPress + Elementor", "WordPress (PHP 8)", "MySQL / MariaDB", "Cloudflare R2"],
  landing: ["Astro 6", "Hono + CF Workers", "Resend"],
  mobile: ["React Native + Expo", "Hono + CF Workers", "Supabase", "Supabase Auth", "Expo EAS + Push"],
  "internal-tool": ["Next.js 16 (App Router)", "tRPC + Next", "PostgreSQL + pgvector", "WorkOS SSO", "Meilisearch"],
  // A mobile app for the people in the field next to the web dashboard of the operations team.
  ondemand: ["React Native + Expo", "Next.js 16 (App Router)", "Hono + CF Workers", "Supabase", "Supabase Auth", "Expo EAS + Push"],
  logistics: ["React Native + Expo", "Next.js 16 (App Router)", "Hono + CF Workers", "Supabase", "Supabase Auth", "Expo EAS + Push"],
};

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    cat: "Auth & Access",
    items: ["Email/Pass + Magic Link", "Social OAuth (Google/Github)", "2FA & Passkeys", "RBAC + Permissions", "Multi-tenancy", "Team Invite & Roles"],
  },
  {
    cat: "Product Core",
    items: [
      "Dashboard + Command Palette",
      "Advanced CRUD + Bulk Ops",
      "File Upload + CDN",
      "Realtime Presence",
      "Global Search (⌘K)",
      "Notifications Center",
      "Comments & Threads",
      "Ratings & Reviews",
      "Chat + Video Call",
      "Calendar & Scheduling",
      "Kanban / Board View",
      "Analytics Charts",
    ],
  },
  {
    cat: "Growth & Monetization",
    items: [
      "Billing & Subscriptions",
      "API Keys & Rate Limit",
      "Webhooks & Events",
      "Audit Logs",
      "Admin Panel + Impersonate",
      "Affiliate System",
      "Referral + Credits",
      "In-app Onboarding Tour",
      "AI Assistant Copilot",
    ],
  },
  {
    cat: "AI, Web & Mobile",
    items: [
      "Agent Memory & Tools (MCP)",
      "Scheduled Jobs & Triggers",
      "Human-in-the-loop Approvals",
      "Workflow Builder",
      "Integrations (Slack/Notion/Sheets)",
      "CMS & Blog",
      "Contact Forms & Lead Capture",
      "SEO Pages & Sitemap",
      "Multi-language (i18n)",
      "Push Notifications",
      "Offline Mode & Sync",
      "In-app Purchases",
    ],
  },
];

export const PAYMENTS: PaymentProvider[] = [
  { id: "stripe", name: "Stripe", fee: "2.9% + 30¢", best: "Global SaaS", tr: false, color: "#635BFF" },
  { id: "lemonsqueezy", name: "LemonSqueezy", fee: "5% + 50¢", best: "MoR, No Tax Headache", tr: false, color: "#FFC233" },
  { id: "paddle", name: "Paddle", fee: "5% + 50¢", best: "B2B SaaS", tr: false, color: "#FDD706" },
  { id: "paypal", name: "PayPal", fee: "3.49% + 49¢", best: "Legacy Trust", tr: true, color: "#003087" },
  { id: "iyzico", name: "Iyzico", fee: "2.59% + 0.25₺", best: "TR Market Leader", tr: true, color: "#1A73E8" },
  { id: "paytr", name: "PayTR", fee: "2.39% + 0.25₺", best: "TR Low Fee", tr: true, color: "#00C950" },
  { id: "mercado", name: "MercadoPago", fee: "4.99% + fixed", best: "LATAM", tr: false, color: "#00B1EA" },
  { id: "coinbase", name: "Coinbase Commerce", fee: "1% fee", best: "Crypto / Web3", tr: false, color: "#0052FF" },
];

export const COMPLIANCE = ["KVKK/GDPR", "SOC2", "3D Secure", "E-Fatura", "PCI DSS"];

export const MONETIZATION = ["Freemium", "Subscription (MRR)", "Usage-Based", "Commission %", "One-time + Lifetime", "Hybrid / Credits"];

export const EXPERTS: Expert[] = [
  {
    id: "cto",
    emoji: "👨‍💻",
    role: "Staff Engineer / CTO",
    org: "ex-Stripe, ex-Vercel",
    spec: "System Architecture",
    years: 12,
    color: "#A3FF12",
    task: "Sistem mimarisini tasarla. Edge-first, 100ms p95. DB schema, API contract, caching stratejisi, multi-tenancy, RLS, idempotency. Seçilen backend + DB kombinasyonunun neden doğru olduğunu ve scaling planını yaz.",
    taskEn: "Design the system architecture. Edge-first, 100ms p95. DB schema, API contract, caching strategy, multi-tenancy, RLS, idempotency. Explain why the chosen backend + DB combination is the right call, and write the scaling plan.",
  },
  {
    id: "pm",
    emoji: "📦",
    role: "Product Manager",
    org: "ex-Linear",
    spec: "PRD & Roadmap",
    years: 8,
    color: "#8B5CF6",
    task: "Kusursuz PRD yaz. User stories (Jobs-to-be-Done), acceptance criteria, edge cases, metrics (North Star, activation, retention), roadmap'i RICE ile önceliklendir. 7 gün içinde MVP scope.",
    taskEn: "Write a flawless PRD. User stories (Jobs-to-be-Done), acceptance criteria, edge cases, metrics (North Star, activation, retention); prioritize the roadmap with RICE. Scope an MVP that ships in 7 days.",
  },
  {
    id: "design",
    emoji: "🎨",
    role: "Design Director",
    org: "Awwwards Jury",
    spec: "Design System",
    years: 10,
    color: "#FF6B6B",
    task: "Design system oluştur: Tailwind tokens, shadcn/ui, dark mode only, Linear benzeri density, command palette, keyboard-first. 3 kritik flow için wireframe tarif et.",
    taskEn: "Build the design system: Tailwind tokens, shadcn/ui, dark mode only, Linear-like density, command palette, keyboard-first. Describe wireframes for the 3 critical flows.",
  },
  {
    id: "growth",
    emoji: "📈",
    role: "Growth Architect",
    org: "PLG $10M ARR",
    spec: "$10M Playbook",
    years: 9,
    color: "#A3FF12",
    task: "PLG büyüme planı: aktivasyon funnel'ı, aha-moment tanımı, viral loop / referral mekaniği, onboarding checklist, ilk 90 gün için haftalık deney listesi (hipotez, metrik, başarı eşiği).",
    taskEn: "PLG growth plan: activation funnel, aha-moment definition, viral loop / referral mechanics, onboarding checklist, and a weekly experiment list for the first 90 days (hypothesis, metric, success threshold).",
  },
  {
    id: "seo",
    emoji: "🔍",
    role: "SEO/AEO Strategist",
    org: "AI Search Pioneer",
    spec: "Perplexity Ranking",
    years: 7,
    color: "#38BDF8",
    task: "AEO + SEO: Programmatic SEO sayfaları, schema.org, Perplexity / ChatGPT Search için optimize, internal linking, waitlist -> launch playbook.",
    taskEn: "AEO + SEO: programmatic SEO pages, schema.org, optimization for Perplexity / ChatGPT Search, internal linking, waitlist -> launch playbook.",
  },
  {
    id: "devops",
    emoji: "🚀",
    role: "DevOps / SRE",
    org: "ex-Vercel Infra",
    spec: "Scale & Security",
    years: 11,
    color: "#FB923C",
    task: "Deploy ve operasyon planı: CI/CD pipeline (preview + production), IaC, secrets yönetimi, observability (logs, traces, alerts), SLO/SLA tanımı, incident runbook, maliyet tahmini ve ölçekleme eşikleri.",
    taskEn: "Deployment and operations plan: CI/CD pipeline (preview + production), IaC, secrets management, observability (logs, traces, alerts), SLO/SLA definitions, incident runbook, cost estimate and scaling thresholds.",
  },
  {
    id: "security",
    emoji: "🔒",
    role: "Security & Compliance",
    org: "SOC2 Auditor",
    spec: "KVKK/GDPR",
    years: 10,
    color: "#F472B6",
    task: "Threat model (STRIDE), OWASP Top 10 kontrol listesi, auth/session sertleştirme, veri sınıflandırma, KVKK/GDPR uyum haritası (veri envanteri, saklama süreleri, silme akışı), audit log şeması.",
    taskEn: "Threat model (STRIDE), OWASP Top 10 checklist, auth/session hardening, data classification, GDPR/KVKK compliance map (data inventory, retention periods, deletion flow), audit log schema.",
  },
  {
    id: "copy",
    emoji: "✍️",
    role: "Conversion Copywriter",
    org: "YC Top Writer",
    spec: "Landing & UX",
    years: 8,
    color: "#A3FF12",
    task: "Landing page copy: hero (başlık + alt başlık + CTA), 3 fayda bloğu, sosyal kanıt, itiraz karşılama, pricing sayfası metinleri, onboarding e-posta serisi (5 e-posta), UX microcopy (boş durumlar, hatalar).",
    taskEn: "Landing page copy: hero (headline + subheadline + CTA), 3 benefit blocks, social proof, objection handling, pricing page copy, onboarding email sequence (5 emails), UX microcopy (empty states, errors).",
  },
  {
    id: "data",
    emoji: "📊",
    role: "Data Engineer",
    org: "ex-Mixpanel",
    spec: "Analytics & Events",
    years: 9,
    color: "#22D3EE",
    task: "Event tracking planı: North Star ve destekleyici metrikler, event/property sözlüğü, funnel ve retention tanımları, veri ambarı şeması, dashboard listesi, veri kalitesi testleri.",
    taskEn: "Event tracking plan: North Star and supporting metrics, event/property dictionary, funnel and retention definitions, data warehouse schema, dashboard list, data quality tests.",
  },
  {
    id: "ai",
    emoji: "🤖",
    role: "AI Engineer",
    org: "OpenAI Alumni",
    spec: "LLM & RAG",
    years: 6,
    color: "#8B5CF6",
    task: "LLM mimarisi: ana model + fallback model, RAG (chunking, embedding, vektör DB), prompt chaining, evals. Context window yönetimi, tool calling, streaming UX, maliyet/gecikme bütçesi.",
    taskEn: "LLM architecture: primary model + fallback model, RAG (chunking, embeddings, vector DB), prompt chaining, evals. Context window management, tool calling, streaming UX, cost/latency budget.",
  },
  {
    id: "qa",
    emoji: "🧪",
    role: "QA Automation",
    org: "ex-Chromatic",
    spec: "Testing Strategy",
    years: 8,
    color: "#4ADE80",
    task: "Test stratejisi: test piramidi (unit/integration/e2e), Playwright e2e senaryoları kritik akışlar için, visual regression, contract testleri, CI'da kalite kapıları, flaky test politikası.",
    taskEn: "Testing strategy: test pyramid (unit/integration/e2e), Playwright e2e scenarios for the critical flows, visual regression, contract tests, quality gates in CI, flaky-test policy.",
  },
  {
    id: "monet",
    emoji: "💰",
    role: "Monetization Strategist",
    org: "ex-Paddle",
    spec: "Pricing & Packaging",
    years: 9,
    color: "#FACC15",
    task: "Pricing: Freemium vs Free Trial, 3 tier ($19/$49/$149), annual %20 indirim, credit system. Seçilen ödeme sağlayıcılarıyla hybrid akış. Churn reduction taktikleri.",
    taskEn: "Pricing: Freemium vs. Free Trial, 3 tiers ($19/$49/$149), 20% annual discount, credit system. Hybrid flow with the selected payment providers. Churn-reduction tactics.",
  },
  {
    id: "agents",
    emoji: "🕸️",
    role: "AI Agent Architect",
    org: "Multi-Agent Systems",
    spec: "Agents, Memory & MCP",
    years: 7,
    color: "#22D3EE",
    task: "Çoklu ajan sistemini tasarla: ajan rolleri ve sorumlulukları, orkestratör / alt ajan düzeni, ajan dosyaları (CLAUDE.md, AGENTS.md, .claude/agents), kısa ve uzun süreli hafıza, araçlar ve MCP sunucuları, zamanlayıcı ve tetikleyiciler, insan onayı gereken adımlar, diğer ajanları denetleyen bir 'bekçi' ajan, token/maliyet bütçesi ve bir değerlendirme (eval) seti.",
    taskEn: "Design the multi-agent system: agent roles and responsibilities, orchestrator / sub-agent layout, agent files (CLAUDE.md, AGENTS.md, .claude/agents), short- and long-term memory, tools and MCP servers, schedules and triggers, steps that need human approval, a 'watchdog' agent that audits the others, a token/cost budget and an eval set.",
  },
  {
    id: "automation",
    emoji: "🔁",
    role: "Automation Engineer",
    org: "n8n & Make Power User",
    spec: "Workflows & Integrations",
    years: 8,
    color: "#F59E0B",
    task: "Otomasyon katmanını kur: n8n / Make akışları (tetikleyici → adımlar → çıktı), webhook sözleşmeleri, idempotency anahtarları, hata / yeniden deneme ve dead-letter kuralları, gizli anahtar yönetimi. Uygulamanın dışarıya açtığı MCP araçlarını ve entegrasyonları (Slack, Notion, Google Sheets, e-posta) tanımla; her akış için izleme ve uyarı kur.",
    taskEn: "Build the automation layer: n8n / Make workflows (trigger → steps → output), webhook contracts, idempotency keys, error / retry and dead-letter rules, secrets handling. Define the MCP tools and integrations the app exposes (Slack, Notion, Google Sheets, email), and add monitoring and alerts for every flow.",
  },
  {
    id: "motion",
    emoji: "🌀",
    role: "Motion & 3D Designer",
    org: "Awwwards SOTD",
    spec: "Three.js & GSAP",
    years: 9,
    color: "#E879F9",
    task: "Hareket ve 3D deneyimini tasarla: Three.js / React Three Fiber sahneleri, GSAP ve ScrollTrigger geçişleri, mikro etkileşimler. Performans bütçesi (60 fps, LCP'yi bozmayan lazy-load, GPU maliyeti), mobil yedekler ve prefers-reduced-motion ile erişilebilirlik. Her animasyonun amacını, süresini ve tetikleyicisini tablo olarak ver.",
    taskEn: "Design the motion and 3D experience: Three.js / React Three Fiber scenes, GSAP and ScrollTrigger transitions, micro-interactions. A performance budget (60 fps, lazy-loading that doesn't hurt LCP, GPU cost), mobile fallbacks and accessibility via prefers-reduced-motion. List every animation's purpose, duration and trigger in a table.",
  },
  {
    id: "ads",
    emoji: "🎯",
    role: "Performance Marketer",
    org: "$5M+ Ad Spend",
    spec: "Paid Acquisition & CRO",
    years: 9,
    color: "#F97316",
    task: "Performans pazarlama altyapısını kur: GA4 + Meta Pixel + Conversions API (sunucu tarafı), olay şeması ve UTM kuralları, çerez iznine uyumlu etiketleme. İlk Google / Meta kampanya yapısı (kitle, bütçe, kreatif açıları), açılış sayfası CRO kontrol listesi, A/B test planı ve CAC / ROAS hedefleri.",
    taskEn: "Set up performance marketing: GA4 + Meta Pixel + Conversions API (server-side), an event schema and UTM rules, consent-aware tagging. The first Google / Meta campaign structure (audiences, budget, creative angles), a landing-page CRO checklist, an A/B test plan and CAC / ROAS targets.",
  },
  {
    id: "launch",
    emoji: "📣",
    role: "Launch & Community Manager",
    org: "Product Hunt #1",
    spec: "Launch & First 100 Users",
    years: 7,
    color: "#FDE047",
    task: "Lansman planını yaz: Product Hunt günü takvimi (saat saat), lansman teklifi ve indirim kodları, bekleme listesi ve e-posta dizisi, içerik üreticisi / ortaklık listesi, topluluk kanalları (Discord, Reddit, X) ve ilk 100 kullanıcıya ulaşma planı. Geri bildirim döngüsü ve lansman sonrası 30 günlük ritim.",
    taskEn: "Write the launch plan: a Product Hunt day schedule (hour by hour), the launch offer and discount codes, a waitlist and email sequence, a creator / partner list, community channels (Discord, Reddit, X) and a plan to reach the first 100 users. A feedback loop and a 30-day post-launch cadence.",
  },
  {
    id: "mobile",
    emoji: "📱",
    role: "Mobile & ASO Specialist",
    org: "Top-10 App Store Apps",
    spec: "Expo & App Store Optimization",
    years: 8,
    color: "#34D399",
    task: "Mobil uygulamayı planla: Expo / React Native mimarisi, navigasyon, çevrimdışı çalışma ve senkronizasyon, push bildirimleri, uygulama içi satın alma (RevenueCat / StoreKit), EAS build ve sürüm yönetimi. App Store / Google Play için ASO: başlık, alt başlık, anahtar kelimeler, ekran görüntüsü senaryosu, ülkeye göre fiyat ve mağaza inceleme kurallarına uyum.",
    taskEn: "Plan the mobile app: Expo / React Native architecture, navigation, offline mode and sync, push notifications, in-app purchases (RevenueCat / StoreKit), EAS builds and release management. ASO for the App Store / Google Play: title, subtitle, keywords, screenshot storyboard, per-country pricing and store-review compliance.",
  },
];

export const FORMATS = ["ChatGPT Markdown", "Claude XML", "Cursor Rules", "v0", "Lovable/Bolt"] as const;

export const MEGA_CHAIN_STEPS = [
  "PRD & User Stories",
  "Design System (Figma tokens)",
  "DB Schema & API Contract",
  "Auth & Billing Implementation",
  "Core Features Build",
  "AI Integration (RAG + Agents)",
  "SEO/AEO & Analytics",
  "Launch & Growth Checklist",
];

/** `desc` is the Turkish UI line, `descEn` the English one. */
export const EXPORT_TARGETS = [
  { id: "md", name: "Markdown (.md)", desc: "Notion / GitHub için", descEn: "For Notion / GitHub", icon: "📝", ext: "md" },
  { id: "json", name: "JSON (structured)", desc: "API & Automation", descEn: "API & Automation", icon: "🧩", ext: "json" },
  { id: "txt", name: "Plain text (.txt)", desc: "Her araca yapıştır", descEn: "Paste into any tool", icon: "📄", ext: "txt" },
] as const;

export const BUILDERS = ["Cursor", "Windsurf", "v0", "Lovable", "Bolt", "Replit"];

/** The demo project the Studio opens with (same as the original artifact). */
export const DEFAULT_STATE: StudioState = {
  step: 1,
  projectType: "saas-dash",
  name: "NeuroFlow",
  pitch: "AI-powered work OS that kills context switching for startup teams",
  description:
    "Küçük ekipler için Linear hızında, Notion esnekliğinde, Superhuman odaklı bir iş işletim sistemi. Görevler, dokümanlar, toplantılar ve AI ajanları tek yerde. 10x daha hızlı shipping, %0 context switching.",
  audience: { role: "Seed CTO", pain: "Tool sprawl, 7 app arasında kaybolma", budget: "$29-99/mo" },
  competitors: ["Linear + Notion + Slack", "Motion", "Sunsama"],
  usp: "Tek keyboard shortcut ile her şey: task -> doc -> meeting notes -> AI action. 100ms altında her etkileşim, offline-first.",
  monetization: ["Subscription (MRR)", "Freemium"],
  frontend: ["Next.js 16 (App Router)"],
  backend: ["Hono + CF Workers"],
  database: ["Neon Serverless", "Upstash Redis", "Qdrant Vector DB"],
  auth: ["Clerk"],
  ai: ["Claude Sonnet 5", "Groq (open models)"],
  realtime: ["Liveblocks", "UploadThing", "Resend"],
  search: ["Typesense"],
  features: [
    "Email/Pass + Magic Link",
    "Social OAuth (Google/Github)",
    "Dashboard + Command Palette",
    "Advanced CRUD + Bulk Ops",
    "Global Search (⌘K)",
    "Billing & Subscriptions",
    "API Keys & Rate Limit",
    "AI Assistant Copilot",
    "Realtime Presence",
  ],
  payments: ["stripe", "iyzico"],
  compliance: ["KVKK/GDPR", "3D Secure"],
  experts: ["cto", "pm", "design", "ai", "monet"],
  lang: "TR",
  format: "Claude XML",
};

/** What a blank project has in every list: nothing the user did not choose (no demo stack, payments or compliance). */
const NOTHING_SELECTED = {
  monetization: [],
  frontend: [],
  backend: [],
  database: [],
  auth: [],
  ai: [],
  realtime: [],
  search: [],
  features: [],
  payments: [],
  compliance: [],
  experts: [],
} satisfies Partial<StudioState>;

/**
 * A blank project: the base of the type quick starts (type-presets.ts fills in the type's stack, features and
 * experts) and of API calls. It carries only the output settings of the demo, none of its content.
 */
export const EMPTY_STATE: StudioState = {
  ...DEFAULT_STATE,
  name: "",
  pitch: "",
  description: "",
  audience: { role: "", pain: "", budget: "" },
  competitors: ["", "", ""],
  usp: "",
  ...NOTHING_SELECTED,
};

/**
 * English twin of DEFAULT_STATE: what a fresh /en/studio opens with. Same idea, English copy and output;
 * Iyzico (Turkey-only) is swapped for Paddle, like the English docs swap Turkey-specific examples.
 */
export const DEFAULT_STATE_EN: StudioState = {
  ...DEFAULT_STATE,
  description:
    "A work OS for small teams with the speed of Linear, the flexibility of Notion and the focus of Superhuman. Tasks, docs, meetings and AI agents in one place. Ship 10x faster with zero context switching.",
  audience: { role: "Seed CTO", pain: "Tool sprawl, getting lost across 7 apps", budget: "$29-99/mo" },
  usp: "One keyboard shortcut for everything: task -> doc -> meeting notes -> AI action. Every interaction under 100ms, offline-first.",
  payments: ["stripe", "paddle"],
  lang: "EN",
};

/** The blank project of English pages and English API calls (EMPTY_STATE over the English defaults). */
export const EMPTY_STATE_EN: StudioState = {
  ...DEFAULT_STATE_EN,
  name: "",
  pitch: "",
  description: "",
  audience: { role: "", pain: "", budget: "" },
  competitors: ["", "", ""],
  usp: "",
  ...NOTHING_SELECTED,
};
