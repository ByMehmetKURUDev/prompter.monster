/**
 * Tanıtım videosu paketi (4.29): a promo video plan built from the Studio state, with no AI and no network —
 * script, scenes with timings and on-screen text, and one prompt per scene for each video tool
 * (Higgsfield, Kling, Veo, Runway). The user pastes them into their own tool; nothing is generated here.
 */
import type { StudioState } from "./types";

export type VideoDuration = 15 | 30 | 60;
export type VideoAspect = "9:16" | "1:1" | "16:9";
export type VideoTone = "energetic" | "calm" | "pro";
export type VideoTool = "higgsfield" | "kling" | "veo" | "runway";

export const VIDEO_TOOLS: { id: VideoTool; name: string }[] = [
  { id: "higgsfield", name: "Higgsfield" },
  { id: "kling", name: "Kling" },
  { id: "veo", name: "Veo" },
  { id: "runway", name: "Runway" },
];

export interface VideoScene {
  n: number;
  beat: string;
  seconds: number;
  visual: string;
  camera: string;
  voice: string;
  onScreen: string;
  prompts: Record<VideoTool, string>;
}

export interface VideoPack {
  title: string;
  duration: VideoDuration;
  aspect: VideoAspect;
  scenes: VideoScene[];
  script: string;
  markdown: string;
}

type L = "TR" | "EN";

const TONE: Record<VideoTone, { tr: string; en: string; light: string; music: string }> = {
  energetic: { tr: "enerjik, hızlı kurgu", en: "energetic, fast cuts", light: "bright, high-contrast lighting, vivid colors", music: "upbeat electronic music" },
  calm: { tr: "sakin, sıcak", en: "calm, warm", light: "soft natural window light, warm tones", music: "soft acoustic music" },
  pro: { tr: "kurumsal, net", en: "professional, clean", light: "clean studio lighting, neutral palette", music: "minimal corporate music" },
};

const DEVICE: Record<VideoAspect, string> = {
  "9:16": "a smartphone held in one hand, vertical framing",
  "1:1": "a smartphone on a clean desk, centered square framing",
  "16:9": "a laptop on a modern desk, wide framing",
};

function cap(s: string): string {
  return s ? s[0].toLocaleUpperCase("tr-TR") + s.slice(1) : s;
}

function clip(s: string, n: number): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
}

/** Seconds per beat for each duration (they add up exactly). */
const PLAN: Record<VideoDuration, { beat: "hook" | "problem" | "solution" | "feature" | "proof" | "cta"; s: number }[]> = {
  15: [
    { beat: "hook", s: 3 },
    { beat: "solution", s: 8 },
    { beat: "cta", s: 4 },
  ],
  30: [
    { beat: "hook", s: 3 },
    { beat: "problem", s: 5 },
    { beat: "solution", s: 8 },
    { beat: "feature", s: 9 },
    { beat: "cta", s: 5 },
  ],
  60: [
    { beat: "hook", s: 4 },
    { beat: "problem", s: 8 },
    { beat: "solution", s: 10 },
    { beat: "feature", s: 8 },
    { beat: "feature", s: 8 },
    { beat: "feature", s: 8 },
    { beat: "proof", s: 6 },
    { beat: "cta", s: 8 },
  ],
};

const BEAT_NAME: Record<string, { tr: string; en: string }> = {
  hook: { tr: "Kanca", en: "Hook" },
  problem: { tr: "Sorun", en: "Problem" },
  solution: { tr: "Çözüm", en: "Solution" },
  feature: { tr: "Özellik", en: "Feature" },
  proof: { tr: "Güven", en: "Trust" },
  cta: { tr: "Çağrı", en: "Call to action" },
};

