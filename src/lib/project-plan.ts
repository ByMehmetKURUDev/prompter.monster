/**
 * Project plan (Faz C, 16 Dec 2026): the roadmap broken into tasks with dependencies, MVP / v2 phases, estimate
 * ranges, acceptance criteria, risks, and for every task a ready prompt for the user's own AI or agent.
 * Deterministic like the prompt engine: no AI, the same project always gives the same plan.
 */
import { EXPERTS, PAYMENTS } from "./data";
import { criteriaFor, familyOf, hasAi, hasAuth, hasBilling, roadmapFor, stackLines, type RoadmapStep, type StepId } from "./prompt-kb";
import { activeTeamRules, projectTypeName } from "./prompt-shared";
import type { StudioState } from "./types";

export type Phase = "mvp" | "v2";
export type TaskStatus = "todo" | "doing" | "done" | "blocked";
export const TASK_STATUSES: TaskStatus[] = ["todo", "doing", "done", "blocked"];

export interface PlanTask {
  /** Stable within a project: "<step>" or "core:<feature slug>". The agent and the status table use it. */
  id: string;
  n: number;
  step: StepId;
  stepTitle: string;
  title: string;
  /** What exists when the task is finished. */
  out: string;
  phase: Phase;
  deps: string[];
  /** Estimate range in working days for one developer working with an AI coding tool. */
  days: [number, number];
  experts: string[];
  features: string[];
  acceptance: string[];
  /** Earliest start / end (days from the start, midpoint estimates, unlimited parallel work). */
  start: number;
  end: number;
}

export interface PlanRisk {
  title: string;
  mitigation: string;
}

export interface ProjectPlan {
  tasks: PlanTask[];
  risks: PlanRisk[];
  /** Sum of the midpoint estimates (one person, one task at a time). */
  soloDays: { mvp: number; all: number };
  /** Length of the longest dependency chain (as many people as there are parallel tasks). */
  criticalDays: { mvp: number; all: number };
}

const mid = (d: [number, number]) => (d[0] + d[1]) / 2;
const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "item";

/** Features that usually take longer than a typical CRUD screen. */
const HEAVY = /realtime|chat|collab|marketplace|video|stream|map|geo|offline|sync|multi-tenan|payout|escrow|booking|calendar|editor|builder|workflow|search|recommend|analytics|dashboard|import|export|notification|push|ocr|voice/i;

const STEP_DAYS: Record<StepId, [number, number]> = {
  prd: [1, 2],
  design: [2, 4],
  data: [1, 3],
  auth: [2, 4],
  core: [1, 3],
  ai: [2, 5],
  measure: [1, 2],
  launch: [1, 3],
};

const T = (s: StudioState, tr: string, en: string) => (s.lang === "TR" ? tr : en);

/** Core features that belong to the MVP: the first 60 % in the order the user picked them (at least 3). */
function mvpCount(n: number): number {
  return Math.min(n, Math.max(3, Math.ceil(n * 0.6)));
}

