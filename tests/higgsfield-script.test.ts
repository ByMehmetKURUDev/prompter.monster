import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { quickStartState } from "@/lib/type-presets";
import { videoPack } from "@/lib/video-pack";
import { HIGGSFIELD_DEFAULT_MODEL, higgsfieldScript, scriptScenes } from "@/lib/higgsfield-script";

const s = { ...quickStartState("booking", "TR")!, name: "Kuaför Randevu", pitch: 'Tırnak "test" ve </script> dene' };
const pack = videoPack(s, { duration: 30, aspect: "9:16", tone: "energetic" });

test("every scene is at least 4 s and keeps its Higgsfield prompt", () => {
  const sc = scriptScenes(pack);
  assert.equal(sc.length, pack.scenes.length);
  assert.ok(sc.every((x) => x.seconds >= 4));
  assert.equal(sc[0].prompt, pack.scenes[0].prompts.higgsfield);
});

test("the generated file is valid JavaScript, embeds no key and stops without one", () => {
  const src = higgsfieldScript(pack, { slug: "kuafor-randevu", aspect: "9:16", lang: "TR" });
  assert.ok(src.includes(HIGGSFIELD_DEFAULT_MODEL));
  // Only the "..." placeholders of the usage comment may appear after the variable name.
  assert.ok(!/HF_API_KEY_SECRET\s*=\s*"(?!\.\.\.")[^"]+"/.test(src));
  const dir = mkdtempSync(join(tmpdir(), "hf-"));
  const f = join(dir, "x.mjs");
  writeFileSync(f, src);
  execFileSync(process.execPath, ["--check", f]);
  // Without the env vars it must exit 1 before any network call.
  const env = { ...process.env };
  delete env.HF_API_KEY_ID;
  delete env.HF_API_KEY_SECRET;
  let code = 0;
  try {
    execFileSync(process.execPath, [f], { env, cwd: dir, stdio: "pipe" });
  } catch (e) {
    code = (e as { status: number }).status;
  }
  assert.equal(code, 1);
});

test("end to end against a mock Higgsfield: submit, poll, download every scene", async () => {
  const http = await import("node:http");
  const { existsSync, readFileSync } = await import("node:fs");
  const seen: { auth?: string; idem?: string; body?: unknown }[] = [];
  let polls = 0;
  const srv = http.createServer((req, res) => {
    const url = req.url ?? "";
    if (req.method === "POST") {
      let b = "";
      req.on("data", (c) => (b += c));
      req.on("end", () => {
        seen.push({ auth: req.headers.authorization, idem: req.headers["idempotency-key"] as string, body: JSON.parse(b) });
        res.end(JSON.stringify({ status: "queued", request_id: `r${seen.length}` }));
      });
      return;
    }
    if (url.startsWith("/requests/")) {
      polls++;
      const done = polls % 2 === 0;
      res.end(JSON.stringify(done ? { status: "completed", video: { url: `http://127.0.0.1:${(srv.address() as { port: number }).port}/file.mp4` } } : { status: "in_progress" }));
      return;
    }
    if (url === "/file.mp4") return res.end("MP4DATA");
    res.statusCode = 404;
    res.end();
  });
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const port = (srv.address() as { port: number }).port;
  const src = higgsfieldScript(pack, { slug: "kuafor-randevu", aspect: "9:16", lang: "TR" });
  const dir = mkdtempSync(join(tmpdir(), "hf-e2e-"));
  writeFileSync(join(dir, "x.mjs"), src);
  const { execFile } = await import("node:child_process");
  const out = await new Promise<string>((resolve, reject) =>
    execFile(process.execPath, ["x.mjs", "--yes"], { cwd: dir, env: { ...process.env, HF_API_KEY_ID: "id1", HF_API_KEY_SECRET: "sec1", HF_API_BASE: `http://127.0.0.1:${port}`, HF_POLL_MS: "10" } }, (err, stdout, stderr) =>
      err ? reject(new Error(stderr || String(err))) : resolve(stdout),
    ),
  );
  srv.close();
  assert.equal(seen.length, pack.scenes.length, out);
  assert.equal(seen[0].auth, "Key id1:sec1");
  assert.equal(new Set(seen.map((x) => x.idem)).size, seen.length);
  assert.deepEqual(Object.keys(seen[0].body as object).sort(), ["aspect_ratio", "duration", "generate_audio", "prompt", "resolution"]);
  const f1 = join(dir, "kuafor-randevu-video", "scene-01.mp4");
  assert.ok(existsSync(f1));
  assert.equal(readFileSync(f1, "utf8"), "MP4DATA");
});
