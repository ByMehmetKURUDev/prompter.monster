import Link from "next/link";
import { lhref, type Locale } from "@/lib/i18n";
import { LegalLinks } from "./LegalLinks";

const LINKS = {
  tr: { prompts: "Proje tipine göre build prompt'lar", explore: "Keşfet", guide: "Rehber", api: "API ve MCP", extensions: "Eklentiler", changelog: "Yenilikler" },
  en: { prompts: "Build prompts by project type", explore: "Explore", guide: "Guide", api: "API & MCP", extensions: "Extensions", changelog: "What's new" },
} as const;

/**
 * Site footer shared by the public pages (PublicShell), the account pages (login, password, library, API,
 * account) and shared prompt pages. Server-safe, no hooks. The landing page and the Studio keep their own footers.
 * `note` adds a full-width line under the links (the share page's content notice).
 */
export function SiteFooter({ locale = "tr", note }: { locale?: Locale; note?: string }) {
  const n = LINKS[locale];
  const items: [string, string][] = [
    ["/prompt", n.prompts],
    ["/explore", n.explore],
    ["/docs", n.guide],
    ["/developers", n.api],
    ["/extensions", n.extensions],
    ["/changelog", n.changelog],
  ];
  return (
    <footer className="border-t border-ink-600 px-4 lg:px-8 py-6 text-[12px] text-zinc-600 flex flex-wrap items-center gap-x-3 gap-y-2">
      <span>Prompter.Monster © {new Date().getFullYear()}</span>
      {items.map(([href, label]) => (
        <span key={href} className="inline-flex items-center gap-3">
          <span aria-hidden>•</span>
          <Link href={lhref(href, locale)} className="hover:text-zinc-300">
            {label}
          </Link>
        </span>
      ))}
      <span aria-hidden>•</span>
      <LegalLinks locale={locale} />
      <Link href={lhref("/studio", locale)} className="ml-auto text-zinc-400 hover:text-white">
        Studio →
      </Link>
      {note && <p className="basis-full text-[11px] text-zinc-600">{note}</p>}
    </footer>
  );
}