export function buildPlan(s: StudioState): ProjectPlan {
  const steps = roadmapFor(s);
  const tasks: Omit<PlanTask, "n" | "start" | "end">[] = [];
  const has = (id: StepId) => steps.some((x) => x.id === id);
  const stepTitle = (st: RoadmapStep) => st.title;

  const coreFeatures = s.features.filter((f) => !steps.some((st) => st.id !== "core" && st.features.includes(f)));
  const mvpN = mvpCount(coreFeatures.length);
  const coreIds: string[] = [];
  const mvpCoreIds: string[] = [];

  for (const st of steps) {
    const base = { step: st.id, stepTitle: stepTitle(st), experts: st.experts };
    const before = (ids: StepId[]) => ids.filter(has);
    if (st.id === "core") {
      if (!coreFeatures.length) {
        tasks.push({ ...base, id: "core", title: st.title, out: st.out, phase: "mvp", deps: before(["data", "auth", "design"]), days: [3, 6], features: [], acceptance: [st.out] });
        coreIds.push("core");
        mvpCoreIds.push("core");
        continue;
      }
      const used = new Set<string>();
      coreFeatures.forEach((f, i) => {
        let id = `core:${slug(f)}`;
        while (used.has(id)) id += "-2";
        used.add(id);
        const phase: Phase = i < mvpN ? "mvp" : "v2";
        const crit = criteriaFor(f, s.lang);
        tasks.push({
          ...base,
          id,
          title: f,
          out: crit || T(s, `${f} çalışır ve kabul kriterini karşılar.`, `${f} works and meets its acceptance criterion.`),
          phase,
          deps: before(["data", "auth", "design"]),
          days: HEAVY.test(f) ? [2, 5] : [1, 3],
          features: [f],
          acceptance: crit
            ? [crit]
            : [T(s, "Mutlu yol, hata durumu ve yetkisiz erişim için ölçülebilir bir kabul kriteri yaz ve onayla.", "Write and agree a measurable criterion for the happy path, the error case and unauthorized access.")],
        });
        coreIds.push(id);
        if (phase === "mvp") mvpCoreIds.push(id);
      });
      continue;
    }
    const deps: Record<StepId, string[]> = {
      prd: [],
      design: before(["prd"]),
      data: before(["prd"]),
      auth: before(["data"]),
      core: [],
      ai: [...before(["data"]), ...mvpCoreIds.slice(0, 1)],
      measure: mvpCoreIds,
      launch: [], // filled below: everything in the MVP
    };
    let days = STEP_DAYS[st.id];
    if (st.id === "auth" && hasAuth(s) && hasBilling(s)) days = [3, 6];
    if (st.id === "ai" && st.features.length > 1) days = [3, 7];
    const acceptance = [st.out, ...st.features.map((f) => criteriaFor(f, s.lang)).filter(Boolean)];
    tasks.push({ ...base, id: st.id, title: st.title, out: st.out, phase: "mvp", deps: deps[st.id], days, features: st.features, acceptance });
  }

  // Launch waits for every MVP task.
  const launch = tasks.find((x) => x.id === "launch");
  if (launch) launch.deps = tasks.filter((x) => x.phase === "mvp" && x.id !== "launch").map((x) => x.id);
  // v2 work starts after the launch.
  for (const x of tasks) if (x.phase === "v2" && launch) x.deps = ["launch"];

  // Earliest start / end with midpoint durations (tasks are already in dependency order, except v2 after launch).
  const order = [...tasks.filter((x) => x.phase === "mvp"), ...tasks.filter((x) => x.phase === "v2")];
  const end = new Map<string, number>();
  const timed: PlanTask[] = order.map((x, i) => {
    const start = Math.max(0, ...x.deps.map((d) => end.get(d) ?? 0));
    const e = start + mid(x.days);
    end.set(x.id, e);
    return { ...x, n: i + 1, start, end: e };
  });

  const sum = (xs: PlanTask[]) => xs.reduce((a, x) => a + mid(x.days), 0);
  const mvp = timed.filter((x) => x.phase === "mvp");
  return {
    tasks: timed,
    risks: risksFor(s),
    soloDays: { mvp: sum(mvp), all: sum(timed) },
    criticalDays: { mvp: Math.max(0, ...mvp.map((x) => x.end)), all: Math.max(0, ...timed.map((x) => x.end)) },
  };
}

