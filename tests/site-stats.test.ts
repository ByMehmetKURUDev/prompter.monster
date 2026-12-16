import assert from "node:assert/strict";
import { test } from "node:test";
import { entrySource, isBot, normalizePath } from "@/lib/site-stats";

test("normalizePath groups personal paths and drops private ones", () => {
  assert.equal(normalizePath("/studio?template=getir"), "/studio");
  assert.equal(normalizePath("/en/templates/getir/"), "/en/templates/getir");
  assert.equal(normalizePath("/u/mehmet"), "/u/*");
  assert.equal(normalizePath("/en/p/abc123/x"), "/en/p/*");
  assert.equal(normalizePath("/admin/users"), null);
  assert.equal(normalizePath("/api/me"), null);
  assert.equal(normalizePath("https://x.com/a"), null);
  assert.equal(normalizePath("/"), "/");
});

test("entrySource returns the referring host, direct, or null for internal navigation", () => {
  assert.equal(entrySource("", "prompter.monster"), "direct");
  assert.equal(entrySource("https://www.google.com/search?q=x", "prompter.monster"), "google.com");
  assert.equal(entrySource("https://prompter.monster/studio", "prompter.monster"), null);
  assert.equal(entrySource("not a url", "prompter.monster"), "direct");
});

test("isBot", () => {
  assert.equal(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)"), true);
  assert.equal(isBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140"), false);
  assert.equal(isBot(null), true);
});
