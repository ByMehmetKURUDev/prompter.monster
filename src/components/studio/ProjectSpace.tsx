"use client";

import { Bot, Check, Clapperboard, Megaphone, ClipboardCopy, Download, GitPullRequest, Layers, ListChecks, Receipt, Route, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { architectureMermaid, architectureOf } from "@/lib/architecture";
import { downloadText } from "@/lib/client";
import { PRICES_CHECKED, costEstimate } from "@/lib/cost";
import { lhref } from "@/lib/i18n";
import { lineDiff } from "@/lib/line-diff";
import { buildPlan, changePrompt, offerDraft, prTemplate, taskPrompt, verifyPrompt, TASK_STATUSES, type PlanTask, type TaskStatus } from "@/lib/project-plan";
import { slugify } from "@/lib/prompt-shared";
import type { StudioState } from "@/lib/types";
import { addWorkdays, planChecklist, planCsv, planRows } from "@/lib/plan-export";
import { socialPack, SOCIAL_PLATFORMS, todayIn, type SocialPlatform } from "@/lib/social-pack";
import { MENTALIST_DEFAULT_URL, mentalistAccounts, normalizeBase, platformOf, sendToMentalist, sendToWebhook, type MentalistAccount } from "@/lib/social-send";
import { higgsfieldScript } from "@/lib/higgsfield-script";
import { videoPack, VIDEO_TOOLS, type VideoAspect, type VideoDuration, type VideoTone, type VideoTool } from "@/lib/video-pack";

/**
 * Proje alanı (Faz C): Genel bakış → Plan → Ajan hattı, plus architecture, cost, versions, the Turkey pack,
 * an offer draft (agency mode) and the change prompt. Everything is computed from the Studio state in the browser;
 * only task statuses are stored (this browser, and the account when the project is saved).
 */

export type Tab = "overview" | "plan" | "pipeline" | "arch" | "cost" | "versions" | "turkey" | "offer" | "video" | "social";
type StatusMap = Record<string, { status: TaskStatus; note?: string | null; by?: string; at?: string }>;
type VersionRow = { id: string; version: number; format: string; lang: string; created_at: string };

const COPY = {
  tr: {
    tabs: { overview: "Genel bakış", plan: "Plan", pipeline: "Ajan hattı", arch: "Mimari", cost: "Maliyet", versions: "Sürümler", turkey: "Türkiye", offer: "Teklif", video: "Video", social: "Sosyal" } as Record<Tab, string>,
    status: { todo: "Yapılacak", doing: "Sürüyor", done: "Bitti", blocked: "Engelli" } as Record<TaskStatus, string>,
    progress: "İlerleme",
    tasks: (d: number, n: number) => `${d}/${n} görev bitti`,
    next: "Sıradaki görev",
    noNext: "Açık görev kalmadı.",
    copyPrompt: "Promptu kopyala",
    copy: "Kopyala",
    copied: "Kopyalandı",
    mvpSolo: "MVP, tek kişi",
    mvpParallel: "MVP, paralel çalışılırsa",
    allTasks: "Tüm plan, tek kişi",
    days: (n: number) => `≈ ${Math.round(n)} iş günü`,
    estimateNote: "Süreler AI kodlama aracıyla çalışan bir geliştirici için tahmini aralıktır; kesin değildir.",
    risks: "Riskler",
    recent: "Son güncellemeler",
    noRecent: "Henüz görev durumu değişmedi.",
    byAgent: "ajan",
    byUser: "sen",
    localOnly: "Durumlar bu tarayıcıda saklanıyor. Projeyi kaydedersen hesabına ve ajanına da gider.",
    synced: "Durumlar hesabında; ajanın da MCP ile güncelleyebilir.",
    phaseAll: "Tümü",
    phase: { mvp: "MVP", v2: "v2" },
    after: "Önce:",
    acceptance: "Kabul kriterleri",
    taskPrompt: "Görev promptu",
    verify: "Doğrulama promptu",
    pr: "PR açıklaması",
    stages: ["Plan", "Kapsam", "Kod", "Doğrulama", "PR"],
    stageBody: [
      "Ajan önce kısa bir plan yazar ve dokunacağı dosyaları listeler (görev promptunun ilk kuralı).",
      "Bu görevin kapsamı: önceki görevler bitmiş sayılır, yalnız aşağıdaki kriterler hedeflenir.",
      "Görev promptunu ajanına ver. Başlarken durum “Sürüyor” olur.",
      "İş bitince doğrulama promptunu çalıştır: ajan kendi kodunu kriterlere göre kanıtla denetler.",
      "Kriterler geçince PR açıklamasını kullan ve görevi “Bitti” yap.",
    ],
    pickTask: "Görev",
    agentHint: "Ajanın MCP ile bağlıysa get_task ve update_task_status araçlarıyla bu hattı kendisi yürütür.",
    agentSetup: "Ajanını bağla",
    note: "Not",
    archIntro: "Seçtiğin stack katmanlara göre. Mermaid kodunu dokümana ya da ajanına verebilirsin.",
    mermaid: "Mermaid şeması",
    costIntro: (d: string) => `Sağlayıcıların herkese açık fiyat sayfalarından, ${d} tarihinde kontrol edildi. Fiyatlar değişebilir; karar vermeden önce kaynağa bak.`,
    service: "Servis",
    free: "Ücretsiz katman",
    paid: "İlk ücretli adım",
    source: "Kaynak",
    paidTotal: (n: number) => `Sabit fiyatlı ilk ücretli planların toplamı: ≈ ${n} $/ay`,
    usage: "Kullanıma göre değişenler:",
    aiCost: "AI çağrısı (1.000 çağrı, her biri ~2.000 giriş + 800 çıkış token)",
    unchecked: "Fiyatını kontrol etmediklerimiz (bağlantıdan bak):",
    noRows: "Stack seçilmedi; 2. adımda teknoloji seçince burada maliyet görünür.",
    versionsIntro: "Kaydettiğin her üretim bir sürüm. İki sürüm seç, master prompt farkını gör.",
    versionsNeed: "Sürüm karşılaştırma için projeyi kaydet ve en az iki kez üret.",
    compare: "Karşılaştır",
    added: "eklendi",
    removed: "çıkarıldı",
    same: "İki sürümün master promptu aynı.",
    loading: "Yükleniyor…",
    turkeyIntro: "Türkiye'de yayına çıkacak bir ürün için kontrol listesi. İşaretler bu tarayıcıda saklanır.",
    turkeyNote: "Bu liste hukuki danışmanlık değildir; yayından önce bir uzmana kontrol ettir.",
    offerIntro: "Ajans ya da serbest çalışan için: plandan müşteriye gidecek teklif taslağı.",
    videoIntro: "Tanıtım videosu paketi: senaryo, sahneler ve her sahne için Higgsfield, Kling, Veo ve Runway'e yapıştırılacak promptlar. Video burada üretilmez; promptu kendi aracına yapıştırırsın.",
    vDuration: "Süre",
    vAspect: "Format",
    vTone: "Ton",
    vTool: "Araç",
    vTones: { energetic: "Enerjik", calm: "Sakin", pro: "Kurumsal" } as Record<VideoTone, string>,
    vAspects: { "9:16": "9:16 hikâye", "1:1": "1:1 kare", "16:9": "16:9 yatay" } as Record<VideoAspect, string>,
    vScript: "Senaryo",
    vScene: "Sahne",
    vVoice: "Seslendirme",
    vOnScreen: "Ekranda",
    vDownload: "Paketi indir (.md)",
    vSec: "sn",
    client: "Müşteri",
    dayRate: "Günlük ücret",
    currency: "Para birimi",
    buffer: "Pay (toplantı, revizyon, test)",
    scopeMvp: "Yalnız MVP",
    scopeAll: "Tüm plan",
    download: "İndir (.md)",
    changeTitle: "Değişiklik promptu",
    changeIntro: "Projeye yeni bir şey eklerken: mevcut stack ve kararlar korunur.",
    changePlaceholder: "ör. Abonelik planlarına yıllık ödeme seçeneği ekle",
  },
  en: {
    tabs: { overview: "Overview", plan: "Plan", pipeline: "Agent pipeline", arch: "Architecture", cost: "Cost", versions: "Versions", turkey: "Turkey", offer: "Proposal", video: "Video", social: "Social" } as Record<Tab, string>,
    status: { todo: "To do", doing: "Doing", done: "Done", blocked: "Blocked" } as Record<TaskStatus, string>,
    progress: "Progress",
    tasks: (d: number, n: number) => `${d}/${n} tasks done`,
    next: "Next task",
    noNext: "No open tasks left.",
    copyPrompt: "Copy the prompt",
    copy: "Copy",
    copied: "Copied",
    mvpSolo: "MVP, one person",
    mvpParallel: "MVP, working in parallel",
    allTasks: "Whole plan, one person",
    days: (n: number) => `≈ ${Math.round(n)} working days`,
    estimateNote: "Durations are estimate ranges for one developer working with an AI coding tool, not commitments.",
    risks: "Risks",
    recent: "Recent updates",
    noRecent: "No task status has changed yet.",
    byAgent: "agent",
    byUser: "you",
    localOnly: "Statuses are kept in this browser. Save the project and they reach your account and your agent too.",
    synced: "Statuses are in your account; your agent can update them over MCP.",
    phaseAll: "All",
    phase: { mvp: "MVP", v2: "v2" },
    after: "After:",
    acceptance: "Acceptance criteria",
    taskPrompt: "Task prompt",
    verify: "Verification prompt",
    pr: "PR description",
    stages: ["Plan", "Scope", "Code", "Verify", "PR"],
    stageBody: [
      "The agent first writes a short plan and lists the files it will touch (the task prompt's first rule).",
      "This task's scope: earlier tasks count as done; only the criteria below are the target.",
      "Give the task prompt to your agent. The status turns to “Doing” when it starts.",
      "When the work is done, run the verification prompt: the agent checks its own code against the criteria, with evidence.",
      "Once the criteria pass, use the PR description and mark the task “Done”.",
    ],
    pickTask: "Task",
    agentHint: "If your agent is connected over MCP, it runs this pipeline itself with get_task and update_task_status.",
    agentSetup: "Connect your agent",
    note: "Note",
    archIntro: "Your stack by layer. Hand the Mermaid code to your docs or your agent.",
    mermaid: "Mermaid diagram",
    costIntro: (d: string) => `From the providers' public pricing pages, checked on ${d}. Prices change; check the source before deciding.`,
    service: "Service",
    free: "Free tier",
    paid: "First paid step",
    source: "Source",
    paidTotal: (n: number) => `First paid plans with a fixed price add up to ≈ $${n}/month`,
    usage: "Usage-based:",
    aiCost: "AI calls (1,000 calls, ~2,000 input + 800 output tokens each)",
    unchecked: "Not checked by us (see the link):",
    noRows: "No stack picked yet; pick technologies in step 2 to see costs here.",
    versionsIntro: "Every saved generation is a version. Pick two to see how the master prompt changed.",
    versionsNeed: "Save the project and generate at least twice to compare versions.",
    compare: "Compare",
    added: "added",
    removed: "removed",
    same: "The two versions have the same master prompt.",
    loading: "Loading…",
    turkeyIntro: "A checklist for a product launching in Turkey. Ticks are kept in this browser.",
    turkeyNote: "This list is not legal advice; have an expert review it before launch.",
    offerIntro: "For agencies and freelancers: a proposal draft for the client, from the plan.",
    videoIntro: "Promo video pack: script, scenes and, for each scene, a prompt to paste into Higgsfield, Kling, Veo or Runway. Nothing is generated here; you paste the prompt into your own tool.",
    vDuration: "Length",
    vAspect: "Format",
    vTone: "Tone",
    vTool: "Tool",
    vTones: { energetic: "Energetic", calm: "Calm", pro: "Professional" } as Record<VideoTone, string>,
    vAspects: { "9:16": "9:16 story", "1:1": "1:1 square", "16:9": "16:9 wide" } as Record<VideoAspect, string>,
    vScript: "Script",
    vScene: "Scene",
    vVoice: "Voice-over",
    vOnScreen: "On screen",
    vDownload: "Download pack (.md)",
    vSec: "s",
    client: "Client",
    dayRate: "Day rate",
    currency: "Currency",
    buffer: "Buffer (meetings, revisions, testing)",
    scopeMvp: "MVP only",
    scopeAll: "Whole plan",
    download: "Download (.md)",
    changeTitle: "Change prompt",
    changeIntro: "Adding something to the project: the existing stack and decisions are kept.",
    changePlaceholder: "e.g. Add a yearly billing option to the subscription plans",
  },
};

const TURKEY: { id: string; tr: string; en: string; when?: (s: StudioState) => boolean }[] = [
  { id: "kvkk-notice", tr: "KVKK aydınlatma metni sitede ve kayıt formunun yanında", en: "KVKK privacy notice on the site and next to the sign-up form" },
  { id: "kvkk-consent", tr: "Açık rıza yalnız gerektiği yerde (pazarlama e-postası, yurt dışına aktarım) ve ayrı onay kutusuyla", en: "Explicit consent only where required (marketing email, transfer abroad), as a separate checkbox" },
  { id: "kvkk-rights", tr: "Veri sahibi başvuru yolu: veri indirme ve hesap silme", en: "Data subject requests: data export and account deletion" },
  { id: "kvkk-processors", tr: "Veri işleyenler listesi (barındırma, e-posta, ödeme, analitik) ve yurt dışına aktarım dayanağı", en: "List of processors (hosting, email, payments, analytics) and the basis for transfers abroad" },
  { id: "verbis", tr: "VERBİS kayıt yükümlülüğünün kontrolü", en: "Check whether VERBIS registration applies" },
  { id: "cookies", tr: "Çerez bannerı: zorunlu olmayan çerezler onaydan önce yüklenmiyor", en: "Cookie banner: non-essential cookies load only after consent" },
  { id: "etk", tr: "Ticari elektronik ileti onayı ve İYS kaydı (pazarlama e-postası / SMS varsa)", en: "Commercial message consent and İYS registration (if sending marketing email / SMS)" },
  { id: "distance", tr: "Mesafeli satış sözleşmesi ve ön bilgilendirme formu (tüketiciye satış varsa)", en: "Distance sales contract and pre-information form (when selling to consumers)", when: (s) => s.payments.length > 0 || s.monetization.length > 0 },
  { id: "pay-tr", tr: "iyzico / PayTR üye işyeri başvurusu ve 3D Secure", en: "iyzico / PayTR merchant application and 3D Secure", when: (s) => s.payments.some((p) => p === "iyzico" || p === "paytr") },
  { id: "invoice", tr: "e-Fatura / e-Arşiv: özel entegratör seçimi, fatura ödeme onayından sonra", en: "e-Invoice / e-Archive: pick an integrator, invoice after payment confirmation" },
  { id: "tl", tr: "Fiyatlar TL ve KDV dahil gösteriliyor; kur farkı politikası yazılı", en: "Prices shown in TRY including VAT; exchange-rate policy written down" },
  { id: "tr-copy", tr: "Türkçe arayüz: tarih, para ve sayı biçimleri (1.234,56 ₺), İ/ı harfleri", en: "Turkish UI: date, currency and number formats (₺1.234,56), the İ/ı letters" },
  { id: "support", tr: "Destek ve şikâyet iletişim bilgisi, şirket unvanı ve MERSİS no sitede", en: "Support and complaint contacts, company title and MERSİS number on the site" },
];

function useLocalJson<T>(key: string, initial: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(initial);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      setV(raw ? (JSON.parse(raw) as T) : initial);
    } catch {
      setV(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const set = useCallback(
    (next: T) => {
      setV(next);
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* storage blocked */
      }
    },
    [key],
  );
  return [v, set];
}

function CopyButton({ text, label, done }: { text: string; label: string; done: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => {
          setOk(true);
          window.setTimeout(() => setOk(false), 1500);
        });
      }}
      className="h-8 px-3 rounded-lg bg-ink-800 border border-ink-600 text-[12px] font-semibold flex items-center gap-1.5 hover:border-ink-400"
    >
      {ok ? <Check className="w-3.5 h-3.5 text-lime" aria-hidden /> : <ClipboardCopy className="w-3.5 h-3.5" aria-hidden />} {ok ? done : label}
    </button>
  );
}