export function risksFor(s: StudioState): PlanRisk[] {
  const R = (trT: string, trM: string, enT: string, enM: string): PlanRisk => (s.lang === "TR" ? { title: trT, mitigation: trM } : { title: enT, mitigation: enM });
  const out: PlanRisk[] = [];
  const fam = familyOf(s);
  out.push(
    R(
      "Kapsamın büyümesi",
      "MVP listesi dışındaki her istek v2'ye yazılır; MVP bitmeden v2 görevine başlanmaz.",
      "Scope creep",
      "Every request outside the MVP list goes to v2; no v2 task starts before the MVP ships.",
    ),
  );
  if (hasBilling(s)) {
    out.push(
      R(
        "Ödeme ve webhook hataları",
        "Webhook'lar imza doğrulamalı ve tekrar gelse de bir kez işlenmeli (idempotent); yayından önce test modunda iade ve iptal dahil uçtan uca denenmeli.",
        "Payment and webhook errors",
        "Webhooks are signature-verified and processed once even when redelivered (idempotent); test refunds and cancellations end to end in test mode before launch.",
      ),
    );
  }
  if (s.payments.some((p) => PAYMENTS.find((x) => x.id === p)?.tr)) {
    out.push(
      R(
        "Türk ödeme sağlayıcısı onay süresi",
        "iyzico / PayTR üye işyeri başvurusu ve evrak onayı günler sürebilir; başvuruyu tasarım adımında başlat.",
        "Turkish payment provider approval time",
        "The iyzico / PayTR merchant application and document review can take days; start it during the design step.",
      ),
    );
  }
  if (hasAuth(s)) {
    out.push(
      R(
        "Yetki açıkları",
        "Her veri erişimi sunucuda (ya da RLS ile) kullanıcıya göre süzülmeli; başka kullanıcının kaydına erişim için ayrı test yazılmalı.",
        "Authorization gaps",
        "Every data access is filtered by user on the server (or with RLS); write a separate test for accessing another user's record.",
      ),
    );
  }
  if (hasAi(s)) {
    out.push(
      R(
        "AI maliyeti ve kötüye kullanım",
        "Kullanıcı başına günlük sınır, maliyet kaydı ve istem enjeksiyonuna karşı sistem talimatı ile girdi ayrımı.",
        "AI cost and abuse",
        "A per-user daily cap, cost logging, and separating system instructions from user input against prompt injection.",
      ),
    );
  }
  if (s.compliance.includes("KVKK/GDPR")) {
    out.push(
      R(
        "KVKK / GDPR uyumu",
        "Aydınlatma metni, açık rıza (gerekiyorsa), veri indirme ve silme yolu, veri işleyenler listesi; kişisel veriyi loglara yazma.",
        "KVKK / GDPR compliance",
        "Privacy notice, explicit consent where required, data export and deletion, a list of processors; keep personal data out of logs.",
      ),
    );
  }
  if (s.compliance.includes("E-Fatura")) {
    out.push(
      R(
        "e-Fatura / e-Arşiv entegrasyonu",
        "Özel entegratör seçimi ve test ortamı erkenden; fatura kesimi ödeme onayından sonra kuyruğa alınmalı.",
        "e-Invoice integration",
        "Pick the e-invoice integrator and its test environment early; queue invoicing after the payment is confirmed.",
      ),
    );
  }
  if (fam === "mobile" || s.frontend.includes("React Native + Expo")) {
    out.push(
      R(
        "Mağaza incelemesi",
        "App Store / Google Play incelemesi günler sürebilir ve uygulama içi satın alma kuralları vardır; ilk gönderimi erken yap.",
        "Store review",
        "App Store / Google Play review can take days and has in-app purchase rules; submit a first build early.",
      ),
    );
  }
  if (fam === "extension") {
    out.push(
      R(
        "Eklenti mağazası incelemesi",
        "İzinleri en aza indir ve gizlilik beyanını hazırla; inceleme süresini plana koy.",
        "Extension store review",
        "Keep permissions minimal and prepare the privacy disclosures; budget for the review time.",
      ),
    );
  }
  if (s.features.some((f) => /realtime|chat|collab/i.test(f))) {
    out.push(
      R(
        "Gerçek zamanlı yük",
        "Bağlantı sayısı ve mesaj boyutu için sınır koy; yeniden bağlanma ve sıralama senaryolarını test et.",
        "Realtime load",
        "Cap connections and message size; test reconnects and message ordering.",
      ),
    );
  }
  return out;
}

/* ───────────── Prompts for one task ───────────── */

function contextBlock(s: StudioState): string[] {
  const lines = stackLines(s);
  const team = activeTeamRules(s);
  const name = s.name.trim() || T(s, "Adsız proje", "Untitled project");
  return [
    `${T(s, "Proje", "Project")}: ${name}${s.pitch.trim() ? ` — ${s.pitch.trim()}` : ""}`,
    `${T(s, "Tür", "Type")}: ${projectTypeName(s.projectType)}`,
    ...(s.description.trim() ? [`${T(s, "Ne", "What")}: ${s.description.trim().replace(/\s+/g, " ").slice(0, 700)}`] : []),
    ...(lines.length ? [`${T(s, "Stack", "Stack")}: ${lines.map((l) => l.name).join(", ")}`] : []),
    ...(s.payments.length ? [`${T(s, "Ödeme", "Payments")}: ${s.payments.map((p) => PAYMENTS.find((x) => x.id === p)?.name ?? p).join(", ")}`] : []),
    ...(s.compliance.length ? [`${T(s, "Uyum", "Compliance")}: ${s.compliance.join(", ")}`] : []),
    ...(team ? [`${T(s, "Takım kuralları", "Team rules")}: ${[team.stack, team.code].filter(Boolean).join(" · ").slice(0, 400)}`] : []),
  ];
}

const expertNames = (ids: string[]) => ids.map((id) => EXPERTS.find((e) => e.id === id)?.role ?? id);

