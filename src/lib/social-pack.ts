/**
 * Sosyal medya paketi (4.30): a launch calendar of ready-to-post copy for X, LinkedIn, Instagram and TikTok, built
 * from the Studio state with no AI and no network. The same posts can be exported (CSV / JSON / Markdown) or sent to
 * the user's own scheduling tool (see social-send.ts). Times are suggestions, not data.
 */
import type { StudioState } from "./types";

export type SocialPlatform = "x" | "linkedin" | "facebook" | "instagram" | "tiktok";
export const SOCIAL_PLATFORMS: {
  id: SocialPlatform;
  name: string;
  limit: number;
}[] = [
  { id: "x", name: "X", limit: 280 },
  { id: "linkedin", name: "LinkedIn", limit: 3000 },
  { id: "instagram", name: "Instagram", limit: 2200 },
  { id: "tiktok", name: "TikTok", limit: 2200 },
  { id: "facebook", name: "Facebook", limit: 63206 },
];

export type Angle =
  | "launch"
  | "problem"
  | "feature"
  | "howto"
  | "behind"
  | "question"
  | "cta";

export interface SocialPost {
  /** Stable within a pack: `${day}-${platform}`; used as the idempotency reference when sending. */
  id: string;
  platform: SocialPlatform;
  /** 0-based day offset from the start date. */
  day: number;
  /** Local date (YYYY-MM-DD) and time (HH:MM) in the pack's time zone. */
  date: string;
  time: string;
  angle: Angle;
  angleLabel: string;
  text: string;
  /** What to show with the post (a hint for the user; nothing is generated). */
  media: string;
}

export interface SocialPack {
  title: string;
  posts: SocialPost[];
  markdown: string;
  csv: string;
}

type L = "TR" | "EN";

const ANGLE_LABEL: Record<Angle, { tr: string; en: string }> = {
  launch: { tr: "Duyuru", en: "Launch" },
  problem: { tr: "Sorun", en: "Problem" },
  feature: { tr: "Özellik", en: "Feature" },
  howto: { tr: "Nasıl kullanılır", en: "How-to" },
  behind: { tr: "Perde arkası", en: "Behind the scenes" },
  question: { tr: "Soru", en: "Question" },
  cta: { tr: "Davet", en: "Call to action" },
};

/** Suggested posting times (local). A rule of thumb, not measured data. */
const TIME: Record<SocialPlatform, string> = {
  x: "09:00",
  linkedin: "08:30",
  instagram: "19:00",
  tiktok: "20:00",
  facebook: "13:00",
};

/** Day offsets for one week of the calendar; each entry is the angle for that day. */
const WEEK: { day: number; angle: Angle }[] = [
  { day: 0, angle: "launch" },
  { day: 1, angle: "problem" },
  { day: 2, angle: "feature" },
  { day: 3, angle: "howto" },
  { day: 4, angle: "feature" },
  { day: 5, angle: "behind" },
  { day: 6, angle: "question" },
];
const WEEK2: { day: number; angle: Angle }[] = [
  { day: 7, angle: "feature" },
  { day: 9, angle: "howto" },
  { day: 11, angle: "behind" },
  { day: 13, angle: "cta" },
];

function clip(s: string, n: number): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
}

function cap(s: string): string {
  return s ? s[0].toLocaleUpperCase("tr-TR") + s.slice(1) : s;
}

/** "Calendar & Scheduling" → "#CalendarScheduling"; Turkish letters are kept. */
export function hashtag(s: string): string {
  const words = s
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3);
  return words.length
    ? `#${words.map((w) => cap(w.toLocaleLowerCase("tr-TR"))).join("")}`
    : "";
}

