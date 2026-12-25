"use client";

import { ArrowUp, Bot, Clapperboard, Megaphone, FileText, FolderGit2 as Github, Globe, LayoutTemplate, ListChecks, Loader2, Mic, MicOff, Paperclip, Plus, Settings2, Smartphone, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { IDEA_MAX, type IdeaKind } from "@/lib/idea-detect";
import { EXTRA_MAX, parseGithubRepo, saveHandoff, TEXT_FILE } from "@/lib/idea-handoff";
import { lhref, type Locale } from "@/lib/i18n";
import type { OutputFormat, OutputLang } from "@/lib/types";

const COPY = {
  tr: {
    tabs: { web: "Web uygulaması", mobile: "Mobil uygulama", agent: "AI ajanı", landing: "Açılış sayfası", video: "Tanıtım videosu", social: "Sosyal medya" },
    label: "Proje fikrin",
    placeholder: "Fikrini birkaç cümleyle yaz. Örnek: Kuaförler için online randevu, kaporalı ödeme ve SMS hatırlatma.",
    send: "Planı ve promptu hazırla",
    sendPlan: "Proje planını hazırla",
    sendShort: "Hazırla",
    sendVideo: "Video paketini hazırla",
    sendSocial: "Gönderileri hazırla",
    placeholderSocial: "Ürününü anlat. Örnek: Kuaför randevu uygulamam için 2 haftalık lansman gönderileri.",
    placeholderVideo: "Ürününü ya da kampanyanı anlat. Örnek: Kuaför randevu uygulamam için 30 saniyelik Instagram tanıtımı.",
    hint: "Ücretsiz, kayıt gerekmez. Fikrin yalnız tarayıcında kalır; kodu kendi AI aracın (Cursor, Claude Code, Lovable) yazar.",
    tryTitle: "Nereden başlayacağını bilmiyor musun? Bunlardan birini dene:",
    more: "Ekle ve ayarlar",
    file: "Dosya ekle",
    fileNote: "Metin dosyaları (.txt, .md, .json, .csv, kod). Tarayıcında okunur.",
    github: "GitHub'dan içe aktar",
    githubPh: "github.com/kullanici/depo",
    githubGo: "Al",
    plan: "Plan modu",
    planNote: "Build prompt yerine görevler, sıra ve MVP süresi",
    advanced: "Gelişmiş ayarlar",
    lang: "Çıktı dili",
    format: "Format",
    auto: "Otomatik",
    mic: "Sesle yaz",
    micStop: "Dinlemeyi durdur",
    micNote: "Ses tanımayı tarayıcın yapar (Chrome'da Google'ın sunucusu).",
    planOn: "Plan modu açık",
    remove: "Kaldır",
    errFile: (n: string) => `${n} okunamadı: yalnız metin dosyaları eklenebilir.`,
    errBig: "Ekler çok uzun; ilk 8.000 karakter alındı.",
    errRepo: "Bu bir GitHub deposu adresi değil.",
    errFetch: "Depo okunamadı (gizli olabilir ya da GitHub sınırı doldu).",
    errMic: "Mikrofona izin verilmedi ya da ses alınamadı.",
    ideas: [
      "Dövme sanatçısı için portfolyo ve randevu sitesi",
      "Emlak ofisi için ilan ve müşteri takip sitesi",
      "Butik kahve markası için abonelikli online mağaza",
      "Serbest çalışanlar için teklif ve e-Fatura uygulaması",
      "Müşteri sorularını yanıtlayan WhatsApp destek ajanı",
    ],
  },
  en: {
    tabs: { web: "Web app", mobile: "Mobile app", agent: "AI agent", landing: "Landing page", video: "Promo video", social: "Social media" },
    label: "Your project idea",
    placeholder: "Describe your idea in a few sentences. Example: online booking for hair salons with deposits and SMS reminders.",
    send: "Build my plan and prompt",
    sendPlan: "Build my project plan",
    sendShort: "Build",
    sendVideo: "Build my video pack",
    sendSocial: "Build my posts",
    placeholderSocial: "Describe your product. Example: two weeks of launch posts for my salon booking app.",
    placeholderVideo: "Describe your product or campaign. Example: a 30-second Instagram promo for my salon booking app.",
    hint: "Free, no sign-up. Your idea stays in your browser; your own AI tool (Cursor, Claude Code, Lovable) writes the code.",
    tryTitle: "Not sure where to start? Try one of these:",
    more: "Add and settings",
    file: "Attach a file",
    fileNote: "Text files (.txt, .md, .json, .csv, code). Read in your browser.",
    github: "Import from GitHub",
    githubPh: "github.com/user/repo",
    githubGo: "Import",
    plan: "Plan mode",
    planNote: "Tasks, order and MVP time instead of the build prompt",
    advanced: "Advanced settings",
    lang: "Output language",
    format: "Format",
    auto: "Auto",
    mic: "Dictate",
    micStop: "Stop listening",
    micNote: "Your browser does the speech recognition (Google's servers in Chrome).",
    planOn: "Plan mode on",
    remove: "Remove",
    errFile: (n: string) => `Couldn't read ${n}: only text files can be attached.`,
    errBig: "The attachments are too long; the first 8,000 characters were kept.",
    errRepo: "That isn't a GitHub repository address.",
    errFetch: "Couldn't read the repository (it may be private, or GitHub's limit was reached).",
    errMic: "The microphone wasn't allowed or no speech was heard.",
    ideas: [
      "Portfolio and booking site for a tattoo artist",
      "Listings and client tracking site for a real estate agency",
      "Subscription online store for a small coffee brand",
      "Quotes and invoicing app for freelancers",
      "WhatsApp support agent that answers customer questions",
    ],
  },
} as const;

const KINDS: { id: IdeaKind; icon: typeof Globe }[] = [
  { id: "web", icon: Globe },
  { id: "mobile", icon: Smartphone },
  { id: "agent", icon: Bot },
  { id: "landing", icon: LayoutTemplate },
  { id: "video", icon: Clapperboard },
  { id: "social", icon: Megaphone },
];

type Attachment = { id: string; label: string; text: string; kind: "file" | "repo"; name?: string };

/* Minimal typing for the Web Speech API (not in TypeScript's DOM lib everywhere). */
type SpeechRec = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};
type SpeechCtor = new () => SpeechRec;
function speechCtor(): SpeechCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function IdeaBox({ locale }: { locale: Locale }) {
  const tr = locale !== "en";
  const c = COPY[tr ? "tr" : "en"];
  const router = useRouter();
  const [kind, setKind] = useState<IdeaKind>("web");
  const [idea, setIdea] = useState("");
  const [menu, setMenu] = useState(false);
  const [adv, setAdv] = useState(false);
  const [plan, setPlan] = useState(false);
  const [lang, setLang] = useState<OutputLang | null>(null);
  const [format, setFormat] = useState<OutputFormat | null>(null);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [repo, setRepo] = useState("");
  const [repoOpen, setRepoOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [canMic, setCanMic] = useState(false);
  const [listening, setListening] = useState(false);
  const rec = useRef<SpeechRec | null>(null);
  const baseText = useRef("");
  const area = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const ready = idea.trim().length >= 3;

  useEffect(() => setCanMic(Boolean(speechCtor())), []);
  useEffect(() => () => rec.current?.stop(), []);

  // Close the menu on an outside click or Escape.
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const go = (text: string) => {
    const t = text.trim().slice(0, IDEA_MAX);
    if (t.length < 3) {
      area.current?.focus();
      return;
    }
    rec.current?.stop();
    const extra = files.map((f) => `${f.label}\n${f.text}`).join("\n\n");
    if (extra || plan || lang || format) {
      saveHandoff({ extra, name: files.find((f) => f.kind === "repo")?.name ?? "", plan, lang, format });
    }
    const q = new URLSearchParams({ idea: t, kind });
    if (plan) q.set("plan", "1");
    router.push(`${lhref("/studio", locale)}?${q.toString()}`);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    go(idea);
  };

  // Enter sends, Shift+Enter makes a new line (as in chat boxes).
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      go(idea);
    }
  };

  const used = () => files.reduce((n, f) => n + f.text.length, 0);

  const addFiles = async (list: FileList | null) => {
    setErr("");
    if (!list) return;
    const next: Attachment[] = [];
    let room = EXTRA_MAX - used();
    for (const f of Array.from(list)) {
      if (!TEXT_FILE.test(f.name) && !f.type.startsWith("text/")) {
        setErr(c.errFile(f.name));
        continue;
      }
      if (room <= 0) {
        setErr(c.errBig);
        break;
      }
      const full = await f.text();
      const text = full.slice(0, room);
      if (text.length < full.length) setErr(c.errBig);
      room -= text.length;
      next.push({ id: `${f.name}-${f.size}-${Date.now()}`, label: tr ? `Ek dosya: ${f.name}` : `Attached file: ${f.name}`, text, kind: "file" });
    }
    setFiles((cur) => [...cur, ...next]);
    if (fileInput.current) fileInput.current.value = "";
  };

  const importRepo = async () => {
    setErr("");
    const r = parseGithubRepo(repo);
    if (!r) {
      setErr(c.errRepo);
      return;
    }
    setBusy(true);
    try {
      const base = `https://api.github.com/repos/${r.owner}/${r.repo}`;
      const [meta, readme] = await Promise.all([
        fetch(base, { headers: { Accept: "application/vnd.github+json" } }),
        fetch(`${base}/readme`, { headers: { Accept: "application/vnd.github.raw" } }),
      ]);
      if (!meta.ok) throw new Error("meta");
      const m = (await meta.json()) as { name?: string; description?: string | null; language?: string | null; topics?: string[] };
      const body = readme.ok ? await readme.text() : "";
      const head = [m.description, m.language ? `Dil: ${m.language}` : "", m.topics?.length ? `Konular: ${m.topics.join(", ")}` : ""].filter(Boolean).join("\n");
      const room = Math.max(0, EXTRA_MAX - used());
      const text = `${head}\n\n${body}`.trim().slice(0, room);
      if (!idea.trim() && m.description) setIdea(m.description.slice(0, IDEA_MAX));
      setFiles((cur) => [
        ...cur.filter((f) => f.kind !== "repo"),
        { id: `repo-${r.owner}/${r.repo}`, label: `${tr ? "GitHub deposu" : "GitHub repository"}: ${r.owner}/${r.repo}`, text, kind: "repo", name: m.name ?? r.repo },
      ]);
      setRepo("");
      setRepoOpen(false);
      setMenu(false);
    } catch {
      setErr(c.errFetch);
    } finally {
      setBusy(false);
    }
  };

  const toggleMic = () => {
    setErr("");
    if (listening) {
      rec.current?.stop();
      return;
    }
    const Ctor = speechCtor();
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = tr ? "tr-TR" : "en-US";
    r.interimResults = true;
    r.continuous = true;
    baseText.current = idea ? `${idea.trimEnd()} ` : "";
    let finalText = "";
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript;
        else interim += res[0].transcript;
      }
      setIdea((baseText.current + finalText + interim).slice(0, IDEA_MAX));
    };
    r.onerror = () => setErr(c.errMic);
    r.onend = () => {
      setListening(false);
      rec.current = null;
    };
    rec.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      setErr(c.errMic);
    }
  };

  const chip = (on: boolean) =>
    `h-8 px-3 rounded-lg text-[12px] font-semibold border transition ${on ? "bg-white text-black border-white" : "bg-ink-900 border-ink-600 text-zinc-300 hover:text-white"}`;

  return (
    <div className="mt-10 max-w-[760px] mx-auto text-left" data-pm="idea-box">
      <div role="tablist" aria-label={c.label} className="flex gap-1.5 px-2 overflow-x-auto [scrollbar-width:none]">
        {KINDS.map(({ id, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={kind === id}
            onClick={() => setKind(id)}
            className={`h-9 px-3.5 shrink-0 whitespace-nowrap rounded-t-xl text-[13px] font-semibold flex items-center gap-1.5 border border-b-0 transition ${
              kind === id ? "bg-ink-800 border-ink-500 text-white" : "bg-ink-900/60 border-ink-700 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden /> {c.tabs[id]}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="rounded-2xl bg-ink-800 border border-ink-500 focus-within:border-lime/60 shadow-[0_0_50px_rgba(163,255,18,0.08)] p-3">
        <label htmlFor="pm-idea" className="sr-only">
          {c.label}
        </label>
        <textarea
          id="pm-idea"
          ref={area}
          value={idea}
          onChange={(e) => setIdea(e.target.value.slice(0, IDEA_MAX))}
          onKeyDown={onKey}
          rows={3}
          maxLength={IDEA_MAX}
          placeholder={kind === "video" ? c.placeholderVideo : kind === "social" ? c.placeholderSocial : c.placeholder}
          className="w-full resize-none bg-transparent px-2 py-1.5 text-[15px] leading-relaxed text-zinc-100 placeholder:text-zinc-500 outline-none"
        />
        {(files.length > 0 || plan || lang || format) && (
          <div className="flex flex-wrap gap-1.5 px-1 pb-2" data-pm="idea-chips">
            {files.map((f) => (
              <span key={f.id} className="inline-flex items-center gap-1.5 max-w-full h-7 pl-2.5 pr-1 rounded-lg bg-ink-900 border border-ink-600 text-[12px] text-zinc-300">
                {f.kind === "repo" ? <Github className="w-3.5 h-3.5 shrink-0" aria-hidden /> : <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden />}
                <span className="truncate">{f.label.split(": ").slice(1).join(": ")}</span>
                <button type="button" aria-label={`${c.remove}: ${f.label}`} onClick={() => setFiles((cur) => cur.filter((x) => x.id !== f.id))} className="w-5 h-5 rounded flex items-center justify-center text-zinc-500 hover:text-white">
                  <X className="w-3.5 h-3.5" aria-hidden />
                </button>
              </span>
            ))}
            {plan && (
              <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-violet/15 border border-violet/40 text-[12px] text-violet-200">
                <ListChecks className="w-3.5 h-3.5" aria-hidden /> {c.planOn}
              </span>
            )}
            {(lang || format) && (
              <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-ink-900 border border-ink-600 text-[12px] text-zinc-400">
                <Settings2 className="w-3.5 h-3.5" aria-hidden /> {[lang, format].filter(Boolean).join(" · ")}
              </span>
            )}
          </div>
        )}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="relative flex items-center gap-2" ref={menuRef}>
            <button
              type="button"
              aria-label={c.more}
              aria-expanded={menu}
              aria-haspopup="menu"
              onClick={() => setMenu((v) => !v)}
              className="w-10 h-10 rounded-xl bg-ink-900 border border-ink-600 flex items-center justify-center text-zinc-300 hover:text-white"
            >
              {menu ? <X className="w-4 h-4" aria-hidden /> : <Plus className="w-4 h-4" aria-hidden />}
            </button>
            <span className="text-[11px] text-zinc-600 tabular-nums hidden sm:inline" aria-hidden>
              {idea.length}/{IDEA_MAX}
            </span>
            {menu && (
              <div role="menu" className="absolute left-0 top-12 z-20 w-[300px] max-w-[calc(100vw-48px)] rounded-2xl bg-ink-900 border border-ink-600 shadow-2xl p-1.5" data-pm="idea-menu">
                <button type="button" role="menuitem" onClick={() => fileInput.current?.click()} className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-ink-800 flex items-start gap-2.5">
                  <Paperclip className="w-4 h-4 mt-0.5 text-zinc-400" aria-hidden />
                  <span>
                    <span className="block text-[13px] font-semibold text-zinc-100">{c.file}</span>
                    <span className="block text-[11.5px] text-zinc-500">{c.fileNote}</span>
                  </span>
                </button>
                <button type="button" role="menuitem" onClick={() => setRepoOpen((v) => !v)} className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-ink-800 flex items-center gap-2.5">
                  <Github className="w-4 h-4 text-zinc-400" aria-hidden /> <span className="text-[13px] font-semibold text-zinc-100">{c.github}</span>
                </button>
                {repoOpen && (
                  <div className="px-2 pb-2 flex gap-1.5">
                    <input
                      value={repo}
                      onChange={(e) => setRepo(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void importRepo();
                        }
                      }}
                      placeholder={c.githubPh}
                      aria-label={c.github}
                      className="min-w-0 flex-1 h-9 px-2.5 rounded-lg bg-ink-950 border border-ink-600 text-[12.5px] text-zinc-100 outline-none focus:border-lime/60"
                    />
                    <button type="button" onClick={() => void importRepo()} disabled={busy} className="h-9 px-3 rounded-lg bg-white text-black text-[12px] font-bold disabled:opacity-50 flex items-center gap-1">
                      {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden />} {c.githubGo}
                    </button>
                  </div>
                )}
                <button type="button" role="menuitemcheckbox" aria-checked={plan} onClick={() => setPlan((v) => !v)} className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-ink-800 flex items-start gap-2.5">
                  <ListChecks className="w-4 h-4 mt-0.5 text-zinc-400" aria-hidden />
                  <span className="flex-1">
                    <span className="block text-[13px] font-semibold text-zinc-100">{c.plan}</span>
                    <span className="block text-[11.5px] text-zinc-500">{c.planNote}</span>
                  </span>
                  <span className={`mt-0.5 w-9 h-5 rounded-full p-0.5 transition ${plan ? "bg-lime" : "bg-ink-600"}`} aria-hidden>
                    <span className={`block w-4 h-4 rounded-full bg-black transition ${plan ? "translate-x-4" : ""}`} />
                  </span>
                </button>
                <button type="button" role="menuitem" aria-expanded={adv} onClick={() => setAdv((v) => !v)} className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-ink-800 flex items-center gap-2.5">
                  <Settings2 className="w-4 h-4 text-zinc-400" aria-hidden /> <span className="text-[13px] font-semibold text-zinc-100">{c.advanced}</span>
                </button>
                {adv && (
                  <div className="px-3 pb-3 space-y-2.5">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">{c.lang}</div>
                      <div className="flex gap-1.5">
                        {([null, "TR", "EN"] as const).map((v) => (
                          <button key={v ?? "auto"} type="button" onClick={() => setLang(v)} className={chip(lang === v)}>
                            {v ?? c.auto}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">{c.format}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {([null, "ChatGPT Markdown", "Claude XML"] as const).map((v) => (
                          <button key={v ?? "auto"} type="button" onClick={() => setFormat(v)} className={chip(format === v)}>
                            {v ?? c.auto}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            <input ref={fileInput} type="file" multiple accept=".txt,.md,.markdown,.json,.csv,.tsv,.yml,.yaml,.xml,.html,.js,.jsx,.ts,.tsx,.py,.sql,.toml,text/*" className="hidden" onChange={(e) => void addFiles(e.target.files)} />
          </div>
          <div className="flex items-center gap-2">
            {canMic && (
              <button
                type="button"
                onClick={toggleMic}
                aria-pressed={listening}
                aria-label={listening ? c.micStop : c.mic}
                title={`${listening ? c.micStop : c.mic} — ${c.micNote}`}
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition ${listening ? "bg-rose-500/20 border-rose-400/60 text-rose-200 animate-pulse" : "bg-ink-900 border-ink-600 text-zinc-300 hover:text-white"}`}
                data-pm="idea-mic"
              >
                {listening ? <MicOff className="w-4 h-4" aria-hidden /> : <Mic className="w-4 h-4" aria-hidden />}
              </button>
            )}
            <button
              type="submit"
              disabled={!ready}
              className="h-10 px-4 rounded-xl bg-gradient-to-r from-lime to-violet text-black text-[13px] font-black flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="hidden sm:inline">{kind === "video" ? c.sendVideo : kind === "social" ? c.sendSocial : plan ? c.sendPlan : c.send}</span>
              <span className="sm:hidden">{c.sendShort}</span>
              <ArrowUp className="w-4 h-4" aria-hidden />
            </button>
          </div>
        </div>
      </form>
      {err && (
        <p role="alert" className="mt-2 px-2 text-[12px] text-rose-300">
          {err}
        </p>
      )}
      <p className="mt-2 px-2 text-[12px] text-zinc-500">
        {c.hint}
        {listening && <span className="block text-zinc-400">{c.micNote}</span>}
      </p>
      <div className="mt-6 text-center">
        <p className="text-[12.5px] text-zinc-400">{c.tryTitle}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {c.ideas.map((x) => (
            <button
              key={x}
              type="button"
              onClick={() => {
                setIdea(x);
                area.current?.focus();
              }}
              className="px-3 py-1.5 rounded-full bg-ink-900 border border-ink-600 text-[12.5px] text-zinc-300 hover:border-lime/50 hover:text-white transition"
            >
              {x}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