export function videoPack(s: StudioState, opts: { duration: VideoDuration; aspect: VideoAspect; tone: VideoTone }): VideoPack {
  const lang: L = s.lang === "EN" ? "EN" : "TR";
  const tr = lang === "TR";
  const name = clip(s.name || (tr ? "Ürünün" : "Your product"), 40);
  const pitch = clip(s.pitch || s.description || "", 140);
  const who = clip(s.audience?.role || (tr ? "kullanıcılar" : "users"), 60);
  const pain = clip(s.audience?.pain || (tr ? "işleri elle takip etmek" : "doing it all by hand"), 90);
  const usp = s.usp ? clip(s.usp, 110) : "";
  // Plumbing features (sign-in, compliance, analytics) don't sell in a promo; show what the user feels.
  const PLUMBING = /auth|login|sign[- ]?in|email\/pass|magic link|oauth|2fa|gdpr|kvkk|rbac|role|admin|seo|analytics|audit|i18n|api|webhook/i;
  const feats = [...s.features.filter((f) => !PLUMBING.test(f)), ...s.features.filter((f) => PLUMBING.test(f))].slice(0, 3);
  while (feats.length < 3) feats.push(tr ? ["Hızlı kurulum", "Tek ekranda takip", "Mobil uyumlu"][feats.length] : ["Fast setup", "Everything on one screen", "Works on mobile"][feats.length]);
  const tone = TONE[opts.tone];
  const device = DEVICE[opts.aspect];
  const style = `${tone.light}, cinematic, shallow depth of field, realistic`;
  let fi = 0;

  const scenes: VideoScene[] = PLAN[opts.duration].map((p, i) => {
    let visual: string;
    let camera: string;
    let voice: string;
    let onScreen: string;
    switch (p.beat) {
      case "hook":
        visual = `close-up of a person (${who}) looking at ${device}, a moment of surprise and relief`;
        camera = "fast push-in";
        voice = tr ? `${cap(pain)} mı? Buna son.` : `Still ${pain}? Not anymore.`;
        onScreen = tr ? `${pain}? Artık değil.` : `${pain}? Not anymore.`;
        break;
      case "problem":
        visual = `the same person overwhelmed: scattered notes, many open apps, a ringing phone, slightly desaturated colors`;
        camera = "slow handheld drift";
        voice = tr ? `Her gün aynı şey: ${pain}. Zaman gidiyor, müşteri bekliyor.` : `Every day it's the same: ${pain}. Time slips away while customers wait.`;
        onScreen = tr ? "Her gün aynı dert" : "The same headache every day";
        break;
      case "solution":
        visual = `${device} showing the ${name} app interface, clean UI, the person smiles and taps once`;
        camera = "smooth orbit around the device";
        voice = usp ? (tr ? `${name}: ${usp}` : `${name}: ${usp}`) : tr ? `${name} ile her şey tek ekranda, dakikalar içinde.` : `With ${name}, everything is on one screen, in minutes.`;
        onScreen = name;
        break;
      case "feature": {
        const f = feats[fi++] ?? feats[0];
        visual = `macro shot of ${device}, the screen shows the "${f}" feature in action, UI elements animate in`;
        camera = "slow dolly left";
        voice = tr ? `${f}: tek dokunuşla.` : `${f}: in a single tap.`;
        onScreen = f;
        break;
      }
      case "proof":
        visual = `quick montage of happy ${who} using the app in real places, natural moments`;
        camera = "quick cuts, steady framing";
        voice = tr ? `Kurulumu dakikalar sürer, öğrenmesi kolay.` : `Set up in minutes, easy to learn.`;
        onScreen = tr ? "Dakikalar içinde hazır" : "Ready in minutes";
        break;
      default:
        visual = `${device} centered, the ${name} logo appears on screen, clean background`;
        camera = "static shot, gentle zoom out";
        voice = tr ? `${name}'u bugün ücretsiz dene.` : `Try ${name} free today.`;
        onScreen = tr ? `${name} — ücretsiz dene` : `${name} — try it free`;
    }
    const core = `${visual}. ${style}`;
    const prompts: Record<VideoTool, string> = {
      higgsfield: `${camera}, ${core}. Aspect ratio ${opts.aspect}, ${p.s} seconds.`,
      kling: `${core}. Camera: ${camera}. ${p.s}s, ${opts.aspect}. No text distortion, no extra fingers.`,
      veo: `${core}. Camera movement: ${camera}. Audio: ${tone.music}, narrator says: "${voice}". Duration ${p.s}s, aspect ratio ${opts.aspect}.`,
      runway: `${camera}: ${visual}. ${tone.light}. ${opts.aspect}, ${p.s}s.`,
    };
    return { n: i + 1, beat: tr ? BEAT_NAME[p.beat].tr : BEAT_NAME[p.beat].en, seconds: p.s, visual, camera, voice, onScreen, prompts };
  });

  const title = tr ? `${name} — ${opts.duration} sn tanıtım videosu (${opts.aspect})` : `${name} — ${opts.duration}s promo video (${opts.aspect})`;
  let t = 0;
  const script = scenes
    .map((sc) => {
      const from = t;
      t += sc.seconds;
      return `${from}–${t} sn · ${sc.beat}\n${tr ? "Seslendirme" : "Voice-over"}: ${sc.voice}\n${tr ? "Ekranda" : "On screen"}: ${sc.onScreen}`;
    })
    .join("\n\n");

  const tips = tr
    ? [
        "Uygulama ekranları için gerçek ekran görüntünü başlangıç karesi yap (görselden videoya). Video modelleri arayüzdeki yazıları bozabilir.",
        "Her sahneyi ayrı üret, sonra CapCut ya da benzeri bir araçta birleştir. Seslendirmeyi ayrı kaydet ya da ses aracıyla üret.",
        "Ekran yazılarını videoya sonradan ekle; modelin yazı üretmesine güvenme.",
        "Aynı kişiyi her sahnede korumak için aracın karakter/referans özelliğini kullan.",
      ]
    : [
        "Use a real screenshot of your app as the first frame (image to video). Video models can garble interface text.",
        "Generate each scene separately, then join them in CapCut or a similar editor. Record or generate the voice-over separately.",
        "Add on-screen text afterwards; don't rely on the model to render text.",
        "Use the tool's character or reference feature to keep the same person across scenes.",
      ];

  const md = [
    `# ${title}`,
    "",
    pitch ? `> ${pitch}` : "",
    "",
    `- ${tr ? "Ton" : "Tone"}: ${tr ? tone.tr : tone.en}`,
    `- ${tr ? "Müzik" : "Music"}: ${tone.music}`,
    `- ${tr ? "Sahne" : "Scenes"}: ${scenes.length}`,
    "",
    `## ${tr ? "Senaryo" : "Script"}`,
    "",
    script,
    "",
    `## ${tr ? "Sahneler ve promptlar" : "Scenes and prompts"}`,
    "",
    ...scenes.flatMap((sc) => [
      `### ${sc.n}. ${sc.beat} (${sc.seconds} ${tr ? "sn" : "s"})`,
      "",
      `- ${tr ? "Görüntü" : "Visual"}: ${sc.visual}`,
      `- ${tr ? "Kamera" : "Camera"}: ${sc.camera}`,
      `- ${tr ? "Seslendirme" : "Voice-over"}: ${sc.voice}`,
      `- ${tr ? "Ekranda" : "On screen"}: ${sc.onScreen}`,
      "",
      ...VIDEO_TOOLS.flatMap((tl) => [`**${tl.name}**`, "", "```", sc.prompts[tl.id], "```", ""]),
    ]),
    `## ${tr ? "İpuçları" : "Tips"}`,
    "",
    ...tips.map((x) => `- ${x}`),
    "",
  ]
    .filter((x, i, a) => !(x === "" && a[i - 1] === ""))
    .join("\n");

  return { title, duration: opts.duration, aspect: opts.aspect, scenes, script, markdown: md };
}