function Block({ title, text, c }: { title: string; text: string; c: (typeof COPY)["tr"] }) {
  return (
    <div className="rounded-xl border border-ink-600 bg-ink-950">
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-ink-600">
        <span className="text-[12px] font-semibold text-zinc-300">{title}</span>
        <CopyButton text={text} label={c.copy} done={c.copied} />
      </div>
      <pre className="p-3 text-[12px] leading-relaxed text-zinc-300 whitespace-pre-wrap max-h-[360px] overflow-auto">{text}</pre>
    </div>
  );
}

const STATUS_STYLE: Record<TaskStatus, string> = {
  todo: "bg-ink-700 text-zinc-400 border-ink-500",
  doing: "bg-violet/20 text-violet-200 border-violet/50",
  done: "bg-lime/15 text-lime border-lime/40",
  blocked: "bg-rose-500/15 text-rose-300 border-rose-500/40",
};

export default function ProjectSpace({ s, locale, projectId, signedIn, versions, initialTab = "overview" }: { s: StudioState; locale: "tr" | "en"; projectId: string | null; signedIn: boolean; versions: VersionRow[]; initialTab?: Tab }) {
  const c = COPY[locale];
  const [tab, setTab] = useState<Tab>(initialTab);
  const plan = useMemo(() => buildPlan(s), [s]);
  const storeKey = `pm.tasks.${projectId ?? "draft"}`;
  const [local, setLocal] = useLocalJson<StatusMap>(storeKey, {});
  const [remote, setRemote] = useState<StatusMap | null>(null);
  const synced = Boolean(projectId && signedIn && remote);

  useEffect(() => {
    setRemote(null);
    if (!projectId || !signedIn) return;
    let live = true;
    fetch(`/api/projects/${projectId}/tasks`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { tasks?: { task_id: string; status: TaskStatus; note: string | null; updated_by: string; updated_at: string }[]; unavailable?: boolean } | null) => {
        if (!live || !j || j.unavailable) return;
        const m: StatusMap = {};
        for (const r of j.tasks ?? []) m[r.task_id] = { status: r.status, note: r.note, by: r.updated_by, at: r.updated_at };
        setRemote(m);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [projectId, signedIn]);

  const statuses: StatusMap = synced ? { ...local, ...remote } : local;
  const statusOf = (id: string): TaskStatus => statuses[id]?.status ?? "todo";

  const setStatus = (id: string, status: TaskStatus, note?: string) => {
    const at = new Date().toISOString();
    const nextVal = { status, note: note ?? statuses[id]?.note ?? null, by: "user", at };
    setLocal({ ...local, [id]: nextVal });
    if (synced) {
      setRemote({ ...(remote ?? {}), [id]: nextVal });
      void fetch(`/api/projects/${projectId}/tasks`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ taskId: id, status, note: nextVal.note ?? undefined }) }).catch(() => {});
    }
  };

  const done = plan.tasks.filter((x) => statusOf(x.id) === "done").length;
  const next = plan.tasks.find((x) => statusOf(x.id) !== "done" && statusOf(x.id) !== "blocked" && x.deps.every((d) => statusOf(d) === "done")) ?? null;
  const [selected, setSelected] = useState<string | null>(null);
  const current: PlanTask | null = plan.tasks.find((x) => x.id === selected) ?? next ?? plan.tasks[0] ?? null;
  const [phaseFilter, setPhaseFilter] = useState<"all" | "mvp">("all");
  const [open, setOpen] = useState<string | null>(null);
  const L = (p: string) => lhref(p, locale);
  const fileBase = slugify(s.name || "project");

  const tabs: { id: Tab; icon: typeof Layers }[] = [
    { id: "overview", icon: Sparkles },
    { id: "plan", icon: ListChecks },
    { id: "pipeline", icon: Route },
    { id: "arch", icon: Layers },
    { id: "cost", icon: Wallet },
    { id: "versions", icon: GitPullRequest },
    { id: "turkey", icon: ShieldCheck },
    { id: "offer", icon: Receipt },
    { id: "video", icon: Clapperboard },
    { id: "social", icon: Megaphone },
  ];

  return (
    <div data-pm="project-space">
      <div role="tablist" aria-label="Project" className="flex flex-wrap gap-x-1 border-b border-ink-600 mb-6">
        {tabs.map(({ id, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`h-10 px-2.5 shrink-0 text-[13px] font-semibold flex items-center gap-1.5 border-b-2 -mb-px ${tab === id ? "border-lime text-white" : "border-transparent text-zinc-500 hover:text-zinc-200"}`}
          >
            <Icon className="w-3.5 h-3.5" aria-hidden /> {c.tabs[id]}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-[180px_minmax(0,1fr)] gap-4">
            <div className="rounded-2xl bg-ink-900 border border-ink-600 p-4 flex flex-col items-center justify-center">
              <div className="relative w-24 h-24">
                <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90" aria-hidden>
                  <circle cx="18" cy="18" r="16" stroke="#25252F" strokeWidth="3.5" fill="none" />
                  <circle cx="18" cy="18" r="16" stroke="#A3FF12" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeDasharray={`${(done / Math.max(1, plan.tasks.length)) * 100.5} 100.5`} />
                </svg>
                <span className="absolute inset-0 grid place-items-center text-[20px] font-black">{Math.round((done / Math.max(1, plan.tasks.length)) * 100)}%</span>
              </div>
              <div className="mt-2 text-[12px] text-zinc-400">{c.tasks(done, plan.tasks.length)}</div>
            </div>
            <div className="rounded-2xl bg-ink-900 border border-ink-600 p-4">
              <div className="text-[11px] text-zinc-500 font-semibold">{c.next}</div>
              {next ? (
                <>
                  <div className="mt-1 text-[16px] font-bold">
                    {next.n}. {next.title}
                  </div>
                  <p className="mt-1 text-[13px] text-zinc-400">{next.out}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <CopyButton text={taskPrompt(s, plan, next)} label={c.copyPrompt} done={c.copied} />
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(next.id);
                        setTab("pipeline");
                      }}
                      className="h-8 px-3 rounded-lg bg-white text-black text-[12px] font-bold"
                    >
                      {c.tabs.pipeline} →
                    </button>
                  </div>
                </>
              ) : (
                <p className="mt-1 text-[13px] text-zinc-400">{c.noNext}</p>
              )}
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              [c.mvpSolo, plan.soloDays.mvp],
              [c.mvpParallel, plan.criticalDays.mvp],
              [c.allTasks, plan.soloDays.all],
            ].map(([label, n]) => (
              <div key={String(label)} className="rounded-xl bg-ink-900 border border-ink-600 p-3">
                <div className="text-[11px] text-zinc-500">{label}</div>
                <div className="text-[18px] font-bold">{c.days(Number(n))}</div>
              </div>
            ))}
          </div>
          <p className="text-[12px] text-zinc-500">{c.estimateNote}</p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-ink-900 border border-ink-600 p-4">
              <h3 className="text-[13px] font-bold mb-2">{c.risks}</h3>
              <ul className="space-y-2">
                {plan.risks.map((r) => (
                  <li key={r.title} className="text-[12.5px]">
                    <span className="font-semibold text-zinc-200">{r.title}.</span> <span className="text-zinc-400">{r.mitigation}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-ink-900 border border-ink-600 p-4">
              <h3 className="text-[13px] font-bold mb-2">{c.recent}</h3>
              {Object.entries(statuses).filter(([, v]) => v.at).length === 0 ? (
                <p className="text-[12.5px] text-zinc-500">{c.noRecent}</p>
              ) : (
                <ul className="space-y-1.5">
                  {Object.entries(statuses)
                    .filter(([, v]) => v.at)
                    .sort((a, b) => String(b[1].at).localeCompare(String(a[1].at)))
                    .slice(0, 6)
                    .map(([id, v]) => (
                      <li key={id} className="text-[12.5px] flex items-center gap-2">
                        <span className={`px-1.5 py-0.5 rounded border text-[10.5px] ${STATUS_STYLE[v.status]}`}>{c.status[v.status]}</span>
                        <span className="truncate">{plan.tasks.find((x) => x.id === id)?.title ?? id}</span>
                        <span className="ml-auto text-[11px] text-zinc-500 shrink-0">{v.by === "agent" ? c.byAgent : c.byUser}</span>
                      </li>
                    ))}
                </ul>
              )}
              <p className="mt-3 text-[11px] text-zinc-500">{synced ? c.synced : c.localOnly}</p>
            </div>
          </div>
          <ChangePrompt s={s} c={c} />
        </div>
      )}

      {tab === "plan" && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            {(["all", "mvp"] as const).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={phaseFilter === p}
                onClick={() => setPhaseFilter(p)}
                className={`h-8 px-3 rounded-full border text-[12px] font-semibold ${phaseFilter === p ? "bg-white text-black border-white" : "bg-ink-800 border-ink-600 text-zinc-400"}`}
              >
                {p === "all" ? c.phaseAll : c.phase.mvp}
              </button>
            ))}
            <span className="ml-auto text-[11px] text-zinc-500">{c.days(phaseFilter === "mvp" ? plan.criticalDays.mvp : plan.criticalDays.all)}</span>
          </div>
          <ol className="space-y-2">
            {plan.tasks
              .filter((x) => phaseFilter === "all" || x.phase === "mvp")
              .map((x) => {
                const total = phaseFilter === "mvp" ? plan.criticalDays.mvp : plan.criticalDays.all;
                const st = statusOf(x.id);
                return (
                  <li key={x.id} className="rounded-xl bg-ink-900 border border-ink-600" data-task={x.id}>
                    <div className="p-3 grid sm:grid-cols-[minmax(0,1fr)_minmax(0,220px)_auto] gap-3 items-center">
                      <button type="button" onClick={() => setOpen(open === x.id ? null : x.id)} className="text-left min-w-0" aria-expanded={open === x.id}>
                        <div className="text-[13.5px] font-semibold truncate">
                          <span className="text-zinc-500 tabular-nums">{x.n}.</span> {x.title}
                          {x.phase === "v2" && <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-ink-700 text-zinc-400 align-middle">v2</span>}
                        </div>
                        <div className="text-[11.5px] text-zinc-500 truncate">
                          {x.stepTitle !== x.title && `${x.stepTitle} · `}{x.days[0]}–{x.days[1]} {locale === "en" ? "d" : "gün"}
                          {x.deps.length > 0 && ` · ${c.after} ${x.deps.map((d) => plan.tasks.find((y) => y.id === d)?.n).join(", ")}`}
                        </div>
                      </button>
                      <div className="hidden sm:block h-2 rounded-full bg-ink-700 relative" aria-hidden>
                        <div
                          className={`absolute top-0 h-2 rounded-full ${st === "done" ? "bg-lime" : x.phase === "v2" ? "bg-zinc-600" : "bg-violet"}`}
                          style={{ left: `${(x.start / Math.max(1, total)) * 100}%`, width: `${Math.max(2, ((x.end - x.start) / Math.max(1, total)) * 100)}%` }}
                        />
                      </div>
                      <select
                        aria-label={`${x.title}: ${c.status[st]}`}
                        value={st}
                        onChange={(e) => setStatus(x.id, e.target.value as TaskStatus)}
                        className={`h-8 px-2 rounded-lg border text-[12px] font-semibold ${STATUS_STYLE[st]}`}
                      >
                        {TASK_STATUSES.map((v) => (
                          <option key={v} value={v}>
                            {c.status[v]}
                          </option>
                        ))}
                      </select>
                    </div>
                    {open === x.id && (
                      <div className="px-3 pb-3 space-y-3">
                        {statuses[x.id]?.note && (
                          <p className="text-[12px] text-zinc-400">
                            {c.note}: {statuses[x.id]?.note}
                          </p>
                        )}
                        <Block title={c.taskPrompt} text={taskPrompt(s, plan, x)} c={c} />
                      </div>
                    )}
                  </li>
                );
              })}
          </ol>
          <p className="mt-3 text-[12px] text-zinc-500">{c.estimateNote}</p>
          <PlanExport s={s} plan={plan} statusOf={statusOf} locale={locale} fileBase={fileBase} />
        </div>
      )}

      {tab === "pipeline" && current && (
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-[12px] text-zinc-400">
            {c.pickTask}
            <select value={current.id} onChange={(e) => setSelected(e.target.value)} className="h-9 px-2 rounded-lg bg-ink-800 border border-ink-600 text-[13px] text-zinc-100 min-w-0 flex-1 max-w-[460px]">
              {plan.tasks.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.n}. {x.title} · {c.status[statusOf(x.id)]}
                </option>
              ))}
            </select>
          </label>
          <ol className="grid grid-cols-5 gap-1" aria-label={c.tabs.pipeline}>
            {c.stages.map((name, i) => {
              const st = statusOf(current.id);
              const reached = st === "done" ? 5 : st === "doing" ? 3 : 1;
              return (
                <li key={name} className={`rounded-lg border px-2 py-2 text-center text-[11.5px] font-semibold ${i < reached ? "border-lime/50 bg-lime/10 text-lime" : "border-ink-600 bg-ink-900 text-zinc-500"}`}>
                  {name}
                </li>
              );
            })}
          </ol>
          <div className="rounded-xl bg-ink-900 border border-ink-600 p-3 text-[12.5px] text-zinc-400 flex gap-2">
            <Bot className="w-4 h-4 text-violet shrink-0" aria-hidden />
            <span>
              {c.agentHint}{" "}
              <Link href={`${L("/developers")}#agent`} className="text-lime hover:underline">
                {c.agentSetup} →
              </Link>
            </span>
          </div>
          {c.stageBody.map((body, i) => (
            <section key={i} className="space-y-2">
              <h3 className="text-[13px] font-bold">
                {i + 1}. {c.stages[i]}
              </h3>
              <p className="text-[12.5px] text-zinc-400">{body}</p>
              {i === 1 && (
                <ul className="text-[12.5px] text-zinc-300 list-disc pl-5 space-y-1">
                  {current.acceptance.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              )}
              {i === 2 && (
                <>
                  <Block title={c.taskPrompt} text={taskPrompt(s, plan, current)} c={c} />
                  {statusOf(current.id) === "todo" && (
                    <button type="button" onClick={() => setStatus(current.id, "doing")} className="h-8 px-3 rounded-lg bg-violet text-white text-[12px] font-bold">
                      {c.status.doing}
                    </button>
                  )}
                </>
              )}
              {i === 3 && <Block title={c.verify} text={verifyPrompt(s, current)} c={c} />}
              {i === 4 && (
                <>
                  <Block title={c.pr} text={prTemplate(s, current)} c={c} />
                  {statusOf(current.id) !== "done" && (
                    <button type="button" onClick={() => setStatus(current.id, "done")} className="h-8 px-3 rounded-lg bg-lime text-black text-[12px] font-bold">
                      {c.status.done}
                    </button>
                  )}
                </>
              )}
            </section>
          ))}
        </div>
      )}

      {tab === "arch" && <Architecture s={s} c={c} />}
      {tab === "cost" && <Cost s={s} c={c} lang={s.lang} />}
      {tab === "versions" && <Versions projectId={projectId} versions={versions} c={c} locale={locale} />}
      {tab === "turkey" && <Turkey s={s} c={c} locale={locale} storeKey={`pm.tr.${projectId ?? "draft"}`} />}
      {tab === "offer" && <Offer s={s} plan={plan} c={c} locale={locale} fileBase={fileBase} />}
      {tab === "video" && <VideoPackView s={s} c={c} fileBase={fileBase} />}
      {tab === "social" && <SocialPackView s={s} c={c} locale={locale} fileBase={fileBase} />}
    </div>
  );
}

