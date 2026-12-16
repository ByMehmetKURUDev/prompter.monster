/**
 * Search behind the Studio's command palette (components/studio/CommandPalette.tsx). Kept apart from the component so
 * the matching rules are plain functions with tests (tests/palette.test.ts).
 */

export type PaletteGroup = "actions" | "steps" | "types" | "templates" | "pages";

export interface PaletteItem {
  id: string;
  group: PaletteGroup;
  label: string;
  /** More words that find the item (a type's category, a template's name in the other language). */
  keywords?: string;
  /** An emoji shown before the label (project types). */
  icon?: string;
  run: () => void;
}

/** The order of the groups in the list. */
export const PALETTE_GROUPS: readonly PaletteGroup[] = ["actions", "steps", "types", "templates", "pages"];
/** With an empty search the long groups show only their first items; typing searches every item. */
export const FIRST_TYPES = 8;
export const FIRST_TEMPLATES = 6;

/** Lower case without accents, Turkish dotless i folded: "Ödeme" finds "odeme", "İŞ" finds "is". */
export function fold(text: string): string {
  return (
    text
      .toLocaleLowerCase("tr")
      // The dotless "ı" becomes "i" ("kayıt" → "kayit"); other letters are untouched.
      .replace(/ı/g, "i")
      .normalize("NFD")
      // Combining accents left by NFD ("ö" → "o" + U+0308) are dropped; plain letters ("o") are kept.
      .replace(/[̀-ͯ]/g, "")
  );
}

/** Items that contain every word of the query (in their label or keywords), in group order. */
export function searchPalette<T extends PaletteItem>(items: readonly T[], query: string): T[] {
  // Splits on runs of spaces: "  odeme   paneli " → ["odeme", "paneli"] (empty parts are filtered out).
  const words = fold(query).split(/\s+/).filter(Boolean);
  return PALETTE_GROUPS.flatMap((g) => {
    const inGroup = items.filter((it) => it.group === g);
    if (!words.length) return g === "types" ? inGroup.slice(0, FIRST_TYPES) : g === "templates" ? inGroup.slice(0, FIRST_TEMPLATES) : inGroup;
    return inGroup.filter((it) => {
      const hay = fold(`${it.label} ${it.keywords ?? ""}`);
      return words.every((w) => hay.includes(w));
    });
  });
}
