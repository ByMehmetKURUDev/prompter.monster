import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, Layers, ListChecks, Wallet } from "lucide-react";
import { architectureOf } from "@/lib/architecture";
import { costEstimate } from "@/lib/cost";
import { ALL_PROJECT_TYPES, TEMPLATES } from "@/lib/data";
import { lhref, type Locale } from "@/lib/i18n";
import { buildPlan } from "@/lib/project-plan";
import { SITE } from "@/lib/seo";
import { TEMPLATE_BODIES, templatePatch } from "@/lib/templates";
import { quickStartState } from "@/lib/type-presets";
import type { StudioState } from "@/lib/types";
import { PublicShell } from "./PublicShell";

/**
 * Public template pages (/templates, /templates/[id] and the /en twins). Every page is built from the same data the
 * Studio uses: the template's idea text, its stack, and the project plan, architecture and cost estimate computed from
 * it, so the page shows what opening the template in the Studio will produce.
 */

const T = {
  tr: {
    hubTitle: "Hazır proje şablonları",
    hubMeta: "Hazır proje şablonları: SaaS, pazaryeri, ön muhasebe ve daha fazlası",
    hubLead: "Bilinen ürünlerin yapısından yola çıkan, fikri, kitlesi, stack'i ve görev planı hazır projeler. Birini seç, Studio'da adını ver, kodlama aracın için master prompt'u üret.",
    hubDesc: "Fikri, kitlesi, stack'i, görev planı ve mimarisi hazır proje şablonları. Studio'da aç, adını ver, Cursor, Claude Code veya Lovable için master prompt üret.",
    turkey: "Türkiye paketi",
    turkeyLead: "iyzico/PayTR, e-Fatura ve KVKK hazır gelen şablonlar.",
    all: "Tüm şablonlar",
    related: "Benzer şablonlar",
    home: "Ana sayfa",
    crumb: "Şablonlar",
    open: "Studio'da aç",
    openNamed: (n: string) => `${n} şablonunu Studio'da aç`,
    forWho: "Kimin için:",
    pain: "Çözdüğü sorun:",
    budget: "Ödeme beklentisi:",
    competitors: "Benzerleri:",
    usp: "Fark:",
    stack: "Stack",
    plan: "Görev planı",
    planLead: (mvp: number, all: number, days: number) => `${all} görev, ${mvp} tanesi MVP. Tek geliştirici ve AI kodlama aracıyla MVP için tahmini ≈ ${days} iş günü.`,
    arch: "Mimari",
    cost: "Başlangıç maliyeti",
    costLead: (n: number) => `Seçilen servislerin sabit fiyatlı ilk ücretli planları toplam ≈ ${n} $/ay; hepsinin ücretsiz katmanıyla başlanabilir.`,
    costNote: "Fiyatlar sağlayıcıların herkese açık sayfalarından alındı ve değişebilir.",
    features: "Özellikler",
    disclaimer: "Şablon, adı geçen ürünle bağlantılı değildir; yalnız ürün tipini tarif etmek için anılır.",
    meta: (n: string) => `${n} şablonu: fikir, kitle, stack, görev planı ve mimari hazır. Studio'da aç, AI kodlama aracın için master prompt üret.`,
  },
  en: {
    hubTitle: "Ready-made project templates",
    hubMeta: "Ready-made project templates: SaaS, marketplaces, bookkeeping and more",
    hubLead: "Projects modelled on well-known products, with the idea, audience, stack and task plan already filled in. Pick one, name it in the Studio and generate the master prompt for your coding tool.",
    hubDesc: "Project templates with the idea, audience, stack, task plan and architecture filled in. Open one in the Studio, name it and generate a master prompt for Cursor, Claude Code or Lovable.",
    turkey: "Turkey pack",
    turkeyLead: "Templates that come with iyzico/PayTR, e-invoicing and KVKK.",
    all: "All templates",
    related: "Similar templates",
    home: "Home",
    crumb: "Templates",
    open: "Open in Studio",
    openNamed: (n: string) => `Open the ${n} template in Studio`,
    forWho: "For:",
    pain: "Problem it solves:",
    budget: "Willingness to pay:",
    competitors: "Similar products:",
    usp: "Edge:",
    stack: "Stack",
    plan: "Task plan",
    planLead: (mvp: number, all: number, days: number) => `${all} tasks, ${mvp} of them in the MVP. About ${days} working days to the MVP for one developer with an AI coding tool.`,
    arch: "Architecture",
    cost: "Starting cost",
    costLead: (n: number) => `The first paid plans of the chosen services with a fixed price add up to ≈ $${n}/month; every one of them has a free tier to start on.`,
    costNote: "Prices are from the providers' public pages and may change.",
    features: "Features",
    disclaimer: "The template is not affiliated with the product it names; the name only describes the kind of product.",
    meta: (n: string) => `${n} template: idea, audience, stack, task plan and architecture ready. Open it in the Studio and generate a master prompt for your AI coding tool.`,
  },
};

