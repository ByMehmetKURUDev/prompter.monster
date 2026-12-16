import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { GUIDES, guideBySlug } from "@/lib/guides";
import { lhref, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/seo";
import { PublicShell } from "./PublicShell";

/** Guide articles: /guides, /guides/[slug] and the /en twins. Content lives in src/lib/guides.ts. */

const T = {
  tr: { title: "Yazılar", lead: "AI kodlama araçlarıyla (Cursor, Claude Code, Lovable) ürün kurarken işe yarayan kısa, uygulamalı yazılar.", home: "Ana sayfa", read: "Oku", updated: "Güncelleme", others: "Diğer yazılar", meta: "AI kodlama araçlarıyla ürün kurmak için rehberler: master prompt, CLAUDE.md, Lovable, Türkiye'de SaaS." },
  en: { title: "Articles", lead: "Short, practical articles for building products with AI coding tools (Cursor, Claude Code, Lovable).", home: "Home", read: "Read", updated: "Updated", others: "More articles", meta: "Guides for building products with AI coding tools: master prompts, CLAUDE.md, Lovable, SaaS for Turkey." },
};

export function guidesHubMeta(locale: Locale) {
  return { title: T[locale].title, description: T[locale].meta };
}

export function guideMeta(slug: string, locale: Locale) {
  const g = guideBySlug(slug);
  if (!g) return null;
  const x = g[locale];
  return { title: x.title, description: x.description };
}

export function guideSlugs(): string[] {
  return GUIDES.map((g) => g.slug);
}

export function GuidesHubView({ locale }: { locale: Locale }) {
  const t = T[locale];
  return (
    <PublicShell locale={locale}>
      <main className="max-w-[900px] mx-auto px-4 lg:px-8 py-10">
        <h1 className="text-3xl md:text-5xl font-black tracking-tight">{t.title}</h1>
        <p className="mt-4 text-[15px] text-zinc-400 leading-relaxed">{t.lead}</p>
        <div className="mt-8 grid gap-3">
          {GUIDES.map((g) => (
            <Link key={g.slug} href={lhref(`/guides/${g.slug}`, locale)} className="block rounded-2xl bg-ink-900 border border-ink-600 p-5 hover:border-ink-400 transition">
              <div className="text-[17px] font-bold">{g[locale].title}</div>
              <p className="mt-2 text-[13.5px] text-zinc-400 leading-relaxed">{g[locale].description}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] text-lime">
                {t.read} <ArrowRight className="w-3.5 h-3.5" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </main>
    </PublicShell>
  );
}

export function GuidePageView({ slug, locale }: { slug: string; locale: Locale }) {
  const g = guideBySlug(slug);
  if (!g) notFound();
  const t = T[locale];
  const x = g[locale];
  const L = (p: string) => lhref(p, locale);
  const base = locale === "en" ? `${SITE}/en` : SITE;
  const url = `${base}/guides/${g.slug}`;
  const studioHref = L(`/studio${g.studio}`);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Prompter.Monster", item: base },
        { "@type": "ListItem", position: 2, name: t.title, item: `${base}/guides` },
        { "@type": "ListItem", position: 3, name: x.title, item: url },
      ],
    },
    { "@context": "https://schema.org", "@type": "Article", headline: x.title, description: x.description, dateModified: g.updated, datePublished: g.updated, inLanguage: locale, url, author: { "@type": "Organization", name: "Prompter.Monster", url: SITE } },
  ];
  return (
    <PublicShell locale={locale} cta={{ href: studioHref, label: x.cta }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="max-w-[760px] mx-auto px-4 lg:px-8 py-10">
        <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-zinc-500">
          <Link href={L("/")} className="hover:text-zinc-300">
            {t.home}
          </Link>
          <ChevronRight className="w-3 h-3" aria-hidden />
          <Link href={L("/guides")} className="hover:text-zinc-300">
            {t.title}
          </Link>
        </nav>
        <article>
          <h1 className="mt-6 text-3xl md:text-[42px] font-black tracking-tight leading-[1.1]">{x.title}</h1>
          <p className="mt-2 text-[12px] text-zinc-500">
            {t.updated}: {g.updated}
          </p>
          <p className="mt-5 text-[16.5px] text-zinc-300 leading-relaxed">{x.lead}</p>
          {x.sections.map((s) => (
            <section key={s.h} className="mt-9">
              <h2 className="text-[22px] font-bold">{s.h}</h2>
              {s.blocks.map((b, i) =>
                "p" in b ? (
                  <p key={i} className="mt-3 text-[15px] text-zinc-300 leading-relaxed">
                    {b.p}
                  </p>
                ) : "ul" in b ? (
                  <ul key={i} className="mt-3 space-y-2 list-disc pl-5 text-[15px] text-zinc-300 leading-relaxed">
                    {b.ul.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                ) : (
                  <pre key={i} className="mt-4 p-4 rounded-xl bg-ink-900 border border-ink-600 text-[12.5px] text-zinc-300 whitespace-pre-wrap overflow-x-auto">
                    {b.code}
                  </pre>
                ),
              )}
            </section>
          ))}
        </article>
        <div className="mt-10">
          <Link href={studioHref} className="inline-flex h-12 px-6 rounded-xl bg-lime text-black font-bold text-[14px] items-center gap-2">
            {x.cta} <ArrowRight className="w-4 h-4" aria-hidden />
          </Link>
        </div>
        <section className="mt-12">
          <h2 className="text-lg font-bold">{t.others}</h2>
          <ul className="mt-3 space-y-2">
            {GUIDES.filter((o) => o.slug !== g.slug).map((o) => (
              <li key={o.slug}>
                <Link href={L(`/guides/${o.slug}`)} className="text-[14px] text-lime hover:underline">
                  {o[locale].title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </PublicShell>
  );
}
