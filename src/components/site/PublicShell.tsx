import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { lhref, type Locale } from "@/lib/i18n";
import { LanguageSwitch } from "./LanguageSwitch";
import { SiteFooter } from "./SiteFooter";

const NAV = {
  tr: { menu: "Ana menü", prompts: "Build prompt'lar", explore: "Keşfet", guide: "Rehber", pricing: "Fiyat", studio: "Studio'yu aç" },
  en: { menu: "Main menu", prompts: "Build prompts", explore: "Explore", guide: "Guide", pricing: "Pricing", studio: "Open Studio" },
} as const;

/** Header + footer used by the public marketing pages (/prompt, /docs, /legal …). */
export function PublicShell({ children, cta, locale = "tr", langSwitch = true }: { children: ReactNode; cta?: { href: string; label: string }; locale?: Locale; langSwitch?: boolean }) {
  const n = NAV[locale];
  const action = cta ?? { href: lhref("/studio?new=1", locale), label: n.studio };
  return (
    <div className="min-h-screen bg-ink-950 text-zinc-100">
      <header className="h-[56px] border-b border-ink-600 bg-ink-950/80 backdrop-blur-xl sticky top-0 z-50 flex items-center px-4 lg:px-8 gap-4">
        <Link href={lhref("/", locale)} className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-lime to-violet flex items-center justify-center text-black font-bold">👹</div>
          <span className={langSwitch ? "font-bold tracking-tight text-[15px] max-[400px]:hidden" : "font-bold tracking-tight text-[15px]"}>Prompter.Monster</span>
        </Link>
        <nav aria-label={n.menu} className="ml-auto flex items-center gap-1 text-[13px]">
          <Link href={lhref("/prompt", locale)} className="hidden sm:block px-3 py-1.5 text-zinc-400 hover:text-white">
            {n.prompts}
          </Link>
          <Link href={lhref("/explore", locale)} className="hidden sm:block px-3 py-1.5 text-zinc-400 hover:text-white">
            {n.explore}
          </Link>
          <Link href={lhref("/docs", locale)} className="hidden md:block px-3 py-1.5 text-zinc-400 hover:text-white">
            {n.guide}
          </Link>
          <Link href={lhref("/pricing", locale)} className="hidden sm:block px-3 py-1.5 text-zinc-400 hover:text-white">
            {n.pricing}
          </Link>
          {langSwitch && <LanguageSwitch className="ml-1" />}
          <Link href={action.href} className="h-9 px-3 sm:px-4 rounded-lg bg-lime text-black font-bold flex items-center gap-1.5 ml-2 whitespace-nowrap text-[12px] sm:text-[13px]">
            {action.label} <ArrowRight className="w-4 h-4" aria-hidden />
          </Link>
        </nav>
      </header>

      {children}

      <SiteFooter locale={locale} />
    </div>
  );
}