const TURKEY_IDS = new Set(["trendyol", "getir", "parasut", "sahibinden", "armut"]);

function visibleTemplates() {
  const types = new Set(ALL_PROJECT_TYPES.map((t) => t.id));
  return TEMPLATES.filter((t) => types.has(t.type) && TEMPLATE_BODIES[t.id]);
}

export function templateState(id: string, locale: Locale): StudioState | null {
  const ref = TEMPLATES.find((t) => t.id === id);
  const lang = locale === "en" ? "EN" : "TR";
  const patch = templatePatch(id, lang);
  const base = ref ? quickStartState(ref.type, lang) : null;
  if (!ref || !patch || !base) return null;
  return { ...base, ...patch, name: locale === "en" ? ref.en : ref.tr, lang } as StudioState;
}

export function templateMeta(id: string, locale: Locale) {
  const ref = visibleTemplates().find((t) => t.id === id);
  if (!ref) return null;
  const name = locale === "en" ? ref.en : ref.tr;
  const base = locale === "en" ? `${SITE}/en` : SITE;
  return { name, title: name, description: T[locale].meta(name), url: `${base}/templates/${ref.id}` };
}

export function templatesHubMeta(locale: Locale) {
  return { title: T[locale].hubMeta, description: T[locale].hubDesc };
}

export function templateIds(): string[] {
  return visibleTemplates().map((t) => t.id);
}

function Card({ id, locale }: { id: string; locale: Locale }) {
  const ref = TEMPLATES.find((t) => t.id === id)!;
  const body = TEMPLATE_BODIES[id];
  const text = locale === "en" ? body.en : body.tr;
  return (
    <Link href={lhref(`/templates/${id}`, locale)} className="block rounded-2xl bg-ink-900 border border-ink-600 p-5 hover:border-ink-400 transition">
      <div className="text-[15px] font-bold">{locale === "en" ? ref.en : ref.tr}</div>
      <p className="mt-2 text-[13px] text-zinc-400 leading-relaxed line-clamp-3">{text.pitch}</p>
    </Link>
  );
}

export function TemplatesHubView({ locale }: { locale: Locale }) {
  const t = T[locale];
  const list = visibleTemplates();
  const turkey = list.filter((x) => TURKEY_IDS.has(x.id));
  const rest = list.filter((x) => !TURKEY_IDS.has(x.id));
  return (
    <PublicShell locale={locale}>
      <main className="max-w-[1100px] mx-auto px-4 lg:px-8 py-10">
        <h1 className="text-3xl md:text-5xl font-black tracking-tight">{t.hubTitle}</h1>
        <p className="mt-4 text-[15px] text-zinc-400 max-w-[760px] leading-relaxed">{t.hubLead}</p>
        {turkey.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xl font-bold">{t.turkey}</h2>
            <p className="mt-1 text-[13px] text-zinc-500">{t.turkeyLead}</p>
            <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {turkey.map((x) => (
                <Card key={x.id} id={x.id} locale={locale} />
              ))}
            </div>
          </section>
        )}
        <section className="mt-10">
          <h2 className="text-xl font-bold">{t.all}</h2>
          <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {rest.map((x) => (
              <Card key={x.id} id={x.id} locale={locale} />
            ))}
          </div>
        </section>
        <p className="mt-10 text-[12px] text-zinc-500">{t.disclaimer}</p>
      </main>
    </PublicShell>
  );
}

