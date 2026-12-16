import assert from "node:assert/strict";
import { test } from "node:test";
import { TEMPLATES } from "@/lib/data";
import { GUIDES } from "@/lib/guides";
import { TYPE_PRESETS } from "@/lib/type-presets";

const TURKISH = /[çğıöşüÇĞİÖŞÜ]/;

test("every guide has both languages, a valid Studio link and English without Turkish letters", () => {
  assert.ok(GUIDES.length >= 4);
  assert.equal(new Set(GUIDES.map((g) => g.slug)).size, GUIDES.length);
  for (const g of GUIDES) {
    assert.match(g.slug, /^[a-z0-9-]+$/);
    const q = new URLSearchParams(g.studio.replace(/^\?/, ""));
    const type = q.get("type");
    const tpl = q.get("template");
    assert.ok((type && TYPE_PRESETS[type]) || (tpl && TEMPLATES.some((t) => t.id === tpl)), `${g.slug}: bad studio link ${g.studio}`);
    for (const lang of ["tr", "en"] as const) {
      const x = g[lang];
      assert.ok(x.title && x.description && x.lead && x.cta && x.sections.length >= 3, `${g.slug} ${lang}`);
      assert.ok(x.description.length <= 200, `${g.slug} ${lang}: description too long for search results`);
    }
    assert.equal(g.tr.sections.length, g.en.sections.length, `${g.slug}: section count differs`);
    const en = JSON.stringify(g.en);
    assert.ok(!TURKISH.test(en), `${g.slug}: Turkish letters in English text`);
  }
});