function ChangePrompt({ s, c }: { s: StudioState; c: (typeof COPY)["tr"] }) {
  const [req, setReq] = useState("");
  return (
    <div className="rounded-2xl bg-ink-900 border border-ink-600 p-4 space-y-2">
      <h3 className="text-[13px] font-bold">{c.changeTitle}</h3>
      <p className="text-[12px] text-zinc-500">{c.changeIntro}</p>
      <textarea value={req} onChange={(e) => setReq(e.target.value)} placeholder={c.changePlaceholder} rows={2} className="w-full p-3 rounded-lg bg-ink-950 border border-ink-600 text-[13px]" />
      {req.trim().length > 3 && <Block title={c.changeTitle} text={changePrompt(s, req)} c={c} />}
    </div>
  );
}

function Architecture({ s, c }: { s: StudioState; c: (typeof COPY)["tr"] }) {
  const layers = architectureOf(s);
  const code = architectureMermaid(s);
  return (
    <div className="space-y-4">
      <p className="text-[13px] text-zinc-400">{c.archIntro}</p>
      <div className="space-y-2">
        {layers.map((l) => (
          <div key={l.id} className="rounded-xl bg-ink-900 border border-ink-600 p-3 grid sm:grid-cols-[150px_minmax(0,1fr)] gap-2">
            <div className="text-[12px] font-bold text-lime">{l.title}</div>
            <div className="flex flex-wrap gap-2">
              {l.items.map((it) => (
                <span key={it.name} title={it.note} className="px-2.5 py-1 rounded-lg bg-ink-800 border border-ink-600 text-[12.5px]">
                  {it.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Block title={c.mermaid} text={code} c={c} />
    </div>
  );
}

function Cost({ s, c, lang }: { s: StudioState; c: (typeof COPY)["tr"]; lang: "TR" | "EN" }) {
  const est = costEstimate(s);
  if (!est.rows.length && !est.links.length) return <p className="text-[13px] text-zinc-400">{c.noRows}</p>;
  return (
    <div className="space-y-4">
      <p className="text-[12.5px] text-zinc-400">{c.costIntro(PRICES_CHECKED)}</p>
      <div className="rounded-xl border border-ink-600 overflow-x-auto">
        <table className="w-full text-left text-[12.5px]">
          <thead className="bg-ink-900 text-[11px] text-zinc-500">
            <tr>
              <th className="px-3 py-2">{c.service}</th>
              <th className="px-3 py-2">{c.free}</th>
              <th className="px-3 py-2">{c.paid}</th>
              <th className="px-3 py-2">{c.source}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-600">
            {est.rows.map((r) => (
              <tr key={r.service} className="align-top">
                <td className="px-3 py-2">
                  <div className="font-semibold">{r.service}</div>
                  <div className="text-[11px] text-zinc-500">{r.role[lang]}</div>
                </td>
                <td className="px-3 py-2 text-zinc-300">{r.free[lang]}</td>
                <td className="px-3 py-2 text-zinc-300">{r.paid[lang]}</td>
                <td className="px-3 py-2">
                  <a href={r.source} target="_blank" rel="noopener noreferrer" className="text-lime hover:underline break-all">
                    ↗
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[13px] font-semibold">{c.paidTotal(Math.round(est.paidTotal))}</p>
      {est.usageBased.length > 0 && (
        <p className="text-[12.5px] text-zinc-400">
          {c.usage} {est.usageBased.join(", ")}
        </p>
      )}
      {est.ai.length > 0 && (
        <div className="text-[12.5px] text-zinc-400">
          <div className="font-semibold text-zinc-300">{c.aiCost}</div>
          {est.ai.map((a) => (
            <div key={a.model}>
              {a.model}: ≈ ${a.per1000.toFixed(2)}
            </div>
          ))}
        </div>
      )}
      {est.links.length > 0 && (
        <div className="text-[12.5px] text-zinc-400">
          {c.unchecked}{" "}
          {est.links.map((l, i) => (
            <span key={l.service}>
              {i > 0 && ", "}
              <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-lime hover:underline">
                {l.service}
              </a>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Versions({ projectId, versions, c, locale }: { projectId: string | null; versions: VersionRow[]; c: (typeof COPY)["tr"]; locale: "tr" | "en" }) {
  const sorted = [...versions].sort((a, b) => a.version - b.version);
  const [a, setA] = useState<number | null>(sorted.length >= 2 ? sorted[sorted.length - 2].version : null);
  const [b, setB] = useState<number | null>(sorted.length >= 1 ? sorted[sorted.length - 1].version : null);
  const [diff, setDiff] = useState<ReturnType<typeof lineDiff> | null>(null);
  const [busy, setBusy] = useState(false);
  if (!projectId || sorted.length < 2) return <p className="text-[13px] text-zinc-400">{c.versionsNeed}</p>;
  const load = async (v: number) => {
    const r = await fetch(`/api/projects/${projectId}?version=${v}`, { cache: "no-store" });
    const j = (await r.json()) as { generation?: { output?: string } };
    return j.generation?.output ?? "";
  };
  const compare = async () => {
    if (a == null || b == null) return;
    setBusy(true);
    try {
      const [x, y] = await Promise.all([load(a), load(b)]);
      setDiff(lineDiff(x, y));
    } finally {
      setBusy(false);
    }
  };
  const fmt = (v: VersionRow) => `v${v.version} · ${new Date(v.created_at).toLocaleDateString(locale === "en" ? "en-US" : "tr-TR")}`;
  const changed = diff?.filter((d) => d.kind !== "same") ?? [];
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-zinc-400">{c.versionsIntro}</p>
      <div className="flex flex-wrap items-center gap-2">
        {[
          [a, setA],
          [b, setB],
        ].map(([val, set], i) => (
          <select key={i} value={String(val)} onChange={(e) => (set as (n: number) => void)(Number(e.target.value))} className="h-9 px-2 rounded-lg bg-ink-800 border border-ink-600 text-[13px]">
            {sorted.map((v) => (
              <option key={v.id} value={v.version}>
                {fmt(v)}
              </option>
            ))}
          </select>
        ))}
        <button type="button" onClick={compare} disabled={busy || a === b} className="h-9 px-3 rounded-lg bg-white text-black text-[12px] font-bold disabled:opacity-50">
          {busy ? c.loading : c.compare}
        </button>
      </div>
      {diff &&
        (changed.length === 0 ? (
          <p className="text-[13px] text-zinc-400">{c.same}</p>
        ) : (
          <div className="rounded-xl border border-ink-600 bg-ink-950 max-h-[520px] overflow-auto text-[12px] font-mono">
            {diff.map((d, i) =>
              d.kind === "same" ? null : (
                <div key={i} className={d.kind === "add" ? "px-3 bg-lime/10 text-lime whitespace-pre-wrap" : "px-3 bg-rose-500/10 text-rose-300 whitespace-pre-wrap line-through decoration-rose-500/40"}>
                  {d.kind === "add" ? "+ " : "− "}
                  {d.text || " "}
                </div>
              ),
            )}
            <div className="px-3 py-2 text-[11px] text-zinc-500 border-t border-ink-600">
              +{changed.filter((d) => d.kind === "add").length} {c.added} · −{changed.filter((d) => d.kind === "del").length} {c.removed}
            </div>
          </div>
        ))}
    </div>
  );
}

function Turkey({ s, c, locale, storeKey }: { s: StudioState; c: (typeof COPY)["tr"]; locale: "tr" | "en"; storeKey: string }) {
  const [ticks, setTicks] = useLocalJson<Record<string, boolean>>(storeKey, {});
  const items = TURKEY.filter((x) => !x.when || x.when(s));
  const n = items.filter((x) => ticks[x.id]).length;
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-zinc-400">{c.turkeyIntro}</p>
      <div className="text-[12px] text-zinc-500">
        {n}/{items.length}
      </div>
      <ul className="space-y-2">
        {items.map((x) => (
          <li key={x.id}>
            <label className="flex items-start gap-3 rounded-xl bg-ink-900 border border-ink-600 p-3 cursor-pointer">
              <input type="checkbox" checked={Boolean(ticks[x.id])} onChange={(e) => setTicks({ ...ticks, [x.id]: e.target.checked })} className="mt-0.5 w-4 h-4 accent-lime" />
              <span className="text-[13px]">{locale === "en" ? x.en : x.tr}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="text-[11.5px] text-zinc-500">{c.turkeyNote}</p>
    </div>
  );
}

function Offer({ s, plan, c, locale, fileBase }: { s: StudioState; plan: ReturnType<typeof buildPlan>; c: (typeof COPY)["tr"]; locale: "tr" | "en"; fileBase: string }) {
  const [client, setClient] = useState("");
  const [dayRate, setDayRate] = useState(locale === "en" ? 400 : 8000);
  const [currency, setCurrency] = useState(locale === "en" ? "USD" : "TL");
  const [buffer, setBuffer] = useState(1.3);
  const [phase, setPhase] = useState<"mvp" | "all">("mvp");
  const text = offerDraft(s, plan, { client, dayRate: Math.max(0, dayRate || 0), currency, buffer, phase });
  const input = "h-9 px-3 rounded-lg bg-ink-950 border border-ink-600 text-[13px]";
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-zinc-400">{c.offerIntro}</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-[11px] text-zinc-500">
          {c.client}
          <input className={input} value={client} onChange={(e) => setClient(e.target.value)} />
        </label>
        <div className="grid grid-cols-[minmax(0,1fr)_100px] gap-2">
          <label className="flex flex-col gap-1 text-[11px] text-zinc-500">
            {c.dayRate}
            <input className={input} type="number" min={0} value={dayRate} onChange={(e) => setDayRate(Number(e.target.value))} />
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-zinc-500">
            {c.currency}
            <input className={input} value={currency} onChange={(e) => setCurrency(e.target.value.slice(0, 6))} />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-[11px] text-zinc-500">
          {c.buffer}: ×{buffer.toFixed(1)}
          <input type="range" min={1} max={2} step={0.1} value={buffer} onChange={(e) => setBuffer(Number(e.target.value))} className="accent-lime" />
        </label>
        <div className="flex items-end gap-2">
          {(["mvp", "all"] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={phase === p}
              onClick={() => setPhase(p)}
              className={`h-9 px-3 rounded-lg border text-[12px] font-semibold ${phase === p ? "bg-white text-black border-white" : "bg-ink-800 border-ink-600 text-zinc-400"}`}
            >
              {p === "mvp" ? c.scopeMvp : c.scopeAll}
            </button>
          ))}
        </div>
      </div>
      <Block title={c.tabs.offer} text={text} c={c} />
      <button type="button" onClick={() => downloadText(`${fileBase}-teklif.md`, text, "text/markdown;charset=utf-8")} className="h-9 px-3 rounded-lg bg-ink-800 border border-ink-600 text-[12px] font-semibold flex items-center gap-1.5">
        <Download className="w-3.5 h-3.5" aria-hidden /> {c.download}
      </button>
    </div>
  );
}

function VideoPackView({ s, c, fileBase }: { s: StudioState; c: (typeof COPY)["tr"]; fileBase: string }) {
  const [duration, setDuration] = useState<VideoDuration>(30);
  const [aspect, setAspect] = useState<VideoAspect>("9:16");
  const [tone, setTone] = useState<VideoTone>("energetic");
  const [tool, setTool] = useState<VideoTool>("higgsfield");
  const pack = useMemo(() => videoPack(s, { duration, aspect, tone }), [s, duration, aspect, tone]);
  const pill = (on: boolean) => `h-8 px-3 rounded-lg text-[12px] font-semibold border ${on ? "bg-white text-black border-white" : "bg-ink-900 border-ink-600 text-zinc-300 hover:text-white"}`;
  const row = (label: string, children: React.ReactNode) => (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-16 text-[11px] uppercase tracking-wider text-zinc-500">{label}</span>
      {children}
    </div>
  );
  return (
    <div className="space-y-4" data-pm="video-pack">
      <p className="text-[13px] text-zinc-400">{c.videoIntro}</p>
      <div className="rounded-2xl bg-ink-900 border border-ink-600 p-4 space-y-2.5">
        {row(
          c.vDuration,
          ([15, 30, 60] as const).map((d) => (
            <button key={d} type="button" className={pill(duration === d)} onClick={() => setDuration(d)}>
              {d} {c.vSec}
            </button>
          )),
        )}
        {row(
          c.vAspect,
          (["9:16", "1:1", "16:9"] as const).map((a) => (
            <button key={a} type="button" className={pill(aspect === a)} onClick={() => setAspect(a)}>
              {c.vAspects[a]}
            </button>
          )),
        )}
        {row(
          c.vTone,
          (["energetic", "calm", "pro"] as const).map((x) => (
            <button key={x} type="button" className={pill(tone === x)} onClick={() => setTone(x)}>
              {c.vTones[x]}
            </button>
          )),
        )}
        {row(
          c.vTool,
          VIDEO_TOOLS.map((x) => (
            <button key={x.id} type="button" className={pill(tool === x.id)} onClick={() => setTool(x.id)}>
              {x.name}
            </button>
          )),
        )}
      </div>
      <Block title={c.vScript} text={pack.script} c={c} />
      <div className="space-y-3">
        {pack.scenes.map((sc) => (
          <div key={sc.n} className="rounded-2xl bg-ink-900 border border-ink-600 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold">
                {c.vScene} {sc.n} · {sc.beat}
              </span>
              <span className="text-[11px] text-zinc-500 tabular-nums">
                {sc.seconds} {c.vSec}
              </span>
            </div>
            <div className="text-[12px] text-zinc-400">
              <span className="text-zinc-500">{c.vVoice}:</span> {sc.voice}
              <br />
              <span className="text-zinc-500">{c.vOnScreen}:</span> {sc.onScreen}
            </div>
            <Block title={VIDEO_TOOLS.find((x) => x.id === tool)?.name ?? tool} text={sc.prompts[tool]} c={c} />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => downloadText(`${fileBase}-video-${duration}s.md`, pack.markdown)}
        className="h-10 px-4 rounded-xl bg-white text-black text-[13px] font-bold inline-flex items-center gap-2"
      >
        <Download className="w-4 h-4" aria-hidden /> {c.vDownload}
      </button>
      <HiggsfieldRun pack={pack} aspect={aspect} lang={s.lang === "EN" ? "EN" : "TR"} locale={c === COPY.en ? "en" : "tr"} fileBase={fileBase} c={c} />
    </div>
  );
}

const SOCIAL_COPY = {
  tr: {
    intro: "Lansman için hazır gönderiler: X, LinkedIn, Instagram ve TikTok, gün gün takvimle. Metni kopyala, dosya olarak indir ya da kendi aracına gönder. Saatler öneridir.",
    weeks: "Süre",
    week1: "1 hafta",
    week2: "2 hafta",
    start: "Başlangıç",
    platforms: "Kanallar",
    link: "Bağlantı",
    linkPh: "https://… (isteğe bağlı, gönderilere eklenir)",
    media: "Görsel",
    files: "Dosya olarak indir",
    sendTitle: "Kendi aracına gönder",
    sendNote: "Gönderim doğrudan senin tarayıcından yapılır; anahtarın ve gönderilerin bizim sunucumuza gelmez, saklanmaz.",
    ours: "Bizim aracımız",
    mentalistDesc: "Sosyal medya planlama ve otomasyon aracımız. Gönderiler taslak olarak düşer; sen onaylamadan hiçbir şey yayınlanmaz.",
    mentalistKeyHelp: "Mentalist'te Otomasyon bölümünden bir API anahtarı oluştur; izinler: accounts:read ve posts:write.",
    noAccount: "Mentalist hesabın yok mu?",
    openMentalist: "Mentalist'i aç",
    address: "Adres",
    apiKey: "API anahtarı",
    loadAccounts: "Hesapları getir",
    loading: "Yükleniyor…",
    noAccounts: "Bu anahtarla yayın yapılabilecek bağlı hesap bulunamadı. Mentalist'te önce kanallarını bağla.",
    otherPlatform: "Bu pakette olmayan kanal",
    mode: "Gönderim",
    modeDraft: "Taslak (önerilen)",
    modeScheduled: "Takvimdeki tarihlere planla",
    send: "Mentalist'e gönder",
    sending: "Gönderiliyor…",
    result: (s: number, d: number, k: number, f: number) => `${s} gönderi eklendi${d ? `, ${d} zaten vardı` : ""}${k ? `, ${k} gönderi seçili hesabı olmayan kanal için atlandı` : ""}${f ? `, ${f} hata` : ""}.`,
    keyError: "Anahtar geçersiz ya da gerekli izin yok (accounts:read, posts:write).",
    netError: "Mentalist'e ulaşılamadı. Adresi kontrol et.",
    mediaNote: "Instagram ve TikTok gönderisi görselsiz kabul edilmez: herkese açık bir görsel adresi gir (tüm gönderilere eklenir) ya da bu gönderileri Mentalist'te görsel ekleyerek tamamla. TikTok video isteyebilir.",
    mediaUrl: "Görsel adresi (https, isteğe bağlı)",
    webhookTitle: "Webhook (her araç)",
    webhookDesc: "Zapier, Make, n8n, Pipedream ya da kendi sunucun: webhook adresini yapıştır, paketin tamamı JSON olarak gider. Buffer, Hootsuite, Later gibi araçlara buradan ya da CSV ile bağlanabilirsin.",
    webhookPh: "https://hooks.zapier.com/…",
    webhookSend: "Webhook'a gönder",
    webhookDone: "İstek gönderildi. Aracının geçmişinden geldiğini kontrol et.",
    webhookError: "Gönderilemedi. Adres https ile başlamalı.",
    soon: "Yakında: StartHub ve diğer araçlara doğrudan bağlantı.",
  },
  en: {
    intro: "Ready-to-post launch copy for X, LinkedIn, Instagram and TikTok, day by day. Copy it, download it as a file or send it to your own tool. Times are suggestions.",
    weeks: "Length",
    week1: "1 week",
    week2: "2 weeks",
    start: "Start",
    platforms: "Channels",
    link: "Link",
    linkPh: "https://… (optional, added to the posts)",
    media: "Media",
    files: "Download as a file",
    sendTitle: "Send to your own tool",
    sendNote: "Sending happens straight from your browser; your key and posts never reach our server and are not stored.",
    ours: "Our own tool",
    mentalistDesc: "Our social media scheduling and automation tool. Posts arrive as drafts; nothing is published until you approve it.",
    mentalistKeyHelp: "Create an API key in Mentalist's Automation section with the accounts:read and posts:write permissions.",
    noAccount: "No Mentalist account?",
    openMentalist: "Open Mentalist",
    address: "Address",
    apiKey: "API key",
    loadAccounts: "Load accounts",
    loading: "Loading…",
    noAccounts: "No connected accounts that can publish were found for this key. Connect your channels in Mentalist first.",
    otherPlatform: "Channel not in this pack",
    mode: "Mode",
    modeDraft: "Drafts (recommended)",
    modeScheduled: "Schedule at the calendar dates",
    send: "Send to Mentalist",
    sending: "Sending…",
    result: (s: number, d: number, k: number, f: number) => `${s} posts added${d ? `, ${d} already existed` : ""}${k ? `, ${k} skipped (no account chosen for that channel)` : ""}${f ? `, ${f} failed` : ""}.`,
    keyError: "The key is invalid or lacks a permission (accounts:read, posts:write).",
    netError: "Couldn't reach Mentalist. Check the address.",
    mediaNote: "Instagram and TikTok posts are refused without media: enter a public image address (added to every post) or finish those posts in Mentalist by adding one. TikTok may need a video.",
    mediaUrl: "Image address (https, optional)",
    webhookTitle: "Webhook (any tool)",
    webhookDesc: "Zapier, Make, n8n, Pipedream or your own server: paste the webhook address and the whole pack goes as JSON. You can reach tools like Buffer, Hootsuite or Later this way or with the CSV.",
    webhookPh: "https://hooks.zapier.com/…",
    webhookSend: "Send to webhook",
    webhookDone: "Request sent. Check your tool's history to confirm it arrived.",
    webhookError: "Couldn't send. The address must start with https.",
    soon: "Coming soon: direct connections to StartHub and other tools.",
  },
};

function SocialPackView({ s, c, locale, fileBase }: { s: StudioState; c: (typeof COPY)["tr"]; locale: "tr" | "en"; fileBase: string }) {
  const t = SOCIAL_COPY[locale];
  const tomorrow = useMemo(() => {
    const d = todayIn("Europe/Istanbul");
    const [y, m, dd] = d.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, dd + 1)).toISOString().slice(0, 10);
  }, []);
  const [weeks, setWeeks] = useState<1 | 2>(2);
  const [start, setStart] = useState(tomorrow);
  const [platforms, setPlatforms] = useState<SocialPlatform[]>(SOCIAL_PLATFORMS.map((p) => p.id));
  const [link, setLink] = useState("");
  const pack = useMemo(() => socialPack(s, { weeks, start: /^\d{4}-\d{2}-\d{2}$/.test(start) ? start : tomorrow, platforms, link }), [s, weeks, start, platforms, link, tomorrow]);
  const days = useMemo(() => [...new Set(pack.posts.map((p) => p.day))], [pack]);

  // Mentalist
  const [mBase, setMBase] = useState(MENTALIST_DEFAULT_URL);
  const [mKey, setMKey] = useState("");
  const [accounts, setAccounts] = useState<MentalistAccount[] | null>(null);
  const [chosen, setChosen] = useState<number[]>([]);
  const [mode, setMode] = useState<"draft" | "scheduled">("draft");
  const [mediaUrl, setMediaUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  // Webhook
  const [hook, setHook] = useState("");
  const [hookMsg, setHookMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const pill = (on: boolean) => `h-8 px-3 rounded-lg text-[12px] font-semibold border ${on ? "bg-white text-black border-white" : "bg-ink-900 border-ink-600 text-zinc-300 hover:text-white"}`;
  const input = "h-9 w-full rounded-lg bg-ink-950 border border-ink-600 px-3 text-[13px] text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-400";
  const pname = (p: SocialPlatform) => SOCIAL_PLATFORMS.find((x) => x.id === p)?.name ?? p;

  const loadAccounts = async () => {
    const base = normalizeBase(mBase);
    if (!base || !mKey.trim()) return;
    setBusy(true);
    setMsg(null);
    try {
      const list = await mentalistAccounts(base, mKey.trim());
      setAccounts(list);
      setChosen(list.filter((a) => platformOf(a.provider_key) && platforms.includes(platformOf(a.provider_key)!)).map((a) => a.id));
      if (!list.length) setMsg({ ok: false, text: t.noAccounts });
    } catch (e) {
      const st = (e as { status?: number }).status;
      setMsg({ ok: false, text: st === 401 || st === 403 ? t.keyError : t.netError });
      setAccounts(null);
    } finally {
      setBusy(false);
    }
  };

  const send = async () => {
    const base = normalizeBase(mBase);
    if (!base || !accounts) return;
    const by: Partial<Record<SocialPlatform, number[]>> = {};
    for (const a of accounts) {
      const p = platformOf(a.provider_key);
      if (p && chosen.includes(a.id)) (by[p] ??= []).push(a.id);
    }
    setBusy(true);
    setMsg(null);
    try {
      const r = await sendToMentalist(base, mKey.trim(), pack.posts, by, { mode, ref: `${fileBase}-${pack.posts[0]?.date ?? start}`, mediaUrl: /^https:\/\/\S+$/.test(mediaUrl.trim()) ? mediaUrl.trim() : undefined });
      const first = r.failed[0]?.message;
      setMsg({ ok: !r.failed.length, text: t.result(r.sent, r.duplicates, r.skipped, r.failed.length) + (first ? ` (${first})` : "") });
    } catch {
      setMsg({ ok: false, text: t.netError });
    } finally {
      setBusy(false);
    }
  };

  const sendHook = async () => {
    setHookMsg(null);
    try {
      await sendToWebhook(hook.trim(), { source: "prompter.monster", type: "social_pack", project: { name: s.name, pitch: s.pitch }, title: pack.title, posts: pack.posts });
      setHookMsg({ ok: true, text: t.webhookDone });
    } catch {
      setHookMsg({ ok: false, text: t.webhookError });
    }
  };

  return (
    <div className="space-y-4" data-pm="social-pack">
      <p className="text-[13px] text-zinc-400">{t.intro}</p>
      <div className="rounded-2xl bg-ink-900 border border-ink-600 p-4 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-20 text-[11px] uppercase tracking-wider text-zinc-500">{t.weeks}</span>
          <button type="button" className={pill(weeks === 1)} onClick={() => setWeeks(1)}>{t.week1}</button>
          <button type="button" className={pill(weeks === 2)} onClick={() => setWeeks(2)}>{t.week2}</button>
          <span className="ml-3 text-[11px] uppercase tracking-wider text-zinc-500">{t.start}</span>
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="h-8 rounded-lg bg-ink-950 border border-ink-600 px-2 text-[12px] text-white [color-scheme:dark]" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-20 text-[11px] uppercase tracking-wider text-zinc-500">{t.platforms}</span>
          {SOCIAL_PLATFORMS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={platforms.includes(p.id)}
              className={pill(platforms.includes(p.id))}
              onClick={() => setPlatforms((cur) => (cur.includes(p.id) ? (cur.length > 1 ? cur.filter((x) => x !== p.id) : cur) : [...cur, p.id]))}
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-20 text-[11px] uppercase tracking-wider text-zinc-500">{t.link}</span>
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder={t.linkPh} className={`${input} max-w-md`} />
        </div>
      </div>

      <div className="space-y-3">
        {days.map((d) => {
          const ps = pack.posts.filter((p) => p.day === d);
          return (
            <div key={d} className="rounded-2xl bg-ink-900 border border-ink-600 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold">{ps[0].angleLabel}</span>
                <span className="text-[11px] text-zinc-500 tabular-nums">{ps[0].date}</span>
              </div>
              {ps.map((p) => (
                <div key={p.id} className="space-y-1">
                  <Block title={`${pname(p.platform)} · ${p.time}`} text={p.text} c={c} />
                  <p className="text-[11px] text-zinc-500 px-1">
                    <span className="text-zinc-400">{t.media}:</span> {p.media}
                  </p>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12px] text-zinc-400 mr-1">{t.files}:</span>
        <button type="button" className="h-9 px-3 rounded-lg bg-ink-800 border border-ink-600 text-[12px] font-semibold inline-flex items-center gap-1.5" onClick={() => downloadText(`${fileBase}-sosyal.csv`, "\ufeff" + pack.csv, "text/csv;charset=utf-8")}>
          <Download className="w-3.5 h-3.5" aria-hidden /> CSV
        </button>
        <button type="button" className="h-9 px-3 rounded-lg bg-ink-800 border border-ink-600 text-[12px] font-semibold inline-flex items-center gap-1.5" onClick={() => downloadText(`${fileBase}-sosyal.json`, JSON.stringify({ title: pack.title, posts: pack.posts }, null, 2), "application/json")}>
          <Download className="w-3.5 h-3.5" aria-hidden /> JSON
        </button>
        <button type="button" className="h-9 px-3 rounded-lg bg-ink-800 border border-ink-600 text-[12px] font-semibold inline-flex items-center gap-1.5" onClick={() => downloadText(`${fileBase}-sosyal.md`, pack.markdown, "text/markdown;charset=utf-8")}>
          <Download className="w-3.5 h-3.5" aria-hidden /> Markdown
        </button>
      </div>

      <div className="rounded-2xl bg-ink-900 border border-ink-600 p-4 space-y-4" data-pm="social-send">
        <div>
          <h3 className="text-[14px] font-bold">{t.sendTitle}</h3>
          <p className="text-[12px] text-zinc-500 mt-0.5">{t.sendNote}</p>
        </div>

        <div className="rounded-xl border border-lime-400/40 bg-lime-400/[0.04] p-3 space-y-2.5" data-pm="send-mentalist">
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-bold">Mentalist</span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-lime-400 text-black">{t.ours}</span>
          </div>
          <p className="text-[12px] text-zinc-400">{t.mentalistDesc}</p>
          <div className="grid sm:grid-cols-2 gap-2">
            <label className="text-[11px] text-zinc-500 space-y-1">
              <span>{t.address}</span>
              <input value={mBase} onChange={(e) => setMBase(e.target.value)} className={input} />
            </label>
            <label className="text-[11px] text-zinc-500 space-y-1">
              <span>{t.apiKey}</span>
              <input type="password" autoComplete="off" value={mKey} onChange={(e) => setMKey(e.target.value)} className={input} />
            </label>
          </div>
          <p className="text-[11px] text-zinc-500">
            {t.mentalistKeyHelp} {t.noAccount}{" "}
            <a href={normalizeBase(mBase) ?? MENTALIST_DEFAULT_URL} target="_blank" rel="noopener noreferrer" className="text-lime-300 underline">{t.openMentalist}</a>
          </p>
          <button type="button" disabled={busy || !mKey.trim() || !normalizeBase(mBase)} onClick={() => void loadAccounts()} className="h-9 px-3 rounded-lg bg-ink-800 border border-ink-600 text-[12px] font-semibold disabled:opacity-40">
            {busy && !accounts ? t.loading : t.loadAccounts}
          </button>

          {accounts && accounts.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {accounts.map((a) => {
                  const p = platformOf(a.provider_key);
                  const usable = !!p && platforms.includes(p);
                  const on = chosen.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      disabled={!usable}
                      aria-pressed={on}
                      title={usable ? a.provider_key : t.otherPlatform}
                      onClick={() => setChosen((cur) => (cur.includes(a.id) ? cur.filter((x) => x !== a.id) : [...cur, a.id]))}
                      className={`${pill(on && usable)} disabled:opacity-40`}
                    >
                      {(p ? pname(p) : a.provider_key) + " · " + (a.display_name || a.username)}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] uppercase tracking-wider text-zinc-500">{t.mode}</span>
                <button type="button" className={pill(mode === "draft")} onClick={() => setMode("draft")}>{t.modeDraft}</button>
                <button type="button" className={pill(mode === "scheduled")} onClick={() => setMode("scheduled")}>{t.modeScheduled}</button>
              </div>
              {(platforms.includes("instagram") || platforms.includes("tiktok")) && <p className="text-[11px] text-zinc-500">{t.mediaNote}</p>}
              <label className="block text-[11px] text-zinc-500 space-y-1 max-w-md">
                <span>{t.mediaUrl}</span>
                <input value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} placeholder="https://…/gorsel.jpg" className={input} />
              </label>
              <button type="button" disabled={busy || !chosen.length} onClick={() => void send()} className="h-10 px-4 rounded-xl bg-lime-400 text-black text-[13px] font-bold disabled:opacity-40">
                {busy ? t.sending : t.send}
              </button>
            </div>
          )}
          {msg && <p className={`text-[12px] ${msg.ok ? "text-lime-300" : "text-amber-300"}`} role="status">{msg.text}</p>}
        </div>

        <div className="rounded-xl border border-ink-600 p-3 space-y-2" data-pm="send-webhook">
          <span className="text-[14px] font-bold">{t.webhookTitle}</span>
          <p className="text-[12px] text-zinc-400">{t.webhookDesc}</p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input value={hook} onChange={(e) => setHook(e.target.value)} placeholder={t.webhookPh} className={input} />
            <button type="button" disabled={!hook.trim()} onClick={() => void sendHook()} className="h-9 px-3 shrink-0 rounded-lg bg-white text-black text-[12px] font-bold disabled:opacity-40">{t.webhookSend}</button>
          </div>
          {hookMsg && <p className={`text-[12px] ${hookMsg.ok ? "text-lime-300" : "text-amber-300"}`} role="status">{hookMsg.text}</p>}
        </div>
        <p className="text-[11px] text-zinc-500">{t.soon}</p>
      </div>
    </div>
  );
}

const PLAN_EXPORT_COPY = {
  tr: {
    title: "Planı kendi aracına aktar",
    intro: "Görevleri tarihleriyle birlikte dışa aktar. Jira, Asana, ClickUp, monday.com gibi araçlar CSV içe aktarır (sütunları içe aktarma ekranında eşleştirirsin). Kontrol listesi Notion'a ya da GitHub'a yapıştırınca her görev bir yapılacak olur.",
    start: "Başlangıç",
    onlyMvp: "Yalnızca MVP",
    checklist: "Kontrol listesi (.md)",
    copyChecklist: "Kontrol listesini kopyala",
    webhook: "Webhook (her araç)",
    webhookDesc: "Zapier, Make, n8n ya da kendi sunucun: planın tamamı tek istekte JSON olarak gider; oradan her araçta görev açabilirsin.",
    send: "Gönder",
    done: "İstek gönderildi. Aracının geçmişinden geldiğini kontrol et.",
    error: "Gönderilemedi. Adres https ile başlamalı.",
    soon: "Yakında: StartHub'a doğrudan aktarma.",
  },
  en: {
    title: "Send the plan to your own tool",
    intro: "Export the tasks with dates. Tools such as Jira, Asana, ClickUp and monday.com import CSV (you match the columns on their import screen). The checklist turns into one to-do per task when pasted into Notion or GitHub.",
    start: "Start",
    onlyMvp: "MVP only",
    checklist: "Checklist (.md)",
    copyChecklist: "Copy checklist",
    webhook: "Webhook (any tool)",
    webhookDesc: "Zapier, Make, n8n or your own server: the whole plan goes as JSON in one request, and you can open tasks in any tool from there.",
    send: "Send",
    done: "Request sent. Check your tool's history to confirm it arrived.",
    error: "Couldn't send. The address must start with https.",
    soon: "Coming soon: direct export to StartHub.",
  },
};

function PlanExport({ s, plan, statusOf, locale, fileBase }: { s: StudioState; plan: ReturnType<typeof buildPlan>; statusOf: (id: string) => TaskStatus; locale: "tr" | "en"; fileBase: string }) {
  const t = PLAN_EXPORT_COPY[locale];
  const next = useMemo(() => addWorkdays(todayIn("Europe/Istanbul"), 1), []);
  const [start, setStart] = useState(next);
  const [mvp, setMvp] = useState(false);
  const [hook, setHook] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const safeStart = /^\d{4}-\d{2}-\d{2}$/.test(start) ? start : next;
  const rows = planRows(s, plan, statusOf, safeStart, mvp);
  const lang = s.lang === "EN" ? "EN" : "TR";
  const btn = "h-9 px-3 rounded-lg bg-ink-800 border border-ink-600 text-[12px] font-semibold inline-flex items-center gap-1.5";
  const checklist = () => planChecklist(s, rows);
  return (
    <div className="mt-5 rounded-2xl bg-ink-900 border border-ink-600 p-4 space-y-3" data-pm="plan-export">
      <div>
        <h3 className="text-[14px] font-bold">{t.title}</h3>
        <p className="text-[12px] text-zinc-500 mt-0.5">{t.intro}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] uppercase tracking-wider text-zinc-500">{t.start}</span>
        <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="h-8 rounded-lg bg-ink-950 border border-ink-600 px-2 text-[12px] text-white [color-scheme:dark]" />
        <label className="ml-2 inline-flex items-center gap-1.5 text-[12px] text-zinc-400">
          <input type="checkbox" checked={mvp} onChange={(e) => setMvp(e.target.checked)} /> {t.onlyMvp}
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => downloadText(`${fileBase}-plan.csv`, "\ufeff" + planCsv(rows, lang), "text/csv;charset=utf-8")}>
          <Download className="w-3.5 h-3.5" aria-hidden /> CSV
        </button>
        <button type="button" className={btn} onClick={() => downloadText(`${fileBase}-plan.md`, checklist(), "text/markdown;charset=utf-8")}>
          <Download className="w-3.5 h-3.5" aria-hidden /> {t.checklist}
        </button>
        <button type="button" className={btn} onClick={() => downloadText(`${fileBase}-plan.json`, JSON.stringify({ project: s.name, start: safeStart, tasks: rows }, null, 2), "application/json")}>
          <Download className="w-3.5 h-3.5" aria-hidden /> JSON
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => {
            void navigator.clipboard.writeText(checklist()).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            });
          }}
        >
          {copied ? <Check className="w-3.5 h-3.5" aria-hidden /> : <ClipboardCopy className="w-3.5 h-3.5" aria-hidden />} {t.copyChecklist}
        </button>
      </div>
      <div className="rounded-xl border border-ink-600 p-3 space-y-2" data-pm="plan-webhook">
        <span className="text-[13px] font-bold">{t.webhook}</span>
        <p className="text-[12px] text-zinc-400">{t.webhookDesc}</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input value={hook} onChange={(e) => setHook(e.target.value)} placeholder="https://hooks.zapier.com/…" className="h-9 w-full rounded-lg bg-ink-950 border border-ink-600 px-3 text-[13px] text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-400" />
          <button
            type="button"
            disabled={!hook.trim()}
            className="h-9 px-3 shrink-0 rounded-lg bg-white text-black text-[12px] font-bold disabled:opacity-40"
            onClick={() => {
              setMsg(null);
              sendToWebhook(hook.trim(), { source: "prompter.monster", type: "project_plan", project: { name: s.name, pitch: s.pitch }, start: safeStart, tasks: rows })
                .then(() => setMsg({ ok: true, text: t.done }))
                .catch(() => setMsg({ ok: false, text: t.error }));
            }}
          >
            {t.send}
          </button>
        </div>
        {msg && <p className={`text-[12px] ${msg.ok ? "text-lime-300" : "text-amber-300"}`} role="status">{msg.text}</p>}
      </div>
      <p className="text-[11px] text-zinc-500">{t.soon}</p>
    </div>
  );
}

const HF_COPY = {
  tr: {
    title: "Higgsfield ile üret (kendi anahtarınla)",
    intro: "Higgsfield'ın API anahtarı tarayıcıya açık değil, yalnızca sunucu ya da bilgisayar tarafında kullanılabiliyor. Anahtarın bizim sunucumuzdan geçmesin diye üretim senin bilgisayarında çalışır: tek bir dosya indirirsin, tüm sahneleri sırayla üretip MP4 olarak kaydeder. Ücret Higgsfield bakiyenden düşer; bize bir şey ödemezsin, biz anahtarını hiç görmeyiz.",
    download: "Üretim dosyasını indir (.mjs)",
    steps: [
      "Higgsfield Console'da (console.higgsfield.ai) bir API anahtarı oluştur; anahtar kimliği (ID) ve gizli anahtar (secret) verir.",
      "Bilgisayarında Node.js 18 ya da üstü olsun (nodejs.org).",
      "İndirdiğin dosyanın olduğu klasörde aşağıdaki komutu çalıştır. Sahne sayısını ve süreyi gösterip onay ister; onay vermeden hiçbir istek gitmez.",
    ],
    mac: "macOS / Linux",
    win: "Windows (PowerShell)",
    flags: "İsteğe bağlı: --resolution=1080p, --audio (ses üret), --model=<başka Higgsfield uç noktası>. Varsayılan model Seedance 2.0, 720p, sessiz.",
    manual: "Elle üretmek istersen yukarıdaki sahne promptlarını Higgsfield'a tek tek yapıştırabilirsin.",
  },
  en: {
    title: "Generate with Higgsfield (your own key)",
    intro: "Higgsfield's API key isn't open to browsers; it can only be used server-side or on a computer. So your key never passes through our server, generation runs on your own computer: download one file and it generates every scene in order and saves them as MP4. It's charged to your Higgsfield balance; you pay us nothing and we never see your key.",
    download: "Download the generation file (.mjs)",
    steps: [
      "Create an API key in Higgsfield Console (console.higgsfield.ai); you get a key ID and a secret.",
      "Have Node.js 18 or newer on your computer (nodejs.org).",
      "Run the command below in the folder with the downloaded file. It shows the scene count and length and asks you to confirm; nothing is sent before you do.",
    ],
    mac: "macOS / Linux",
    win: "Windows (PowerShell)",
    flags: "Optional: --resolution=1080p, --audio (generate sound), --model=<another Higgsfield endpoint>. Default model Seedance 2.0, 720p, silent.",
    manual: "To do it by hand, paste the scene prompts above into Higgsfield one by one.",
  },
};

function HiggsfieldRun({ pack, aspect, lang, locale, fileBase, c }: { pack: ReturnType<typeof videoPack>; aspect: VideoAspect; lang: "TR" | "EN"; locale: "tr" | "en"; fileBase: string; c: (typeof COPY)["tr"] }) {
  const t = HF_COPY[locale];
  const file = `${fileBase}-higgsfield.mjs`;
  const mac = `HF_API_KEY_ID=... HF_API_KEY_SECRET=... node ${file}`;
  const win = `$env:HF_API_KEY_ID="..."; $env:HF_API_KEY_SECRET="..."; node ${file}`;
  return (
    <div className="rounded-2xl bg-ink-900 border border-ink-600 p-4 space-y-3" data-pm="higgsfield-run">
      <div>
        <h3 className="text-[14px] font-bold">{t.title}</h3>
        <p className="text-[12px] text-zinc-400 mt-1">{t.intro}</p>
      </div>
      <button
        type="button"
        onClick={() => downloadText(file, higgsfieldScript(pack, { slug: fileBase, aspect, lang }), "text/javascript;charset=utf-8")}
        className="h-10 px-4 rounded-xl bg-lime-400 text-black text-[13px] font-bold inline-flex items-center gap-2"
      >
        <Download className="w-4 h-4" aria-hidden /> {t.download}
      </button>
      <ol className="list-decimal pl-5 space-y-1 text-[12px] text-zinc-400">
        {t.steps.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ol>
      <Block title={t.mac} text={mac} c={c} />
      <Block title={t.win} text={win} c={c} />
      <p className="text-[11px] text-zinc-500">{t.flags}</p>
      <p className="text-[11px] text-zinc-500">{t.manual}</p>
    </div>
  );
}
