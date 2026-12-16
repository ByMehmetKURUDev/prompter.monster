"use client";

import { Bell, Check, CloudOff, Compass, Crown, FolderOpen, KeyRound, LogIn, LogOut, Menu, Plug, Save, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/site/LocaleProvider";
import type { MeResponse } from "@/lib/db";
import { lhref } from "@/lib/i18n";
import type { AutosaveStatus } from "./Studio";
import { Spinner, cx } from "./ui";
import { useT } from "./useT";

/** The last public release this browser has seen on the "what's new" link. */
const NEWS_SEEN_KEY = "pm.whatsnew.seen";

/**
 * The Studio's top bar. Every control does something: the tabs are the public site's pages, the search button opens
 * the command palette, the bell is the "what's new" page (with a dot while there is a release this browser has not
 * seen), the plan badge leads to the plans or the account. Below 1024 px the tabs move into the side menu, which the
 * menu button opens.
 */
export function Nav({
  me,
  onSave,
  saving,
  dirty,
  autosave,
  onMenu,
  menuOpen,
  onSearch,
  onSearchIntent,
  news,
}: {
  me: MeResponse | null;
  onSave: () => void;
  saving: boolean;
  dirty: boolean;
  /** Signed-in users: edits are saved automatically; the chip shows where that stands. */
  autosave: { status: AutosaveStatus; at: number | null };
  /** Opens the side menu (project types, templates, pages) below 1024 px. */
  onMenu: () => void;
  menuOpen: boolean;
  /** Opens the command palette. */
  onSearch: () => void;
  /** The pointer or the keyboard reached the search button: a good moment to fetch the palette. */
  onSearchIntent?: () => void;
  /** Version of the latest public release note; the bell shows a dot until this browser has opened the page. */
  news?: string;
}) {
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const locale = useLocale();
  const t = useT().nav;
  const user = me?.user ?? null;
  const initial = (user?.email ?? "?").slice(0, 1).toUpperCase();

  // ⌘K on Apple keyboards, Ctrl K elsewhere. Known only in the browser, so the hint is filled in after mount.
  const [shortcut, setShortcut] = useState<string | null>(null);
  useEffect(() => {
    setShortcut(/Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ? "⌘K" : "Ctrl K");
  }, []);

  // A first visit records the current release quietly; the dot is for releases published after that.
  const [unseen, setUnseen] = useState(false);
  useEffect(() => {
    if (!news) return;
    try {
      const seen = window.localStorage.getItem(NEWS_SEEN_KEY);
      if (!seen) window.localStorage.setItem(NEWS_SEEN_KEY, news);
      else setUnseen(seen !== news);
    } catch {
      /* storage unavailable: no dot */
    }
  }, [news]);
  const markNewsSeen = () => {
    setUnseen(false);
    if (!news) return;
    try {
      window.localStorage.setItem(NEWS_SEEN_KEY, news);
    } catch {
      /* ignore */
    }
  };

  // The account menu closes on a click elsewhere and on Escape, like any menu.
  useEffect(() => {
    if (!menu) return;
    const onPointer = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const tabs = [
    { key: "prompts", href: lhref("/prompt", locale), label: t.tabs.prompts },
    { key: "explore", href: lhref("/explore", locale), label: t.tabs.explore },
    { key: "guide", href: lhref("/docs", locale), label: t.tabs.guide },
    { key: "pricing", href: lhref("/pricing", locale), label: t.tabs.pricing },
  ];
  const pro = me?.plan === "pro";

  return (
    <nav aria-label={t.tabsAria} className="h-[56px] border-b border-ink-600 bg-ink-950/80 backdrop-blur-xl sticky top-0 z-50 flex items-center px-4 lg:px-5 gap-3 lg:gap-4">
      <button
        type="button"
        onClick={onMenu}
        aria-label={t.menu}
        aria-controls="studio-sidebar"
        aria-expanded={menuOpen}
        data-pm="menu"
        className="lg:hidden w-8 h-8 -ml-1 shrink-0 rounded-lg bg-ink-800 border border-ink-600 grid place-items-center hover:border-ink-400 transition"
      >
        <Menu className="w-4 h-4 text-zinc-300" aria-hidden />
      </button>

      <Link href={lhref("/", locale)} className="flex items-center gap-3 shrink-0" aria-label={t.homeAria}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-lime to-violet flex items-center justify-center text-black font-bold">👹</div>
        <span className="font-bold tracking-tight text-[15px] max-[400px]:hidden">Prompter.Monster</span>
      </Link>

      <div className="hidden lg:flex items-center gap-1 ml-2 xl:ml-6 shrink-0" data-pm="tabs">
        <span aria-current="page" className="px-3 py-1.5 rounded-md text-[13px] font-medium border whitespace-nowrap bg-ink-800 text-white border-ink-600">
          {t.tabs.studio}
        </span>
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            data-pm="tab"
            className="px-3 py-1.5 rounded-md text-[13px] font-medium transition border border-transparent whitespace-nowrap text-zinc-400 hover:text-white hover:bg-ink-800/60"
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onSearch}
          onPointerEnter={onSearchIntent}
          onFocus={onSearchIntent}
          title={t.searchTitle}
          aria-label={t.searchTitle}
          aria-haspopup="dialog"
          data-pm="search"
          className="h-8 w-8 xl:w-auto xl:px-3 rounded-full bg-ink-800 border border-ink-600 text-[12px] text-zinc-400 hover:text-white hover:border-ink-400 flex items-center justify-center gap-2 transition"
        >
          <Search className="w-3.5 h-3.5 shrink-0" aria-hidden />
          <span className="hidden xl:inline">{t.search}</span>
          <kbd className="hidden xl:inline-block ml-1 min-w-[2.75rem] px-1 py-0.5 rounded bg-ink-600 text-[10px] font-sans text-center" aria-hidden>
            {shortcut ?? " "}
          </kbd>
        </button>

        {user && (autosave.status === "pending" || autosave.status === "saving" || autosave.status === "saved" || autosave.status === "error") && (
          <span
            role="status"
            title={
              autosave.status === "error"
                ? t.autosaveFailedTitle
                : autosave.status === "saved" && autosave.at
                  ? t.autosavedAt(new Date(autosave.at).toLocaleTimeString(locale === "en" ? "en-US" : "tr-TR", { hour: "2-digit", minute: "2-digit" }))
                  : t.autosaveTitle
            }
            className={cx(
              "hidden sm:flex items-center justify-end gap-1 xl:min-w-[6.75rem] text-[11.5px] whitespace-nowrap",
              autosave.status === "error" ? "text-amber-300" : "text-zinc-500",
            )}
          >
            {autosave.status === "error" ? (
              <CloudOff className="w-3.5 h-3.5" aria-hidden />
            ) : autosave.status === "saved" ? (
              <Check className="w-3.5 h-3.5 text-lime" aria-hidden />
            ) : (
              <Spinner className="w-3 h-3" />
            )}
            {/* Between 1024 and 1280 px the tabs need the room: the icon stays, the words are for screen readers. */}
            <span className="max-xl:sr-only">{autosave.status === "error" ? t.autosaveFailed : autosave.status === "saved" ? t.autosaved : t.autosaving}</span>
          </span>
        )}

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          title={user ? t.saveTitle : t.saveTitleSignedOut}
          data-pm="save"
          className={cx(
            "h-8 px-3 rounded-full border text-[12px] font-semibold flex items-center gap-1.5 transition disabled:opacity-60",
            // With autosave on, the button only asks for attention when something is not being saved by itself.
            dirty && user && (autosave.status === "idle" || autosave.status === "error") ? "bg-lime text-black border-lime" : "bg-ink-800 border-ink-600 text-zinc-300 hover:text-white",
          )}
        >
          {saving ? <Spinner className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" aria-hidden />}
          {t.save}
        </button>

        <Link
          href={lhref("/changelog", locale)}
          onClick={markNewsSeen}
          title={unseen ? t.whatsNewUnseen : t.whatsNew}
          aria-label={unseen ? t.whatsNewUnseen : t.whatsNew}
          data-pm="whats-new"
          data-unseen={unseen ? "1" : "0"}
          className="relative hidden sm:grid w-8 h-8 rounded-full bg-ink-800 border border-ink-600 place-items-center hover:border-ink-400 transition"
        >
          <Bell className="w-4 h-4 text-zinc-400" aria-hidden />
          {unseen && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-lime ring-2 ring-ink-800" aria-hidden />}
        </Link>

        {me ? (
          <Link
            href={lhref(pro ? "/account" : "/pricing", locale)}
            title={pro ? t.myPlan : t.seePlans}
            aria-label={`${pro ? "PRO" : "FREE"}: ${pro ? t.myPlan : t.seePlans}`}
            data-pm="plan"
            className="hidden sm:flex items-center justify-center gap-1.5 min-w-[4.25rem] px-2.5 h-7 rounded-full bg-gradient-to-r from-lime/20 to-violet/20 border border-lime/30 text-[11px] font-semibold text-lime hover:border-lime/60 transition"
          >
            <Crown className="w-3 h-3" aria-hidden /> {pro ? "PRO" : "FREE"}
          </Link>
        ) : (
          // Keeps the bar from shifting when the plan arrives a moment after the page.
          <span className="hidden sm:block min-w-[4.25rem] h-7" aria-hidden />
        )}

        {user ? (
          <div className="relative" ref={menuRef}>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenu((m) => !m)}
              aria-haspopup="menu"
              aria-expanded={menu}
              aria-label={t.myAccount}
              className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 border border-ink-600 text-[12px] font-bold text-white grid place-items-center"
            >
              {initial}
            </button>
            {menu && (
              <div role="menu" className="absolute right-0 mt-2 w-56 rounded-xl bg-ink-800 border border-ink-600 shadow-xl p-1.5 z-50">
                <div className="px-3 py-2 text-[11px] text-zinc-500 truncate">{user.email}</div>
                <Link href={lhref("/account", locale)} role="menuitem" className="flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] hover:bg-ink-600">
                  <UserRound className="w-4 h-4" aria-hidden /> {t.myAccount}
                </Link>
                <Link href={lhref("/library", locale)} role="menuitem" className="flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] hover:bg-ink-600">
                  <FolderOpen className="w-4 h-4" aria-hidden /> {t.myProjects}
                </Link>
                <Link href={lhref("/explore", locale)} role="menuitem" className="flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] hover:bg-ink-600">
                  <Compass className="w-4 h-4" aria-hidden /> {t.explore}
                </Link>
                <Link href={lhref("/pricing", locale)} role="menuitem" className="flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] hover:bg-ink-600">
                  <Crown className="w-4 h-4" aria-hidden /> {pro ? t.myPlanPro : t.goPro}
                </Link>
                <Link href={lhref("/account/api", locale)} role="menuitem" className="flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] hover:bg-ink-600">
                  <Plug className="w-4 h-4" aria-hidden /> {t.apiKeys}
                </Link>
                <Link href={lhref("/account/password", locale)} role="menuitem" className="flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] hover:bg-ink-600">
                  <KeyRound className="w-4 h-4" aria-hidden /> {t.changePassword}
                </Link>
                <form action="/auth/signout" method="post">
                  <button type="submit" role="menuitem" className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] text-zinc-300 hover:bg-ink-600">
                    <LogOut className="w-4 h-4" aria-hidden /> {t.signOut}
                  </button>
                </form>
              </div>
            )}
          </div>
        ) : (
          <Link
            href={lhref(`/login?next=${lhref("/studio", locale)}`, locale)}
            className="h-8 px-3 rounded-full bg-white text-black text-[12px] font-bold flex items-center gap-1.5 whitespace-nowrap"
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden /> {t.signIn}
          </Link>
        )}
      </div>
    </nav>
  );
}