export function TemplatePageView({ id, locale }: { id: string; locale: Locale }) {
  const meta = templateMeta(id, locale);
  const s = templateState(id, locale);
  if (!meta || !s) notFound();
  const t = T[locale];
  const L = (p: string) => lhref(p, locale);
  const body = TEMPLATE_BODIES[id];
  const text = locale === "en" ? body.en : body.tr;
  const plan = buildPlan(s);
  const layers = architectureOf(s);
  const cost = costEstimate(s);
  const mvp = plan.tasks.filter((x) => x.phase === "mvp");
  const studioHref = L(`/studio?template=${encodeURIComponent(id)}`);
  const base = locale === "en" ? `${SITE}/en` : SITE;
  const others = visibleTemplates().filter((x) => x.id !== id && (TURKEY_IDS.has(x.id) === TURKEY_IDS.has(id) || x.type === s.projectType)).slice(0, 6);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Prompter.Monster", item: base },
        { "@type": "ListItem", position: 2, name: t.crumb, item: `${base}/templates` },
        { "@type": "ListItem", position: 3, name: meta.name, item: meta.url },
      ],
    },
    { "@context": "https://schema.org", "@type": "WebPage", name: meta.title, description: meta.description, url: meta.url, inLanguage: locale },
  ];

  return (
    <PublicShell locale={locale} cta={{ href: studioHref, label: t.open }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="max-w-[1000px] mx-auto px-4 lg:px-8 py-10">
        <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-zinc-500">
          <Link href={L("/")} className="hover:text-zinc-300">
            {t.home}
          </Link>
          <ChevronRight className="w-3 h-3" aria-hidden />
          <Link href={L("/templates")} className="hover:text-zinc-300">
            {t.crumb}
          </Link>
          <ChevronRight className="w-3 h-3" aria-hidden />
          <span className="text-zinc-300">{meta.name}</span>
        </nav>

        <h1 className="mt-6 text-3xl md:text-5xl font-black tracking-tight leading-[1.05]">{meta.name}</h1>
        <p className="mt-4 text-[16px] text-zinc-300 max-w-[760px] leading-relaxed">{text.pitch}</p>
        <p className="mt-3 text-[14px] text-zinc-400 max-w-[760px] leading-relaxed">{text.description}</p>

        <dl className="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-[13px]">
          {[
            [t.forWho, text.audience.role],
            [t.pain, text.audience.pain],
            [t.budget, text.audience.budget],
            [t.competitors, text.competitors.join(", ")],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="inline text-zinc-500">{k}</dt> <dd className="inline text-zinc-200">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[13px]">
          <span className="text-zinc-500">{t.usp}</span> <span className="text-lime">{text.usp}</span>
        </p>

        <div className="mt-7">
          <Link href={studioHref} className="inline-flex h-12 px-6 rounded-xl bg-lime text-black font-bold text-[14px] items-center gap-2 shadow-[0_0_30px_rgba(163,255,18,0.25)]">
            {t.openNamed(meta.name)} <ArrowRight className="w-4 h-4" aria-hidden />
          </Link>
        </div>

        <section className="mt-12">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Layers className="w-5 h-5 text-violet" aria-hidden /> {t.arch}
          </h2>
          <div className="mt-4 space-y-2">
            {layers.map((l) => (
              <div key={l.id} className="rounded-xl bg-ink-900 border border-ink-600 p-3 grid sm:grid-cols-[150px_minmax(0,1fr)] gap-2">
                <div className="text-[12px] font-bold text-lime">{l.title}</div>
                <div className="flex flex-wrap gap-2">
                  {l.items.map((it) => (
                    <span key={it.name} className="px-2.5 py-1 rounded-lg bg-ink-800 border border-ink-600 text-[12.5px]">
                      {it.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-violet" aria-hidden /> {t.plan}
          </h2>
          <p className="mt-2 text-[13px] text-zinc-400">{t.planLead(mvp.length, plan.tasks.length, Math.round(plan.soloDays.mvp))}</p>
          <ol className="mt-4 space-y-1.5">
            {plan.tasks.map((x) => (
              <li key={x.id} className="flex gap-3 text-[13.5px]">
                <span className="w-6 text-right text-zinc-500 tabular-nums shrink-0">{x.n}.</span>
                <span className="text-zinc-200">{x.title}</span>
                {x.phase === "v2" && <span className="text-[10px] px-1.5 py-0.5 rounded bg-ink-700 text-zinc-400 h-fit">v2</span>}
              </li>
            ))}
          </ol>
        </section>

        {cost.rows.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Wallet className="w-5 h-5 text-violet" aria-hidden /> {t.cost}
            </h2>
            <p className="mt-2 text-[13px] text-zinc-400">{t.costLead(Math.round(cost.paidTotal))}</p>
            <p className="mt-1 text-[12px] text-zinc-500">{t.costNote}</p>
          </section>
        )}

        <section className="mt-12">
          <h2 className="text-xl font-bold">{t.features}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {s.features.map((f) => (
              <span key={f} className="px-2.5 py-1 rounded-lg bg-ink-800 border border-ink-600 text-[12.5px]">
                {f}
              </span>
            ))}
          </div>
        </section>

        {others.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold">{t.related}</h2>
            <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {others.map((x) => (
                <Card key={x.id} id={x.id} locale={locale} />
              ))}
            </div>
          </section>
        )}
        <p className="mt-10 text-[12px] text-zinc-500">{t.disclaimer}</p>
      </main>
    </PublicShell>
  );
}
