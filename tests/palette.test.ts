import assert from "node:assert/strict";
import { test } from "node:test";
import { FIRST_TEMPLATES, FIRST_TYPES, fold, searchPalette, type PaletteItem } from "@/lib/palette";

const item = (id: string, group: PaletteItem["group"], label: string, keywords?: string): PaletteItem => ({ id, group, label, keywords, run: () => {} });

const ITEMS: PaletteItem[] = [
  item("new", "actions", "Yeni proje başlat"),
  item("step-3", "steps", "3. adım: Özellikler & ödeme"),
  ...Array.from({ length: 12 }, (_, i) => item(`type-${i}`, "types", `Tip ${i}`, "SAAS")),
  item("type-pay", "types", "Ödeme altyapısı", "FİNTECH"),
  ...Array.from({ length: 9 }, (_, i) => item(`template-${i}`, "templates", `Şablon ${i}`)),
  item("page-pricing", "pages", "Fiyat"),
];

test("fold drops accents and the Turkish dotless i", () => {
  assert.equal(fold("Ödeme Paneli"), "odeme paneli");
  assert.equal(fold("İŞ TAKİBİ"), "is takibi");
  assert.equal(fold("Kayıt"), "kayit");
  assert.equal(fold("Çağrı"), "cagri");
});

test("a search without Turkish letters finds Turkish labels and keywords", () => {
  assert.deepEqual(
    searchPalette(ITEMS, "odeme").map((i) => i.id),
    ["step-3", "type-pay"],
  );
  assert.deepEqual(
    searchPalette(ITEMS, "fintech").map((i) => i.id),
    ["type-pay"],
  );
});

test("every word of the query must match", () => {
  assert.deepEqual(
    searchPalette(ITEMS, "  odeme   altyapi ").map((i) => i.id),
    ["type-pay"],
  );
  assert.deepEqual(searchPalette(ITEMS, "odeme fiyat"), []);
});

test("an empty search keeps the group order and shortens the long groups", () => {
  const ids = searchPalette(ITEMS, "").map((i) => i.id);
  assert.equal(ids[0], "new");
  assert.equal(ids[1], "step-3");
  assert.equal(ids.filter((id) => id.startsWith("type-")).length, FIRST_TYPES);
  assert.equal(ids.filter((id) => id.startsWith("template-")).length, FIRST_TEMPLATES);
  assert.equal(ids[ids.length - 1], "page-pricing");
});
