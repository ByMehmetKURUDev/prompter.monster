import assert from "node:assert/strict";
import { test } from "node:test";
import { quickStartState } from "@/lib/type-presets";
import { hashtag, socialPack, toCsv } from "@/lib/social-pack";
import { normalizeBase, platformOf } from "@/lib/social-send";

const base = {
  ...quickStartState("booking", "TR")!,
  name: "Kuaför Randevu",
  pitch: "Kuaförler için online randevu ve kapora",
};

test("one week = 7 days × 5 platforms, two weeks adds 4 more days", () => {
  assert.equal(
    socialPack(base, { weeks: 1, start: "2026-12-28" }).posts.length,
    35,
  );
  assert.equal(
    socialPack(base, { weeks: 2, start: "2026-12-28" }).posts.length,
    55,
  );
});

test("X posts stay within 280 characters, even with a link", () => {
  const p = socialPack(base, {
    weeks: 2,
    start: "2026-12-28",
    link: "https://example.com/very/long/link/to/the/product",
  });
  for (const x of p.posts.filter((q) => q.platform === "x"))
    assert.ok(x.text.length <= 280, x.text);
});

test("dates follow the start date and ids are unique", () => {
  const p = socialPack(base, {
    weeks: 2,
    start: "2026-12-30",
    platforms: ["linkedin"],
  });
  assert.equal(p.posts[0].date, "2026-12-30");
  assert.equal(p.posts.at(-1)!.date, "2027-01-12");
  assert.equal(new Set(p.posts.map((q) => q.id)).size, p.posts.length);
  assert.ok(p.markdown.includes("Kuaför Randevu"));
});

test("CSV quotes text with commas, quotes and new lines", () => {
  const csv = toCsv([
    {
      id: "0-x",
      platform: "x",
      day: 0,
      date: "2026-12-28",
      time: "09:00",
      angle: "launch",
      angleLabel: "Duyuru",
      text: 'a, "b"\nc',
      media: "m",
    },
  ]);
  assert.equal(
    csv,
    'date,time,platform,angle,text,media\r\n2026-12-28,09:00,x,launch,"a, ""b""\nc",m\r\n',
  );
});

test("hashtags keep Turkish letters", () => {
  assert.equal(hashtag("Online randevu & kapora"), "#OnlineRandevuKapora");
  assert.equal(hashtag("çalışma takvimi"), "#ÇalışmaTakvimi");
});

test("Mentalist helpers", () => {
  assert.equal(platformOf("instagram_business"), "instagram");
  assert.equal(platformOf("twitter"), "x");
  assert.equal(platformOf("linkedin_page"), "linkedin");
  assert.equal(platformOf("youtube"), null);
  assert.equal(platformOf("facebook"), "facebook");
  assert.equal(platformOf("x"), "x");
  assert.equal(normalizeBase("mentalist.llc/"), "https://mentalist.llc");
  assert.equal(normalizeBase("http://mentalist.llc"), null);
});