function addDays(start: string, n: number): string {
  const [y, m, d] = start.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

/** Today's date (YYYY-MM-DD) in the given IANA time zone. */
export function todayIn(tz: string, now = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

const PLUMBING =
  /auth|login|sign[- ]?in|email\/pass|magic link|oauth|2fa|gdpr|kvkk|rbac|role|admin|seo|analytics|audit|i18n|api|webhook/i;

export function socialPack(
  s: StudioState,
  opts: {
    weeks: 1 | 2;
    start: string;
    platforms?: SocialPlatform[];
    link?: string;
  },
): SocialPack {
  const lang: L = s.lang === "EN" ? "EN" : "TR";
  const tr = lang === "TR";
  const name = clip(s.name || (tr ? "Ürünümüz" : "Our product"), 40);
  // A pitch that only repeats the name adds nothing to a post.
  const rawPitch = (s.pitch || "").trim();
  const pitch = clip(rawPitch.toLocaleLowerCase("tr-TR") === (s.name || "").trim().toLocaleLowerCase("tr-TR") ? "" : rawPitch, 160);
  const who = clip(s.audience?.role || (tr ? "ekipler" : "teams"), 60);
  const pain = clip(
    s.audience?.pain ||
      (tr ? "işleri elle takip etmek" : "tracking everything by hand"),
    90,
  );
  const usp = clip(
    s.usp ||
      pitch ||
      (tr ? "işinizi tek ekranda toplar" : "puts your work on one screen"),
    140,
  );
  const link = (opts.link || "").trim();
  const feats = [
    ...s.features.filter((f) => !PLUMBING.test(f)),
    ...s.features.filter((f) => PLUMBING.test(f)),
  ];
  if (!feats.length)
    feats.push(
      ...(tr
        ? ["Hızlı kurulum", "Tek ekranda takip", "Mobil uyumlu"]
        : ["Fast setup", "One-screen view", "Works on mobile"]),
    );
  // Preset feature labels are English, so Turkish posts get Turkish generic tags instead of feature tags.
  const tags = [
    hashtag(name),
    ...(tr ? ["#Girişim", "#YeniÜrün"] : [...feats.slice(0, 2).map(hashtag), "#Startup"]),
  ].filter((t, i, a) => t && a.indexOf(t) === i);
  const platforms = opts.platforms?.length
    ? opts.platforms
    : SOCIAL_PLATFORMS.map((p) => p.id);
  const plan = opts.weeks === 2 ? [...WEEK, ...WEEK2] : WEEK;
  let fi = 0;

  const posts: SocialPost[] = [];
  for (const slot of plan) {
    const feat =
      slot.angle === "feature" ? feats[fi++ % feats.length] : feats[0];
    const core = coreText(slot.angle, {
      tr,
      name,
      pitch,
      who,
      pain,
      usp,
      feat,
    });
    for (const p of platforms) {
      posts.push({
        id: `${slot.day}-${p}`,
        platform: p,
        day: slot.day,
        date: addDays(opts.start, slot.day),
        time: TIME[p],
        angle: slot.angle,
        angleLabel: tr
          ? ANGLE_LABEL[slot.angle].tr
          : ANGLE_LABEL[slot.angle].en,
        text: shape(p, core, { tr, tags, link }),
        media: mediaHint(p, slot.angle, { tr, name, feat }),
      });
    }
  }

  const title = tr
    ? `${name} — ${opts.weeks} haftalık sosyal medya paketi`
    : `${name} — ${opts.weeks}-week social media pack`;
  return {
    title,
    posts,
    markdown: toMarkdown(title, posts, tr),
    csv: toCsv(posts),
  };
}

interface Ctx {
  tr: boolean;
  name: string;
  pitch: string;
  who: string;
  pain: string;
  usp: string;
  feat: string;
}

/** Hook + body + close for one angle, platform-neutral. */
function coreText(
  angle: Angle,
  c: Ctx,
): { hook: string; body: string[]; close: string } {
  const { tr, name, pitch, who, pain, usp, feat } = c;
  switch (angle) {
    case "launch":
      return tr
        ? {
            hook: `${name} yayında.`,
            body: [cap(pitch || usp), `${cap(who)} için yaptık.`],
            close: "Deneyip ne düşündüğünü yaz.",
          }
        : {
            hook: `${name} is live.`,
            body: [cap(pitch || usp), `Built for ${who}.`],
            close: "Try it and tell us what you think.",
          };
    case "problem":
      return tr
        ? {
            hook: `${cap(pain)} kaç saatini alıyor?`,
            body: [
              `${cap(who)} ile konuştukça aynı derdi duyduk.`,
              `${name} bunu çözmek için var: ${usp}`,
            ],
            close: "Sende durum ne?",
          }
        : {
            hook: `How many hours does ${pain} cost you?`,
            body: [
              `We kept hearing the same thing from ${who}.`,
              `${name} exists to fix it: ${usp}`,
            ],
            close: "How is it for you?",
          };
    case "feature":
      return tr
        ? {
            hook: `${feat}: ${name} içinde tek dokunuşla.`,
            body: [`Kurulum yok, ayar yok; açıyorsun ve çalışıyor.`],
            close: "Hangi özelliği bir sonraki göstereyim?",
          }
        : {
            hook: `${feat}: one tap inside ${name}.`,
            body: ["No setup, no settings; open it and it works."],
            close: "Which feature should we show next?",
          };
    case "howto":
      return tr
        ? {
            hook: `${name} ile 3 adımda başla:`,
            body: [
              "1. Hesabını aç",
              `2. ${feat} bölümüne gir`,
              "3. İlk işini ekle, gerisini sistem takip etsin",
            ],
            close: "Takıldığın yer olursa yaz.",
          }
        : {
            hook: `Get started with ${name} in 3 steps:`,
            body: [
              "1. Create your account",
              `2. Open ${feat}`,
              "3. Add your first item and let it track the rest",
            ],
            close: "Stuck anywhere? Ask us.",
          };
    case "behind":
      return tr
        ? {
            hook: `${name} nasıl ortaya çıktı?`,
            body: [
              `Biz de ${pain} ile uğraşıyorduk.`,
              "Elimizdeki çözümler ya pahalı ya karmaşıktı; kendimizinkini yaptık.",
            ],
            close: "Bir sonraki sürümde ne görmek istersin?",
          }
        : {
            hook: `How ${name} started`,
            body: [
              `We were stuck with ${pain} too.`,
              "What we found was either expensive or complicated, so we built our own.",
            ],
            close: "What would you like in the next release?",
          };
    case "question":
      return tr
        ? {
            hook: `${cap(who)} için soru:`,
            body: [`${cap(pain)} konusunda bugün en çok ne zorluyor?`],
            close: "Yanıtları okuyup ürüne ekliyoruz.",
          }
        : {
            hook: `A question for ${who}:`,
            body: [`What's the hardest part of ${pain} today?`],
            close: "We read every answer and build from it.",
          };
    default:
      return tr
        ? {
            hook: `${name} ile tanışmadıysan şimdi tam zamanı.`,
            body: [cap(usp)],
            close: "Ücretsiz dene.",
          }
        : {
            hook: `If you haven't met ${name} yet, now's the time.`,
            body: [cap(usp)],
            close: "Try it free.",
          };
  }
}

function shape(
  p: SocialPlatform,
  c: { hook: string; body: string[]; close: string },
  o: { tr: boolean; tags: string[]; link: string },
): string {
  const link = o.link;
  if (p === "x") {
    const tags = o.tags.slice(0, 2).join(" ");
    const parts = [c.hook, c.body[0], link, tags].filter(Boolean);
    let t = parts.join("\n\n");
    // keep inside 280: drop the body, then the tags
    if (t.length > 280) t = [c.hook, link, tags].filter(Boolean).join("\n\n");
    if (t.length > 280) t = [c.hook, link].filter(Boolean).join("\n\n");
    return clip(t, 280);
  }
  // Facebook takes the same long-form shape as LinkedIn.
  if (p === "linkedin" || p === "facebook") {
    return [
      c.hook,
      "",
      ...c.body,
      "",
      c.close,
      link ? `\n${link}` : "",
      "",
      o.tags.slice(0, 3).join(" "),
    ]
      .filter((x, i, a) => !(x === "" && a[i - 1] === ""))
      .join("\n")
      .trim();
  }
  if (p === "instagram") {
    const linkLine = link ? (o.tr ? "Bağlantı profilde." : "Link in bio.") : "";
    return [c.hook, "", ...c.body, "", c.close, linkLine, "", o.tags.join(" ")]
      .filter((x, i, a) => !(x === "" && a[i - 1] === ""))
      .join("\n")
      .trim();
  }
  // tiktok: caption = hook + close + tags (the video itself follows the hint)
  return [c.hook, c.close, o.tags.slice(0, 4).join(" ")]
    .filter(Boolean)
    .join(" ");
}

function mediaHint(
  p: SocialPlatform,
  angle: Angle,
  c: { tr: boolean; name: string; feat: string },
): string {
  const { tr, name, feat } = c;
  if (
    p === "tiktok" ||
    (p === "instagram" && (angle === "howto" || angle === "feature"))
  ) {
    return tr
      ? `Dikey kısa video (15–30 sn): ilk 2 saniyede kanca cümlesi, sonra ${angle === "howto" ? "adımları ekrandan göster" : `${feat} özelliğini ekran kaydıyla göster`}. Proje alanı → Video sekmesindeki promptları kullanabilirsin.`
      : `Vertical short video (15–30 s): hook in the first 2 seconds, then ${angle === "howto" ? "show the steps on screen" : `a screen recording of ${feat}`}. You can use the prompts in Project space → Video.`;
  }
  if (angle === "launch" || angle === "cta")
    return tr
      ? `${name} ana ekranının temiz bir ekran görüntüsü ya da logo kartı.`
      : `A clean screenshot of ${name}'s main screen, or a logo card.`;
  if (angle === "feature")
    return tr
      ? `${feat} ekranının ekran görüntüsü.`
      : `A screenshot of the ${feat} screen.`;
  if (angle === "behind")
    return tr
      ? "Ekipten ya da çalışma masasından gerçek bir fotoğraf."
      : "A real photo of the team or the desk.";
  return tr
    ? "Kısa metinli kart (soru ya da tek cümle)."
    : "A short text card (the question or one line).";
}

function toMarkdown(title: string, posts: SocialPost[], tr: boolean): string {
  const out = [`# ${title}`, ""];
  const days = [...new Set(posts.map((p) => p.day))];
  for (const d of days) {
    const ps = posts.filter((p) => p.day === d);
    out.push(`## ${ps[0].date} · ${ps[0].angleLabel}`, "");
    for (const p of ps) {
      const name =
        SOCIAL_PLATFORMS.find((x) => x.id === p.platform)?.name ?? p.platform;
      out.push(
        `### ${name} — ${p.time}`,
        "",
        "```",
        p.text,
        "```",
        "",
        `- ${tr ? "Görsel" : "Media"}: ${p.media}`,
        "",
      );
    }
  }
  out.push(
    tr
      ? "> Saatler öneridir; kendi kitlenin verisine göre değiştir."
      : "> Times are suggestions; adjust them to your own audience data.",
    "",
  );
  return out.join("\n");
}

function csvCell(v: string): string {
  return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/** Plain CSV: date, time, platform, angle, text, media. Most scheduling tools can map these columns on import. */
export function toCsv(posts: SocialPost[]): string {
  const rows = [["date", "time", "platform", "angle", "text", "media"]];
  for (const p of posts)
    rows.push([p.date, p.time, p.platform, p.angle, p.text, p.media]);
  return rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
