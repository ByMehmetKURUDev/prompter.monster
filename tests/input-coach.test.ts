import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_STATE, DEFAULT_STATE_EN, EMPTY_STATE } from "@/lib/data";
import { MIN_EXPERTS, coachBand, coachInput, type CoachInput } from "@/lib/input-coach";

/** Everything a full score needs: the idea, three stack layers, five features and three experts. */
const FULL: CoachInput = {
  ...EMPTY_STATE,
  name: "Kasa",
  pitch: "Küçük kafeler için kasa ve stok uygulaması: satış, stok ve gün sonu raporu tek ekranda.",
  description:
    "Kafe sahipleri satışı tabletten girer, stok kendiliğinden düşer ve gün sonunda kâr raporu e-postayla gelir. İlk sürümde rezervasyon yok. Başarı ölçütü: gün sonu kapanışı 5 dakikadan kısa sürsün.",
  audience: { role: "1-3 şubeli kafe sahipleri", pain: "Stok ve kasa farkları", budget: "Aylık 300-600 TL" },
  competitors: ["Adisyo", "Simpra", "Defter"],
  usp: "Kurulum 10 dakika, internet kesilince de satış alır ve sonra eşitler.",
  frontend: ["Next.js 16 (App Router)"],
  backend: ["Hono + CF Workers"],
  database: ["Neon Serverless"],
  features: ["a", "b", "c", "d", "e"],
  experts: ["cto", "pm", "design"],
};

test("the nine items are worth 100 points, spread over the four steps", () => {
  const r = coachInput(EMPTY_STATE);
  assert.equal(r.items.length, 9);
  assert.equal(
    r.items.reduce((sum, it) => sum + it.weight, 0),
    100,
  );
  const steps = Object.fromEntries(r.items.map((it) => [it.key, it.step]));
  assert.deepEqual(steps, { name: 1, pitch: 1, description: 1, audience: 1, competitors: 1, usp: 1, stack: 2, features: 3, experts: 4 });
});

test("a blank project scores 0 and every item fails", () => {
  const r = coachInput(EMPTY_STATE);
  assert.equal(r.score, 0);
  assert.ok(r.items.every((it) => it.state === "fail" && it.points === 0));
});

test("a complete project scores 100 and every item passes", () => {
  const r = coachInput(FULL);
  assert.equal(r.score, 100);
  assert.ok(r.items.every((it) => it.state === "pass" && it.points === it.weight));
});

test("fewer experts than generating needs is a warning on step 4", () => {
  assert.equal(MIN_EXPERTS, 3);
  const two = coachInput({ ...FULL, experts: ["cto", "pm"] });
  const item = two.items.find((it) => it.key === "experts");
  assert.equal(item?.state, "warn");
  assert.equal(two.score, 95);
});

test("the score reads as a band: 90+ excellent, 70+ good, 40+ fair, below low", () => {
  assert.equal(coachBand(100), "excellent");
  assert.equal(coachBand(90), "excellent");
  assert.equal(coachBand(89), "good");
  assert.equal(coachBand(70), "good");
  assert.equal(coachBand(69), "fair");
  assert.equal(coachBand(40), "fair");
  assert.equal(coachBand(39), "low");
  assert.equal(coachBand(0), "low");
});

test("the sample projects a first visit opens with read as good or better", () => {
  for (const s of [DEFAULT_STATE, DEFAULT_STATE_EN]) {
    const { score } = coachInput(s);
    assert.ok(score >= 70, `sample project scores ${score}`);
  }
});
