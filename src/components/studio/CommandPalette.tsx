"use client";

import { CornerDownLeft, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { PALETTE_GROUPS, searchPalette, type PaletteItem } from "@/lib/palette";
import { cx } from "./ui";
import { useT } from "./useT";

export type { PaletteItem } from "@/lib/palette";

/**
 * The Studio's command palette (Ctrl K / ⌘K or the search button in the top bar): actions, the four steps, the
 * project types, the ready-made templates and the site's pages in one searchable list. Loaded on first use.
 */
export function CommandPalette({ open, onClose, items }: { open: boolean; onClose: () => void; items: readonly PaletteItem[] }) {
  const t = useT().palette;
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => searchPalette(items, query), [items, query]);

  // Opening: an empty search, the first item active, focus in the field, the page behind does not scroll.
  // Closing gives focus back to where it was (the search button or the page).
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setQuery("");
    setActive(0);
    const raf = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    setActive((a) => (a >= results.length ? Math.max(0, results.length - 1) : a));
  }, [results.length]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  const choose = (it: PaletteItem | undefined) => {
    if (!it) return;
    onClose();
    it.run();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (results.length ? (a + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === "Tab") {
      // The search field is the only stop inside the dialog; the list is driven with the arrow keys.
      e.preventDefault();
      inputRef.current?.focus();
    }
  };

  let index = -1;
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center px-3 pt-[10vh]" data-pm="palette">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        onKeyDown={onKeyDown}
        className="relative w-full max-w-[560px] rounded-2xl border border-ink-600 bg-ink-900 shadow-2xl overflow-hidden animate-fade-in"
      >
        <div className="flex items-center gap-2 px-4 h-12 border-b border-ink-600">
          <Search className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder={t.placeholder}
            role="combobox"
            aria-expanded="true"
            aria-controls="pm-palette-list"
            aria-activedescendant={results.length ? `pm-palette-opt-${active}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            data-pm="palette-input"
            className="flex-1 min-w-0 bg-transparent text-[14px] text-white placeholder:text-zinc-500 outline-none"
          />
          <button type="button" onClick={onClose} aria-label={t.close} className="w-7 h-7 shrink-0 rounded-lg grid place-items-center text-zinc-400 hover:text-white hover:bg-ink-800">
            <X className="w-4 h-4" aria-hidden />
          </button>
        </div>

        <div ref={listRef} id="pm-palette-list" role="listbox" aria-label={t.title} className="max-h-[min(60vh,440px)] overflow-y-auto scrollbar-thin py-2">
          {results.length === 0 ? (
            <p className="px-4 py-6 text-center text-[13px] text-zinc-500">{t.empty}</p>
          ) : (
            PALETTE_GROUPS.map((g) => {
              const inGroup = results.filter((it) => it.group === g);
              if (!inGroup.length) return null;
              return (
                <div key={g} role="group" aria-label={t.groups[g]} className="px-2 pb-1">
                  <div className="px-2 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-zinc-500" aria-hidden>
                    {t.groups[g]}
                  </div>
                  {inGroup.map((it) => {
                    index += 1;
                    const i = index;
                    const on = i === active;
                    return (
                      <div
                        key={it.id}
                        id={`pm-palette-opt-${i}`}
                        role="option"
                        aria-selected={on}
                        data-index={i}
                        data-pm="palette-item"
                        data-id={it.id}
                        onPointerMove={() => !on && setActive(i)}
                        onClick={() => choose(it)}
                        className={cx("flex items-center gap-2.5 px-2.5 h-9 rounded-lg text-[13px] cursor-pointer", on ? "bg-ink-700 text-white" : "text-zinc-300")}
                      >
                        {it.icon && (
                          <span className="w-5 text-center text-[14px] shrink-0" aria-hidden>
                            {it.icon}
                          </span>
                        )}
                        <span className="flex-1 min-w-0 truncate">{it.label}</span>
                        {on && <CornerDownLeft className="w-3.5 h-3.5 text-zinc-500 shrink-0" aria-hidden />}
                      </div>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-ink-600 text-[11px] text-zinc-500">{t.hint}</div>
      </div>
    </div>
  );
}
