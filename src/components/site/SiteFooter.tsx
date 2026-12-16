import { Fragment } from "react";
import Link from "next/link";
import { lhref, type Locale } from "@/lib/i18n";
import { DeveloperCredit } from "./DeveloperCredit";
import { LegalLinks } from "./LegalLinks";

const LINKS = {
  tr: { prompts: "Proje tipine göre build prompt'lar", explore: "Keşfet", templates: "Hazır şablonlar", guides: "Yazılar", guide: "Rehber", api: "API ve MCP", extensions: "Eklentiler", changelog: "Yenilikler" },
  en: { prompts: "Build prompts by project type", explore: "Explore", templates: "Templates", guides: "Articles", guide: "Guide", api: "API & MCP", extensions: "Extensions", changelog: "What's new" },
} as const;

/** Footer of the public pages (PublicShell). Server-safe, no hooks. The home page, the Studio and shared prompt pages have their own footers. */
export function SiteFooter({ locale = "tr" }: { locale?: Locale }) {
  const n = LINKS[locale];
  const items: [string, string][] = [
    ["/prompt", n.prompts],
    ["/explore", n.explore],
    ["/templates", n.templates],
    ["/guides", n.guides],
    ["/docs", n.guide],
    ["/developers", n.api],
    ["/extensions", n.extensions],
    ["/changelog", n.changelog],
  ];
  return (
    <footer className="border-t border-ink-600 px-4 lg:px-8 py-6 text-[12px] text-zinc-600 flex flex-wrap items-center gap-x-3 gap-y-2">
      <span>Prompter.Monster © {new Date().getFullYear()}</span>
      <span aria-hidden>•</span>
      <DeveloperCredit locale={locale} />
      {items.map(([href, label]) => (
        <Fragment key={href}>
          <span aria-hidden>•</span>
          <Link href={lhref(href, locale)} className="hover:text-zinc-300">
            {label}
          </Link>
        </Fragment>
      ))}
      <span aria-hidden>•</span>
      {/* One flex item: when the row runs out, the legal links move down together with "Studio →". */}
      <span className="flex flex-auto flex-wrap items-center gap-x-3 gap-y-2">
        <LegalLinks locale={locale} />
        <Link href={lhref("/studio", locale)} className="ml-auto text-zinc-400 hover:text-white">
          Studio →
        </Link>
      </span>
    </footer>
  );
}