/** The prompt to paste into Claude Code / Cursor / any agent for one task. */
export function taskPrompt(s: StudioState, plan: ProjectPlan, task: PlanTask): string {
  const done = plan.tasks.filter((x) => task.deps.includes(x.id));
  const tr = s.lang === "TR";
  return [
    tr ? `# Görev ${task.n}/${plan.tasks.length}: ${task.title}` : `# Task ${task.n}/${plan.tasks.length}: ${task.title}`,
    "",
    tr ? "## Bağlam" : "## Context",
    ...contextBlock(s).map((l) => `- ${l}`),
    ...(done.length ? [tr ? `- Önceki görevler (bitmiş kabul et): ${done.map((d) => d.title).join("; ")}` : `- Earlier tasks (assume done): ${done.map((d) => d.title).join("; ")}`] : []),
    "",
    tr ? "## Yapılacak" : "## Do",
    task.out,
    ...(task.experts.length ? ["", tr ? `Bu adımda şu uzmanların bakış açısını uygula: ${expertNames(task.experts).join(", ")}.` : `Apply the perspective of: ${expertNames(task.experts).join(", ")}.`] : []),
    "",
    tr ? "## Kabul kriterleri" : "## Acceptance criteria",
    ...task.acceptance.map((a) => `- [ ] ${a}`),
    "",
    tr ? "## Kurallar" : "## Rules",
    tr ? "- Önce kısa bir plan yaz ve dokunacağın dosyaları listele; sonra uygula." : "- First write a short plan and list the files you will touch; then implement.",
    tr ? "- Yalnızca bu görevin kapsamındaki değişiklikleri yap; kapsam dışı fikirleri sona not olarak yaz." : "- Change only what this task needs; note out-of-scope ideas at the end.",
    tr ? "- Her kabul kriteri için test ekle ya da elle doğrulama adımını yaz." : "- Add a test for every acceptance criterion, or write the manual check step.",
    tr ? "- Gizli anahtarları koda yazma; ortam değişkeni kullan." : "- Never hard-code secrets; use environment variables.",
    "",
    tr ? "## Bitince" : "## When done",
    tr ? "Testleri çalıştır, sonra kısa bir rapor ver: ne değişti, hangi dosyalar, kriterlerin her biri nasıl doğrulandı, açık kalanlar." : "Run the tests, then report briefly: what changed, which files, how each criterion was verified, what is still open.",
  ].join("\n");
}

/** A prompt that makes the user's agent check its own work against the task's criteria (the free code review). */
export function verifyPrompt(s: StudioState, task: PlanTask): string {
  const tr = s.lang === "TR";
  return [
    tr ? `# Doğrulama: ${task.title}` : `# Verify: ${task.title}`,
    "",
    tr ? "Kodu değiştirme. Yalnızca incele ve aşağıdaki listeyi doldur; her madde için kanıt göster (dosya:satır, test adı ya da komut çıktısı)." : "Do not change code. Only review and fill in the list below; give evidence for every item (file:line, test name or command output).",
    "",
    ...task.acceptance.map((a) => `- [ ] ${a}`),
    tr ? "- [ ] Testler geçiyor (komut ve sonuç)." : "- [ ] Tests pass (command and result).",
    tr ? "- [ ] Yetkisiz kullanıcı bu özelliğe ya da başkasının verisine erişemiyor." : "- [ ] An unauthorized user can't reach this feature or another user's data.",
    tr ? "- [ ] Hata durumları kullanıcıya anlaşılır mesajla gösteriliyor; ham hata sızmıyor." : "- [ ] Error cases show a clear message; raw errors don't leak.",
    tr ? "- [ ] Kodda gizli anahtar, kişisel veri logu ya da kalan TODO yok." : "- [ ] No secrets, personal data in logs or leftover TODOs in the code.",
    "",
    tr ? "Sonunda: GEÇTİ ya da KALDI, ve kalan her madde için ne yapılması gerektiği." : "Finish with PASS or FAIL, and for every open item what needs to be done.",
  ].join("\n");
}

/** Pull request description template for the task. */
export function prTemplate(s: StudioState, task: PlanTask): string {
  const tr = s.lang === "TR";
  return [
    `## ${task.title}`,
    "",
    tr ? "### Ne değişti" : "### What changed",
    tr ? "- (kısa özet)" : "- (short summary)",
    "",
    tr ? "### Kabul kriterleri" : "### Acceptance criteria",
    ...task.acceptance.map((a) => `- [ ] ${a}`),
    "",
    tr ? "### Nasıl denendi" : "### How it was tested",
    tr ? "- (test komutu ve sonucu, elle denenen adımlar)" : "- (test command and result, manual steps)",
    "",
    tr ? "### Riskler ve geri alma" : "### Risks and rollback",
    tr ? "- (migration var mı, geri alma adımı)" : "- (any migration, rollback step)",
  ].join("\n");
}

