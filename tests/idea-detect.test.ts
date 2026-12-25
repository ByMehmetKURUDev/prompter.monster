import assert from "node:assert/strict";
import { test } from "node:test";
import { detectType, nameFromIdea } from "@/lib/idea-detect";
import { TYPE_PRESETS } from "@/lib/type-presets";

test("detectType picks a type from Turkish and English ideas", () => {
  assert.equal(detectType("Kuaförler için randevu ve ödeme uygulaması"), "booking");
  assert.equal(detectType("Bir dövme sanatçısı için portföy ve rezervasyon sitesi"), "booking");
  assert.equal(detectType("Emlak acentesi için ilan listesi"), "proptech");
  assert.equal(detectType("Bir indie gıda markası için toptan sipariş formu"), "d2c");
  assert.equal(detectType("KOBİ'ler için ön muhasebe ve e-Fatura"), "invoice");
  assert.equal(detectType("Online course platform for yoga teachers"), "edtech");
  assert.equal(detectType("bir şey"), "saas-dash");
});

test("the chosen tab wins over the text for build targets", () => {
  assert.equal(detectType("Randevu uygulaması", "mobile"), "mobile");
  assert.equal(detectType("Ürünüm için tanıtım", "landing"), "landing");
  assert.equal(detectType("Müşteri sorularını yanıtlayan destek", "agent"), "ai-agents");
  assert.equal(detectType("Fatura hatırlatan ajan", "agent"), "ai-agents");
  assert.equal(detectType("Fatura hatırlatan bir sistem", "agent"), "invoice");
  assert.equal(detectType("Kuaför randevu uygulamam için tanıtım videosu", "video"), "booking");
});

test("every detected type has a preset", () => {
  for (const idea of ["kripto", "kargo takip", "iş ilanı", "sosyal ağ", "crm", "yapay zeka", "wordpress", "n8n", "chrome eklentisi", "hasta takibi", "pazaryeri", "podcast", "admin paneli"]) {
    const t = detectType(idea);
    assert.ok(TYPE_PRESETS[t], `${idea} → ${t}`);
  }
});

test("nameFromIdea keeps the first clause short", () => {
  assert.equal(nameFromIdea("kuaförler için randevu, ödeme ve hatırlatma"), "Kuaförler için randevu");
  assert.equal(nameFromIdea(""), "");
});

import { parseGithubRepo, TEXT_FILE } from "@/lib/idea-handoff";

test("parseGithubRepo accepts URLs and owner/repo", () => {
  assert.deepEqual(parseGithubRepo("https://github.com/vercel/next.js"), { owner: "vercel", repo: "next.js" });
  assert.deepEqual(parseGithubRepo("github.com/ByMehmetKURUDev/prompter.monster/tree/main"), { owner: "ByMehmetKURUDev", repo: "prompter.monster" });
  assert.deepEqual(parseGithubRepo("supabase/supabase.git"), { owner: "supabase", repo: "supabase" });
  assert.equal(parseGithubRepo("https://gitlab.com/a/b"), null);
  assert.equal(parseGithubRepo("hello"), null);
});

test("TEXT_FILE allows text and code, not binaries", () => {
  assert.ok(TEXT_FILE.test("brief.md") && TEXT_FILE.test("data.csv") && TEXT_FILE.test("App.tsx"));
  assert.ok(!TEXT_FILE.test("logo.png") && !TEXT_FILE.test("deck.pdf"));
});

import { productFromVideoIdea } from "@/lib/idea-detect";

test("productFromVideoIdea keeps the product, drops the campaign words", () => {
  assert.equal(productFromVideoIdea("Kuaför randevu uygulamam için 30 saniyelik Instagram tanıtımı"), "Kuaför randevu uygulamam");
  assert.equal(productFromVideoIdea("A 30-second promo for my salon booking app"), "Salon booking app");
});
