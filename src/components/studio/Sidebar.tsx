"use client";

import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { useLocale } from "@/components/site/LocaleProvider";
import { PROJECT_CATEGORIES, TEMPLATES } from "@/lib/data";
import { lhref } from "@/lib/i18n";
import { cx } from "./ui";
import { useT } from "./useT";

/**
 * Project types, ready-made templates and the credit meter. From 1024 px up it is the fixed left column; below that
 * it is a drawer the menu button in the top bar opens, so phones and tablets get every type, every template and
 * "new project" too.
 */
export function Sidebar({
  projectType,
  onProjectType,
  onNew,
  onTemplate,
  usedToday,
  dailyLimit,
  monthUsed = null,
  monthLimit = null,
  signedIn,
  plan,
  open,
  onClose,
  aiOn = true,
  ownKey = null,
  onAiConnect,
  links,
}: {
  projectType: string;
  onProjectType: (id: string) => void;
  onNew: () => void;
  /** Loads a ready-made project by its id (data.ts TEMPLATES). */
  onTemplate: (id: string) => void;
  usedToday: number;
  dailyLimit: number;
  /** Pro: credits used / available this month. */
  monthUsed?: number | null;
  monthLimit?: number | null;
  signedIn: boolean;
  plan: "free" | "pro" | null;
  /** Drawer state below 1024 px (ignored on wider screens, where the column is always there). */
  open: boolean;
  onClose: () => void;
  /** false while the AI buttons cannot work: the credit meter gives way to a short "coming soon" note. */
  aiOn?: boolean;
  /** Provider label when the user connected their own AI key (BYOK), else null. */
  ownKey?: string | null;
  /** Opens the AI connection dialog. */
  onAiConnect?: () => void;
  /** The top bar's pages: below 1024 px its tabs are hidden, so the drawer lists them. */
  links: { href: string; label: string }[];
}) {
  const locale = useLocale();
  const t = useT().sidebar;
  const asideRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pct = Math.min(100, Math.round((usedToday / Math.max(1, dailyLimit)) * 100));
  const monthPct = monthLimit ? Math.min(100, Math.round(((monthUsed ?? 0) / Math.max(1, monthLimit)) * 100)) : 0;
  // A template whose project type the admin catalog has hidden is not offered.
  const typeIds = new Set(PROJECT_CATEGORIES.flatMap((c) => c.items.map((i) => i.id)));
  const templates = TEMPLATES.filter((tpl) => typeIds.has(tpl.type));

  // Drawer manners: the page behind does not scroll, focus moves in and comes back, a wide screen closes it.
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && onClose();
    wide.addEventListener("change", onWide);
    onWide();
    return () => {
      document.body.style.overflow = overflow;
      wide.removeEventListener("change", onWide);
      before?.focus?.();
    };
  }, [open, onClose]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!open) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    // Keep Tab inside the open drawer.
    const nodes = asideRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
    const focusable = nodes ? Array.from(nodes).filter((n) => n.offsetParent !== null) : [];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <>
      <div
        className={cx("lg:hidden fixed inset-0 z-[60] bg-black/60 transition-opacity duration-200", open ? "opacity-100" : "opacity-0 pointer-events-none")}
        onClick={onClose}
        aria-hidden
      />
      <aside
        ref={asideRef}
        id="studio-sidebar"
        aria-label={t.aria}
        data-pm="sidebar"
        onKeyDown={onKeyDown}
        className={cx(
          "flex w-[280px] shrink-0 flex-col border-r border-ink-600 bg-ink-950 overflow-hidden",
          "lg:sticky lg:top-[56px] lg:h-[calc(100vh-56px)]",
          "max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-[70] max-lg:w-[min(320px,88vw)] max-lg:shadow-2xl max-lg:transition-[transform,visibility] max-lg:duration-200",
          open ? "max-lg:translate-x-0 max-lg:visible" : "max-lg:-translate-x-full max-lg:invisible",
        )}
      >
        <div className="lg:hidden flex items-center justify-between pl-4 pr-3 pt-3">
          <span className="font-bold tracking-tight text-[14px]">Prompter.Monster</span>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t.close} className="w-8 h-8 rounded-lg bg-ink-800 border border-ink-600 grid place-items-center">
            <X className="w-4 h-4 text-zinc-300" aria-hidden />
          </button>
        </div>

        <div className="p-4 max-lg:pt-3">
          <button
            type="button"
            onClick={onNew}
            data-pm="new-project"
            className="w-full h-11 rounded-xl bg-lime text-black font-bold text-[13px] tracking-wide flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(163,255,18,0.3)] hover:shadow-[0_0_30px_rgba(163,255,18,0.5)] transition"
          >
            <span className="text-lg">+</span> {t.newProject}
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-4 space-y-6 scrollbar-thin">
          <nav aria-label={t.pages} className="lg:hidden" data-pm="drawer-pages">
            <div className="text-[11px] font-semibold tracking-widest text-zinc-500 px-2 mb-2">{t.pages}</div>
            <div className="space-y-0.5">
              {links.map((l) => (
                <Link key={l.href} href={l.href} onClick={onClose} className="flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] text-zinc-300 hover:text-white hover:bg-ink-800/60">
                  {l.label}
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-600" aria-hidden />
                </Link>
              ))}
            </div>
          </nav>

          <div>
            <div className="text-[11px] font-semibold tracking-widest text-zinc-500 px-2 mb-2">{t.projectTypes}</div>
            {PROJECT_CATEGORIES.map((c) => (
              <div key={c.cat} className="mb-4">
                <div className="text-[10px] font-bold text-zinc-600 px-2 mb-1 tracking-widest">{c.cat}</div>
                <div className="space-y-0.5">
                  {c.items.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onProjectType(p.id)}
                      aria-pressed={projectType === p.id}
                      data-pm="type"
                      data-id={p.id}
                      className={cx(
                        "w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[13px] transition border",
                        projectType === p.id ? "bg-ink-800 border-ink-400 text-white" : "border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-ink-800/60",
                      )}
                    >
                      <span className="text-[14px]">{p.icon}</span>
                      <span className="truncate text-left flex-1 font-medium">{p.name}</span>
                      {p.badge && (
                        <span
                          className={cx(
                            "text-[9px] px-1.5 py-0.5 rounded font-bold",
                            p.badge === "HOT" ? "bg-orange-500/20 text-orange-400 border border-orange-500/30" : "bg-lime/20 text-lime border border-lime/30",
                          )}
                        >
                          {p.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {templates.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold tracking-widest text-zinc-500 px-2 mb-2">{t.templates}</div>
              <div className="space-y-1">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onTemplate(tpl.id)}
                    data-pm="template"
                    data-id={tpl.id}
                    className="w-full text-left px-2.5 py-1.5 rounded-md text-[12px] text-zinc-500 hover:text-zinc-300 hover:bg-ink-800 flex items-center justify-between gap-2 group"
                  >
                    <span className="min-w-0">{locale === "en" ? tpl.en : tpl.tr}</span>
                    <ArrowRight className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Kept short on purpose: on a 768 px tall laptop three promo cards here left room for six type rows. */}
        <div className="p-3 border-t border-ink-600 space-y-2">
          {ownKey ? (
            <div className="rounded-xl bg-ink-800 border border-lime/40 px-3 py-2.5" data-pm="ai-own">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-semibold text-lime min-w-0 truncate">{t.aiOwnTitle(ownKey)}</div>
                <button type="button" onClick={onAiConnect} className="text-[11px] text-zinc-400 hover:text-white shrink-0">
                  {t.aiChange}
                </button>
              </div>
              <div className="text-[10.5px] text-zinc-500 mt-0.5 leading-snug">{t.aiOwnBody}</div>
            </div>
          ) : !aiOn ? (
            <div className="rounded-xl bg-ink-800 border border-ink-600 px-3 py-2.5" data-pm="ai-soon">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-semibold text-zinc-300">{t.aiSoonTitle}</div>
                {onAiConnect && (
                  <button type="button" onClick={onAiConnect} data-pm="ai-connect-open" className="h-6 px-2 rounded-md bg-lime text-black text-[11px] font-bold shrink-0">
                    {t.aiConnect}
                  </button>
                )}
              </div>
              <div className="text-[10.5px] text-zinc-500 mt-0.5 leading-snug">{t.aiSoonBody}</div>
            </div>
          ) : plan === "pro" && monthLimit ? (
            <div className="rounded-xl bg-ink-800 border border-ink-600 px-3 py-2.5">
              <div className="flex justify-between text-[11px] text-zinc-500 mb-1.5">
                <span>{t.proMonthCredits}</span>
                <span className="tabular-nums">
                  {monthUsed ?? 0}/{monthLimit}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-ink-600 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-lime to-violet" style={{ width: `${monthPct}%` }} />
              </div>
              <div className="mt-1.5 text-[10px] text-zinc-600 tabular-nums">{t.proToday(usedToday, dailyLimit)}</div>
            </div>
          ) : (
            <div className="rounded-xl bg-ink-800 border border-ink-600 px-3 py-2.5" title={t.creditsNote}>
              <div className="flex justify-between text-[11px] text-zinc-500 mb-1.5">
                <span>{signedIn ? t.dailyCreditsFree : t.dailyCreditsGuest}</span>
                <span className="tabular-nums">
                  {usedToday}/{dailyLimit}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-ink-600 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-lime to-violet" style={{ width: `${pct}%` }} />
              </div>
              <div className="hidden [@media(min-height:880px)]:block mt-1.5 text-[10px] text-zinc-600">{t.creditsNote}</div>
            </div>
          )}
          {plan !== "pro" && (
            <div>
              <div className="hidden [@media(min-height:880px)]:block px-1 pb-2 text-[11px] text-zinc-500 leading-snug">
                <span className="font-semibold text-zinc-300">{t.upgradeTitle}.</span> {aiOn && !ownKey ? t.upgradeBody : t.upgradeBodyNoAi}
              </div>
              <div className="flex gap-2">
                {!signedIn && (
                  <a
                    href={lhref(`/login?next=${lhref("/studio", locale)}`, locale)}
                    title={t.signInBody}
                    className="flex-1 h-8 rounded-lg bg-ink-800 border border-ink-600 text-[12px] font-semibold grid place-items-center hover:border-ink-400 transition whitespace-nowrap"
                  >
                    {t.signIn}
                  </a>
                )}
                <Link
                  href={lhref("/pricing", locale)}
                  title={`${t.upgradeTitle}: ${aiOn && !ownKey ? t.upgradeBody : t.upgradeBodyNoAi}`}
                  data-pm="upgrade"
                  className="flex-1 h-8 px-2 rounded-lg bg-white text-black text-[12px] font-bold grid place-items-center whitespace-nowrap"
                >
                  {t.upgradeCta}
                </Link>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
