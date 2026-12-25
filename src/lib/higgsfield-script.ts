/**
 * "Kendi bilgisayarında üret" (4.33): a single Node.js file the user downloads and runs on their own machine to
 * generate every scene of a video pack with their own Higgsfield API key. The key is read from environment variables
 * on that machine and goes straight to api.higgsfield.ai — it never touches prompter.monster (the Higgsfield API is
 * server-side only and closed to browsers, so this is the way to keep the key out of our server).
 *
 * API shape (docs.higgsfield.ai, quickstart): POST a model endpoint with `Authorization: Key ID:SECRET` and an
 * Idempotency-Key → { request_id, status_url }; GET /requests/{id}/status until completed | failed | nsfw | canceled.
 */
import type { VideoAspect, VideoPack } from "./video-pack";

/** Default model: Seedance 2.0 text-to-video (the endpoint shown in Higgsfield's own API example). */
export const HIGGSFIELD_DEFAULT_MODEL = "bytedance/seedance-2.0/text-to-video";
/** Clip length range of the default model (Seedance 2 text-to-video: 4–15 s); scenes are clamped into it. */
const MIN_SECONDS = 4;
const MAX_SECONDS = 15;

export interface ScriptScene {
  n: number;
  seconds: number;
  prompt: string;
}

export function scriptScenes(pack: VideoPack): ScriptScene[] {
  return pack.scenes.map((s) => ({ n: s.n, seconds: Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, Math.round(s.seconds))), prompt: s.prompts.higgsfield }));
}

