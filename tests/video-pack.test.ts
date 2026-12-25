import assert from "node:assert/strict";
import { test } from "node:test";
import { quickStartState } from "@/lib/type-presets";
import { videoPack, VIDEO_TOOLS } from "@/lib/video-pack";

const base = { ...quickStartState("booking", "TR")!, name: "Kuaför Randevu", pitch: "Kuaförler için online randevu ve kapora" };

test("scene timings add up to the chosen duration", () => {
  for (const duration of [15, 30, 60] as const) {
    const p = videoPack(base, { duration, aspect: "9:16", tone: "energetic" });
    assert.equal(p.scenes.reduce((n, s) => n + s.seconds, 0), duration);
  }
});

test("every scene has a prompt for every tool, with the aspect ratio", () => {
  const p = videoPack(base, { duration: 30, aspect: "16:9", tone: "pro" });
  for (const sc of p.scenes) for (const t of VIDEO_TOOLS) assert.ok(sc.prompts[t.id].includes("16:9"), `${t.id} ${sc.n}`);
  assert.ok(p.markdown.includes("Kuaför Randevu"));
  assert.ok(p.markdown.includes("**Higgsfield**"));
});

test("English projects get an English script", () => {
  const p = videoPack({ ...base, lang: "EN" }, { duration: 15, aspect: "1:1", tone: "calm" });
  assert.ok(p.script.includes("Voice-over"));
});