/** A change request on top of the existing project: keeps its stack and decisions (AI project memory, without AI). */
export function changePrompt(s: StudioState, request: string): string {
  const tr = s.lang === "TR";
  return [
    tr ? "# Mevcut projede değişiklik" : "# Change to the existing project",
    "",
    tr ? "## Proje (değiştirme, olduğu gibi kullan)" : "## Project (keep as is)",
    ...contextBlock(s).map((l) => `- ${l}`),
    "",
    tr ? "## İstenen değişiklik" : "## Requested change",
    request.trim() || (tr ? "(değişikliği buraya yaz)" : "(describe the change here)"),
    "",
    tr ? "## Kurallar" : "## Rules",
    tr ? "- Mevcut stack'i, klasör yapısını ve isimlendirmeyi koru; yeni kütüphane eklemeden önce gerekçesini yaz ve onay iste." : "- Keep the existing stack, folder structure and naming; before adding a library, explain why and ask.",
    tr ? "- Önce etkilenen dosyaları ve veri modeli değişikliğini listele, sonra uygula." : "- First list the affected files and any data model change, then implement.",
    tr ? "- Var olan özellikleri bozmadığını testlerle göster." : "- Show with tests that existing features still work.",
  ].join("\n");
}

/* ───────────── Agency mode: an offer draft from the plan ───────────── */

export interface OfferInput {
  client: string;
  dayRate: number;
  currency: string;
  /** Multiplier on the midpoint estimate for meetings, revisions and testing (default 1.3). */
  buffer: number;
  phase: "mvp" | "all";
}

export function offerDraft(s: StudioState, plan: ProjectPlan, o: OfferInput): string {
  const tr = s.lang === "TR";
  const tasks = plan.tasks.filter((x) => o.phase === "all" || x.phase === "mvp");
  const days = tasks.reduce((a, x) => a + mid(x.days), 0) * o.buffer;
  const fmt = (n: number) => `${Math.round(n).toLocaleString(tr ? "tr-TR" : "en-US")} ${o.currency}`;
  const steps = new Map<string, PlanTask[]>();
  for (const x of tasks) steps.set(x.stepTitle, [...(steps.get(x.stepTitle) ?? []), x]);
  const name = s.name.trim() || (tr ? "Proje" : "Project");
  return [
    tr ? `# Teklif taslağı: ${name}` : `# Proposal draft: ${name}`,
    ...(o.client.trim() ? [tr ? `Müşteri: ${o.client.trim()}` : `Client: ${o.client.trim()}`] : []),
    "",
    tr ? "## Kapsam" : "## Scope",
    s.pitch.trim() || s.description.trim().slice(0, 300),
    "",
    tr ? "## Aşamalar ve teslimler" : "## Phases and deliverables",
    ...[...steps.entries()].flatMap(([title, xs]) => (xs.length === 1 && xs[0].title === title ? [`### ${title}`, xs[0].out] : [`### ${title}`, ...xs.map((x) => `- ${x.title}: ${x.out}`)])),
    "",
    tr ? "## Süre ve bütçe (tahmini)" : "## Time and budget (estimate)",
    tr
      ? `- Tahmini efor: ${Math.round(days)} iş günü (planın orta tahmini × ${o.buffer} toplantı, revizyon ve test payı)`
      : `- Estimated effort: ${Math.round(days)} working days (the plan's midpoint × ${o.buffer} for meetings, revisions and testing)`,
    tr ? `- Günlük ücret: ${fmt(o.dayRate)}` : `- Day rate: ${fmt(o.dayRate)}`,
    tr ? `- Toplam: ${fmt(days * o.dayRate)} (vergiler hariç)` : `- Total: ${fmt(days * o.dayRate)} (excluding taxes)`,
    "",
    tr ? "## Kapsam dışı" : "## Out of scope",
    ...(o.phase === "mvp" ? plan.tasks.filter((x) => x.phase === "v2").map((x) => `- ${x.title} (v2)`) : []),
    tr ? "- Barındırma, alan adı ve üçüncü taraf hizmet ücretleri" : "- Hosting, domain and third-party service fees",
    "",
    tr ? "## Varsayımlar" : "## Assumptions",
    tr ? "- Tahminler AI kodlama aracıyla çalışan bir geliştirici içindir; kesin teklif kapsam toplantısından sonra verilir." : "- Estimates assume one developer working with an AI coding tool; the final quote follows a scoping call.",
    tr ? "- İçerik, marka dosyaları ve hesap erişimleri müşteri tarafından sağlanır." : "- Content, brand files and account access are provided by the client.",
  ].join("\n");
}