/** Returns the full source of `<slug>-higgsfield.mjs`. Data is embedded as JSON, never as code. */
export function higgsfieldScript(pack: VideoPack, opts: { slug: string; aspect: VideoAspect; lang: "TR" | "EN" }): string {
  const tr = opts.lang !== "EN";
  const data = {
    title: pack.title,
    slug: opts.slug.replace(/[^a-z0-9-]/gi, "").toLowerCase() || "video",
    aspect: opts.aspect,
    model: HIGGSFIELD_DEFAULT_MODEL,
    scenes: scriptScenes(pack),
  };
  const t = tr
    ? {
        noKey: "HF_API_KEY_ID ve HF_API_KEY_SECRET ortam değişkenlerini ayarla (Higgsfield Console → API keys). Anahtar bu bilgisayarda kalır.",
        plan: (n: number, sec: number, model: string) => `${n} sahne, toplam ${sec} sn video üretilecek (model: ${model}). Ücret Higgsfield bakiyenden düşer.`,
        ask: "Devam edilsin mi? (e/h) ",
        stop: "Durduruldu; hiçbir istek gönderilmedi.",
        scene: (n: number) => `Sahne ${n}`,
        queued: "sıraya alındı",
        done: "tamam →",
        failed: "başarısız:",
        timeout: "zaman aşımı (Higgsfield Console'dan kontrol et)",
        saved: "Dosyalar:",
        cap: "Bir CapCut benzeri araçta sırayla birleştir; seslendirmeyi ayrı ekle.",
      }
    : {
        noKey: "Set the HF_API_KEY_ID and HF_API_KEY_SECRET environment variables (Higgsfield Console → API keys). The key stays on this computer.",
        plan: (n: number, sec: number, model: string) => `${n} scenes, ${sec} s of video in total will be generated (model: ${model}). Charged to your Higgsfield balance.`,
        ask: "Continue? (y/n) ",
        stop: "Stopped; no request was sent.",
        scene: (n: number) => `Scene ${n}`,
        queued: "queued",
        done: "done →",
        failed: "failed:",
        timeout: "timed out (check Higgsfield Console)",
        saved: "Files:",
        cap: "Join them in order in an editor like CapCut and add the voice-over separately.",
      };
  const total = data.scenes.reduce((a, s) => a + s.seconds, 0);
  return `#!/usr/bin/env node
// ${data.title}
// Prompter.Monster → Higgsfield. Node.js 18+ gerekir / requires Node.js 18+. Bağımlılık yok / no dependencies.
//
// Kullanım / usage:
//   macOS / Linux:  HF_API_KEY_ID=... HF_API_KEY_SECRET=... node ${data.slug}-higgsfield.mjs
//   Windows (PowerShell):  $env:HF_API_KEY_ID="..."; $env:HF_API_KEY_SECRET="..."; node ${data.slug}-higgsfield.mjs
// Seçenekler / options:  --yes (onay sorma / skip confirmation)   --model=<endpoint>   --resolution=720p|1080p   --audio
//
// Anahtarın yalnızca api.higgsfield.ai'ye gider; Prompter.Monster'a hiçbir şey gönderilmez.
// Your key goes only to api.higgsfield.ai; nothing is sent to Prompter.Monster.

import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";

const PACK = ${JSON.stringify(data, null, 2)};
const T = ${JSON.stringify({ noKey: t.noKey, ask: t.ask, stop: t.stop, queued: t.queued, done: t.done, failed: t.failed, timeout: t.timeout, saved: t.saved, cap: t.cap, plan: t.plan(data.scenes.length, total, "%MODEL%"), scene: t.scene(0).replace("0", "%N%") }, null, 2)};

// HF_API_BASE exists only for testing against a local mock server.
const API = (process.env.HF_API_BASE || "https://api.higgsfield.ai").replace(/\\/+$/, "");
const arg = (name) => process.argv.find((a) => a.startsWith("--" + name + "="))?.split("=").slice(1).join("=");
const model = (arg("model") || PACK.model).replace(/^\\/+|\\/+$/g, "");
const resolution = arg("resolution") || "720p";
const audio = process.argv.includes("--audio");
const id = process.env.HF_API_KEY_ID;
const secret = process.env.HF_API_KEY_SECRET;
if (!id || !secret) {
  console.error(T.noKey);
  process.exit(1);
}
const auth = "Key " + id + ":" + secret;

console.log(PACK.title);
console.log(T.plan.replace("%MODEL%", model));
if (!process.argv.includes("--yes")) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const a = (await rl.question(T.ask)).trim().toLowerCase();
  rl.close();
  if (!["e", "evet", "y", "yes"].includes(a)) {
    console.log(T.stop);
    process.exit(0);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function findUrl(o) {
  if (!o || typeof o !== "object") return null;
  for (const k of ["video", "videos", "output", "outputs", "result", "results"]) {
    const v = o[k];
    const list = Array.isArray(v) ? v : v ? [v] : [];
    for (const x of list) if (x && typeof x.url === "string") return x.url;
  }
  return null;
}

const dir = PACK.slug + "-video";
await mkdir(dir, { recursive: true });
const saved = [];
for (const s of PACK.scenes) {
  const label = T.scene.replace("%N%", String(s.n));
  // Same scene + model + settings → same key, so a re-run after a network error does not pay twice.
  const idem = createHash("sha256").update([PACK.slug, model, resolution, s.n, s.prompt].join("|")).digest("hex").slice(0, 32);
  const res = await fetch(API + "/" + model, {
    method: "POST",
    headers: { Authorization: auth, "Content-Type": "application/json", "Idempotency-Key": idem },
    body: JSON.stringify({ prompt: s.prompt, duration: s.seconds, aspect_ratio: PACK.aspect, resolution, generate_audio: audio }),
  });
  const sub = await res.json().catch(() => ({}));
  if (!res.ok || !sub.request_id) {
    console.error(label, T.failed, res.status, JSON.stringify(sub).slice(0, 300));
    continue;
  }
  console.log(label, T.queued, sub.request_id);
  let st = sub;
  const until = Date.now() + 20 * 60 * 1000;
  while (!["completed", "failed", "nsfw", "canceled"].includes(st.status) && Date.now() < until) {
    await sleep(Number(process.env.HF_POLL_MS) || 5000);
    const r = await fetch(API + "/requests/" + sub.request_id + "/status", { headers: { Authorization: auth } });
    st = await r.json().catch(() => st);
  }
  if (st.status !== "completed") {
    console.error(label, st.status ? T.failed + " " + st.status : T.timeout);
    continue;
  }
  const url = findUrl(st);
  if (!url) {
    console.error(label, T.failed, JSON.stringify(st).slice(0, 300));
    continue;
  }
  const file = dir + "/scene-" + String(s.n).padStart(2, "0") + ".mp4";
  const v = await fetch(url);
  await writeFile(file, Buffer.from(await v.arrayBuffer()));
  saved.push(file);
  console.log(label, T.done, file);
}
console.log(T.saved, saved.length ? saved.join(", ") : "-");
if (saved.length) console.log(T.cap);
`;
}
