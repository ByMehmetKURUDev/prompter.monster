/**
 * Prompt engine v2.
 *
 * What changed against v1 (prompt-v1.ts), and why:
 *  - The master prompt states the project once and gives every expert a short brief (task, deliverables, done-test)
 *    instead of repeating the whole context per expert.
 *  - Technology lines say what the selected option really implies (prompt-kb.ts); nothing is printed for a layer the
 *    user left empty, and missing information is listed as assumptions to confirm instead of as blank labels.
 *  - Every feature carries an acceptance criterion; rules, roadmap and the definition of done follow the kind of
 *    project (web app, content site, mobile app, automation, extension, internal tool).
 *  - Cursor Rules, v0 and Lovable/Bolt are documents of their own, written for how those tools are used, in the
 *    output language. v0 is narrower on purpose: it gets the UI part only, in turns.
 *
 * A single-expert prompt keeps the section tags of v1 (role, context, task, …) so the Studio's cards work for both.
 */
import { builtinExpert } from "./catalog";
import { EXPERTS } from "./data";
import {
  EXPERT_BRIEFS,
  GENERIC_BRIEF,
  OWN_CRITERIA,
  UI_EXPERTS,
  criteriaFor,
  doneFor,
  familyOf,
  featureLine,
  featureStep,
  finalCheckFor,
  hasBilling,
  lacksCriteria,
  missingLayers,
  roadmapFor,
  rulesFor,
  stackLines,
  type RoadmapStep,
} from "./prompt-kb";
import { SECTION_TAG, SECTION_V2, paymentNames, projectTypeName, teamRuleBlocks, type PromptSection } from "./prompt-shared";
import type { Expert, OutputFormat, OutputLang, StudioState } from "./types";

/* ------------------------------------------------------------------ */
/*  Words                                                              */
/* ------------------------------------------------------------------ */

const W = {
  TR: {
    untitled: "Adsız proje",
    answerLang: "Yanıtlarını Türkçe yaz; kod, dosya adları ve teknik terimler İngilizce kalabilir.",
    // brief
    name: "Ad",
    oneLiner: "Tek cümlelik tanım",
    projectLine: "Proje",
    what: "Ne",
    type: "Tip",
    user: "Hedef kullanıcı",
    pain: "sorunu",
    budget: "bütçesi",
    painAlone: "Çözülen sorun",
    budgetAlone: "Kullanıcının bütçesi",
    usp: "Farkı (USP)",
    competitors: "Rakipler",
    money: "Gelir modeli",
    payments: "Ödeme sağlayıcıları",
    compliance: "Uyumluluk",
    // master sections
    project: "Proje",
    tech: "Teknoloji kararları",
    scope: "Kapsam ve kabul kriterleri",
    rules: "Kurallar",
    team: "Takım kuralları",
    experts: "Uzman brifleri",
    roadmap: (n: number) => `Yol haritası (${n} adım)`,
    gaps: "Eksik bilgiler",
    check: "Kendini doğrula",
    howMd:
      "Bu belge, aşağıdaki ürünü baştan sona kurman için gereken her şeyi içerir. “Yol haritası” bölümündeki adımları sırayla uygula; her adımda “Uzman brifleri” bölümünden o adımın uzmanlarının görevini yerine getir. Bir adım bitince ne ürettiğini kısaca özetle ve onay almadan sonraki adıma geçme.",
    howXml:
      "Bu belge, aşağıdaki ürünü baştan sona kurman için gereken her şeyi içerir. Adımları roadmap bölümündeki sırayla uygula; her adımda experts bölümünden o adımın uzmanlarının görevini yerine getir. Bir adım bitince ne ürettiğini kısaca özetle ve onay almadan sonraki adıma geçme.",
    techIntro: "Bu seçimler kesindir; başka teknoloji önerme. Bir seçim bir görevi imkânsız kılıyorsa nedenini yaz ve onay iste.",
    techNone: "Teknoloji seçilmedi. Bu proje için bir stack öner, her katmanı tek cümleyle gerekçelendir ve onay aldıktan sonra uygula.",
    techMissing: (l: string) => `Seçilmeyen katmanlar: ${l}. Her biri için projeye uygun bir seçenek öner ve gerekçesini tek cümleyle yaz.`,
    scopeIntro: "İlk sürümün kapsamı aşağıdaki özelliklerdir. Bir özellik, kabul kriteri karşılanınca biter.",
    scopeNone: "Özellik seçilmedi. Projeye uygun, en fazla 8 özellikli bir ilk sürüm kapsamı öner; her özelliğe ölçülebilir bir kabul kriteri yaz ve onay iste.",
    done: "Ürünün bitti tanımı",
    expertsIntro: "Her uzman ürüne kendi alanından bakar. Parantezdeki adıma gelince o uzmanın görevini yerine getir ve teslimatlarını üret.",
    step: (n: number) => `adım ${n}`,
    task: "Görev",
    deliver: "Teslim et",
    doneWhen: "Bitti sayılır",
    out: "Çıktı",
    by: "Uzmanlar",
    feats: "Özellikler",
    roadmapOutro: "Adımları atlama ve birleştirme; her adımın çıktısı sonraki adımın girdisidir.",
    gapsIntro: "Aşağıdaki bilgiler verilmedi. Her biri için makul bir varsayım yap, varsayımlarını ilk yanıtının başında listele ve onay iste.",
    gapDesc: "Ürünün ne yaptığı anlatılmadı; eldeki bilgiden yola çıkarak 3 cümlelik bir ürün tanımı yaz.",
    gapDescShort: "Ayrıntılı ürün açıklaması yok; tek cümlelik tanımı 3–5 cümleye genişlet.",
    gapAudience: "Hedef kullanıcı belirtilmedi; en olası kullanıcıyı ve çözülen sorununu yaz.",
    gapUsp: "Rakiplerden farkı (USP) belirtilmedi; bir konumlandırma öner.",
    gapPayments: "Kapsamda ödeme var ama ödeme sağlayıcısı seçilmedi; hedef pazara uygun bir sağlayıcı öner.",
    finalIntro: "Her adımın sonunda ve en sonda kendi çıktını test et ve düzelt:",
    // single expert
    roleText: (e: Expert) => `Bu projede ${e.role} olarak çalışıyorsun; uzmanlık alanın: ${e.spec}. Genel öğüt verme: bu projeye özel, doğrudan uygulanabilir çıktı üret.`,
    format: "Biçim",
    formatText: "Markdown. Önce en fazla 5 satırlık bir özet, sonra bölümler. İşe yaradığı yerde tablo ve Mermaid şeması kullan; kod bloklarına dil etiketi koy.",
    selfCheck: [
      "Yanıtı bitirmeden önce kontrol et:",
      "- Görevdeki her madde karşılandı mı? Eksik kalanı tamamla.",
      "- “Teslim et” satırındaki her çıktı var mı?",
      "- Bağlamla tutarlı mı (teknoloji, kapsam, ödeme, uyumluluk)?",
      "- Yer tutucu, TODO ya da uydurma bilgi yok; varsayımlarını sonda listele.",
      "- Kod yazdıysan çalıştır: testler ve lint temiz olmalı.",
    ],
    noteCursor: "Cursor: bu brifi Composer'a yapıştır ya da .cursor/rules/ altına kural olarak kaydet.",
    noteV0: "v0: bu brifin arayüz ve bileşenlerle ilgili kısmını üret; arka uç işlerini yalnız not olarak listele.",
    noteLovable: "Lovable / Bolt: bu brifi ayrı bir mesaj olarak gönder; önce planını yaz, onaydan sonra uygula.",
    // Cursor rules
    cursorHead: (n: string) => `# .cursorrules — ${n}\n> Prompter.Monster ile üretildi. Deponun köküne koy (ya da .cursor/rules/ altına .mdc olarak).`,
    cursorIntro: (n: string, pitch: string) => `Bu depoda ${n} geliştiriliyor${pitch ? `: ${pitch}` : ""}. Aşağıdaki kurallar her düzenlemede geçerlidir.`,
    techShort: "Teknoloji",
    scopeOrdered: "Kapsam",
    working: "Çalışma biçimi",
    workingList: [
      "Değişiklikten önce ilgili dosyaları oku; kısa bir plan yaz, sonra uygula.",
      "Küçük ve odaklı değişiklik yap; ilgisiz dosyalara dokunma.",
      "Her değişiklikten sonra testleri ve lint'i çalıştır; kırılanı düzeltmeden bitirme.",
      "Emin olmadığın yerde tahmin etme: sor ya da varsayımını yaz.",
    ],
    bars: "Uzman kalite çıtaları",
    order: "Yapım sırası",
    doneTitle: "Bitti tanımı",
    doneFeature: "Üzerinde çalışılan özelliğin kabul kriteri karşılandı ve gösterildi.",
    // turns (Lovable / Bolt, v0)
    lovableTitle: (n: string) => `# ${n} — Lovable / Bolt yapım planı`,
    lovableIntro: "Bu mesaj planın tamamını içerir. Şimdi yalnız “Tur 1”i uygula. Sonraki turları sırayla ben isteyeceğim (“Tur 2'yi uygula” gibi); istemediğim turu başlatma. Her turun sonunda ne kurduğunu 5 maddeyle özetle.",
    toolFallback: "Araç bu teknolojilerden birini desteklemiyorsa en yakın karşılığını kullan ve hangisini değiştirdiğini açıkça söyle.",
    turns: "Turlar",
    turn: (n: number, title: string) => `Tur ${n} — ${title}`,
    turnShell: "İskelet, tasarım ve ana ekran",
    turnShellAuto: "İskelet ve ilk akış",
    shellLines: (main: string) => ["Uygulama iskeleti: gezinme, sayfa düzeni ve tema.", main ? `“${main}” ekranı, örnek veriyle.` : "Ürünün ana ekranı, örnek veriyle.", "Bu ekranın boş, yükleniyor ve hata durumları."],
    shellLinesAuto: ["Proje iskeleti ve yapılandırma.", "İlk akış uçtan uca, örnek veriyle.", "Bir adım başarısız olduğunda ne olduğu görünür olsun."],
    turnShellSite: "Site iskeleti, tasarım ve ana sayfa",
    shellLinesSite: ["Site iskeleti: gezinme, sayfa düzeni ve tema.", "Ana sayfa, taslak içerikle.", "Mobil görünüm ve 404 sayfası."],
    dataLines: ["Kapsamdaki özelliklerin veri modeli: tablolar ya da koleksiyonlar, ilişkiler ve erişim kuralları.", "Örnek veriyi gerçek veriyle değiştir."],
    authLine: "Giriş, çıkış ve oturum yönetimi; korumalı sayfalar yalnız oturum açmış kullanıcıya açık.",
    payLine: "Ödeme akışı “Kurallar” bölümündeki sırayla; önce test modunda.",
    aiLine: "Model çağrılarını tek bir modülde topla: akışlı yanıt, hata ve zaman aşımı davranışı, kullanıcı başına kullanım sınırı.",
    measureLine: "Temel ölçüm olaylarını ekle: kayıt, ilk değer anı ve (varsa) ödeme.",
    featuresTurn: (i: number, k: number) => (k > 1 ? `Özellikler (${i}/${k})` : "Özellikler"),
    v0Title: (n: string) => `# ${n} — v0 arayüz promptu`,
    v0User: "Kullanıcı",
    v0Product: "Ürün",
    v0Now: "Bu turda yalnız şunları üret (Tur 1):",
    v0NowCriterion: (c: string) => `Bu ekranın kabul kriteri: ${c} Kriterin arayüz dışında kalan kısmı bilgi içindir.`,
    v0Rules: "Kurallar",
    v0RuleTech: (fe: string) => (fe ? `Teknoloji: ${fe}. Bunu üretemiyorsan en yakın karşılığını kullan ve hangisini değiştirdiğini söyle.` : "Arayüz teknolojisi seçilmedi; kendi varsayılanını kullan ve hangisini seçtiğini söyle."),
    v0RuleList: [
      "Veri: tipli örnek veri kullan; veri erişimini tek bir modülde topla ki sonra gerçek API'ye bağlansın.",
      "Erişilebilirlik: WCAG AA kontrast, klavyeyle tam kullanım, anlamlı etiketler.",
      "Mobil uyumlu düzen; küçük ve yeniden kullanılabilir bileşenler.",
      "Arka uç, veritabanı ve ödeme kodu yazma; yalnız arayüz.",
    ],
    v0Later: "Sonraki turlar (sırayla isteyeceğim; şimdi başlama). Her turda o özelliğin ekranlarını ve durumlarını kur; kriterin arayüz dışında kalan kısmı bilgi içindir:",
    v0More: "Daha sonra",
    v0Last: "Son tur: her ekranı mobil ve masaüstünde kontrol et; boş / hata / yükleniyor durumlarını, klavye kullanımını ve kontrastı doğrula; bulduğunu düzelt.",
    v0Bars: "Tasarım çıtaları",
    v0Outside: "Arayüz dışında kalanlar (bilgi için)",
    headType: (type: string, e: number, f: number, n: number) => `${type} · ${e} uzman · ${f} özellik · ${n} adım`,
    headRoad: "Yol haritası",
    claudeIntro: "Bu dosyayı Claude Code her oturumun başında okur. Deponun kökünde tut.",
  },
  EN: {
    untitled: "Untitled project",
    answerLang: "Write your answers in English.",
    name: "Name",
    oneLiner: "One-liner",
    projectLine: "Project",
    what: "What",
    type: "Type",
    user: "Target user",
    pain: "pain",
    budget: "budget",
    painAlone: "Problem solved",
    budgetAlone: "User's budget",
    usp: "Differentiator (USP)",
    competitors: "Competitors",
    money: "Monetization",
    payments: "Payment providers",
    compliance: "Compliance",
    project: "Project",
    tech: "Technology decisions",
    scope: "Scope and acceptance criteria",
    rules: "Rules",
    team: "Team conventions",
    experts: "Expert briefs",
    roadmap: (n: number) => `Roadmap (${n} steps)`,
    gaps: "Missing information",
    check: "Self-check",
    howMd:
      "This document contains everything you need to build the product below from start to finish. Follow the steps in “Roadmap” in order; at each step carry out the tasks of that step's experts from “Expert briefs”. When a step is done, briefly summarize what you produced and wait for approval before moving on.",
    howXml:
      "This document contains everything you need to build the product below from start to finish. Follow the steps of the roadmap section in order; at each step carry out the tasks of that step's experts from the experts section. When a step is done, briefly summarize what you produced and wait for approval before moving on.",
    techIntro: "These choices are final; don't propose other technologies. If a choice makes a task impossible, explain why and ask for approval.",
    techNone: "No technology was selected. Propose a stack for this project, justify each layer in one sentence and apply it after approval.",
    techMissing: (l: string) => `Layers without a choice: ${l}. For each, propose an option that fits the project and justify it in one sentence.`,
    scopeIntro: "The first release consists of the features below. A feature is done when its acceptance criterion is met.",
    scopeNone: "No features were selected. Propose a first-release scope of at most 8 features that fits the project; write a measurable acceptance criterion for each and ask for approval.",
    done: "Definition of done for the product",
    expertsIntro: "Each expert looks at the product from their own field. When you reach the step in parentheses, carry out that expert's task and produce their deliverables.",
    step: (n: number) => `step ${n}`,
    task: "Task",
    deliver: "Deliver",
    doneWhen: "Done when",
    out: "Output",
    by: "Experts",
    feats: "Features",
    roadmapOutro: "Don't skip or merge steps; each step's output is the next step's input.",
    gapsIntro: "The following was not provided. For each, make a reasonable assumption, list your assumptions at the top of your first answer and ask for approval.",
    gapDesc: "What the product does was not described; write a 3-sentence product definition from what is given.",
    gapDescShort: "There is no detailed product description; expand the one-liner to 3–5 sentences.",
    gapAudience: "The target user was not specified; name the most likely user and the problem being solved for them.",
    gapUsp: "The differentiator (USP) was not specified; propose a positioning.",
    gapPayments: "Payments are in scope but no payment provider was selected; propose one that fits the target market.",
    finalIntro: "After every step, and once more at the end, test your own output and fix it:",
    roleText: (e: Expert) => `You are the ${e.role} on this project; your specialty is ${e.spec}. Don't give general advice: produce output that is specific to this project and can be applied directly.`,
    format: "Format",
    formatText: "Markdown. Start with a summary of at most 5 lines, then the sections. Use tables and Mermaid diagrams where they help; label code blocks with their language.",
    selfCheck: [
      "Before you finish, check:",
      "- Is every item of the task covered? Complete anything missing.",
      "- Is every output named in “Deliver” there?",
      "- Is it consistent with the context (technology, scope, payments, compliance)?",
      "- No placeholders, TODOs or invented facts; list your assumptions at the end.",
      "- If you wrote code, run it: tests and lint must pass.",
    ],
    noteCursor: "Cursor: paste this brief into Composer, or save it as a rule under .cursor/rules/.",
    noteV0: "v0: build the part of this brief that concerns UI and components; list back-end work as notes only.",
    noteLovable: "Lovable / Bolt: send this brief as a message of its own; write your plan first and apply it after approval.",
    cursorHead: (n: string) => `# .cursorrules — ${n}\n> Generated by Prompter.Monster. Keep it at the repo root (or as an .mdc file under .cursor/rules/).`,
    cursorIntro: (n: string, pitch: string) => `This repository is ${n}${pitch ? `: ${pitch}` : ""}. The rules below apply to every edit.`,
    techShort: "Technology",
    scopeOrdered: "Scope",
    working: "How to work",
    workingList: [
      "Read the relevant files before changing anything; write a short plan, then apply it.",
      "Make small, focused changes; don't touch unrelated files.",
      "Run the tests and lint after every change; don't finish while something is broken.",
      "Where you are unsure, don't guess: ask, or state your assumption.",
    ],
    bars: "Expert quality bars",
    order: "Build order",
    doneTitle: "Definition of done",
    doneFeature: "The acceptance criterion of the feature being worked on is met and demonstrated.",
    lovableTitle: (n: string) => `# ${n} — Lovable / Bolt build plan`,
    lovableIntro: "This message contains the whole plan. Apply “Turn 1” only now. I will ask for the next turns in order (“apply Turn 2”); don't start a turn I haven't asked for. At the end of every turn, summarize what you built in 5 bullets.",
    toolFallback: "If the tool doesn't support one of these technologies, use its closest equivalent and say clearly which one you replaced.",
    turns: "Turns",
    turn: (n: number, title: string) => `Turn ${n} — ${title}`,
    turnShell: "App shell, design and main screen",
    turnShellAuto: "Skeleton and first workflow",
    shellLines: (main: string) => ["App shell: navigation, page layout and theme.", main ? `The “${main}” screen, with sample data.` : "The product's main screen, with sample data.", "The empty, loading and error states of that screen."],
    shellLinesAuto: ["Project skeleton and configuration.", "The first workflow end to end, on sample data.", "Make it visible what happens when a step fails."],
    turnShellSite: "Site shell, design and home page",
    shellLinesSite: ["Site shell: navigation, page layout and theme.", "The home page, with draft content.", "The mobile layout and the 404 page."],
    dataLines: ["The data model of the features in scope: tables or collections, relations and access rules.", "Replace the sample data with real data."],
    authLine: "Sign-in, sign-out and session handling; protected pages are open to signed-in users only.",
    payLine: "The payment flow in the order given under “Rules”; in test mode first.",
    aiLine: "Keep model calls in one module: streaming, behavior on error and timeout, a per-user usage cap.",
    measureLine: "Add the basic tracking events: sign-up, first-value moment and (if any) payment.",
    featuresTurn: (i: number, k: number) => (k > 1 ? `Features (${i}/${k})` : "Features"),
    v0Title: (n: string) => `# ${n} — v0 UI prompt`,
    v0User: "User",
    v0Product: "Product",
    v0Now: "In this turn build only this (Turn 1):",
    v0NowCriterion: (c: string) => `This screen's acceptance criterion: ${c} The part of the criterion outside the UI is for information.`,
    v0Rules: "Rules",
    v0RuleTech: (fe: string) => (fe ? `Technology: ${fe}. If you can't produce that, use the closest equivalent and say which one you replaced.` : "No UI technology was selected; use your default and say which one you chose."),
    v0RuleList: [
      "Data: use typed sample data; keep data access in one module so it can be wired to a real API later.",
      "Accessibility: WCAG AA contrast, full keyboard use, meaningful labels.",
      "Responsive layout; small, reusable components.",
      "Don't write back-end, database or payment code; UI only.",
    ],
    v0Later: "Next turns (I will ask for them in order; don't start now). In each turn build that feature's screens and states; the part of the criterion outside the UI is for information:",
    v0More: "Later",
    v0Last: "Last turn: check every screen on mobile and desktop; verify the empty / error / loading states, keyboard use and contrast; fix what you find.",
    v0Bars: "Design bars",
    v0Outside: "Outside the UI (for information)",
    headType: (type: string, e: number, f: number, n: number) => `${type} · ${e} ${e === 1 ? "expert" : "experts"} · ${f} ${f === 1 ? "feature" : "features"} · ${n} steps`,
    headRoad: "Roadmap",
    claudeIntro: "Claude Code reads this file at the start of every session. Keep it at the repo root.",
  },
} as const;

/* ------------------------------------------------------------------ */
/*  Building blocks                                                    */
/* ------------------------------------------------------------------ */

/**
 * An attribute value for the Claude XML format. The tags are prompt markup for a model, not a document for a parser,
 * so "&" stays readable ("Landing & UX"); only what would break the tag itself is replaced.
 */
const xmlAttr = (v: string) => v.replace(/"/g, "'").replace(/[<>]/g, "");

/** One line of user text (newlines and runs of spaces collapsed). */
const one = (v: string | undefined | null) => (v ?? "").replace(/\s+/g, " ").trim();

const trimWords = (text: string, n: number) => {
  const w = text.split(/\s+/).filter(Boolean);
  return w.length > n ? `${w.slice(0, n).join(" ")}…` : w.join(" ");
};

/** The project's name, or "Untitled project" in the output language when it has none. */
export const nameOf = (s: StudioState) => one(s.name) || W[s.lang].untitled;

/** The experts of a state that still exist in the catalog; the first three built-ins when none do. */
function expertsOf(s: StudioState): Expert[] {
  const known = s.experts.map((id) => EXPERTS.find((e) => e.id === id)).filter((e): e is Expert => Boolean(e));
  return known.length ? known : EXPERTS.slice(0, 3);
}

/** The state the engine really builds from: the same project with only its known experts. */
function effective(s: StudioState): StudioState {
  const ids = expertsOf(s).map((e) => e.id);
  return ids.length === s.experts.length && ids.every((id, i) => id === s.experts[i]) ? s : { ...s, experts: ids };
}

/**
 * Task, deliverables and done-test of an expert. Built-ins use the knowledge base; an expert added in the admin
 * catalog, or a built-in whose task was rewritten there, keeps its own task text.
 */
function briefOf(e: Expert, lang: OutputLang): { task: string; deliver: string; done: string } {
  const kb = EXPERT_BRIEFS[e.id];
  const b = builtinExpert(e.id);
  const untouched = Boolean(b) && b!.task === e.task && (b!.taskEn ?? "") === (e.taskEn ?? "");
  if (kb && untouched) return { task: kb.task[lang], deliver: kb.deliver[lang], done: kb.done[lang] };
  return { task: one(lang === "EN" ? (e.taskEn ?? e.task) : e.task), deliver: GENERIC_BRIEF.deliver[lang], done: GENERIC_BRIEF.done[lang] };
}

/** Filled fields of step 1 as label / value pairs (an empty field prints nothing). */
function briefPairs(s: StudioState, opts: { descWords?: number } = {}): [string, string][] {
  const t = W[s.lang];
  const out: [string, string][] = [];
  const desc = one(s.description);
  if (desc) out.push([t.what, opts.descWords ? trimWords(desc, opts.descWords) : desc]);
  if (s.projectType) out.push([t.type, projectTypeName(s.projectType)]);
  const role = one(s.audience.role);
  const pain = one(s.audience.pain);
  const budget = one(s.audience.budget);
  if (role) {
    out.push([t.user, [role, pain ? `${t.pain}: ${pain}` : "", budget ? `${t.budget}: ${budget}` : ""].filter(Boolean).join(" · ")]);
  } else {
    // Without a role the pain and the budget stand on their own lines ("Target user: pain: …" reads wrong).
    if (pain) out.push([t.painAlone, pain]);
    if (budget) out.push([t.budgetAlone, budget]);
  }
  const usp = one(s.usp);
  if (usp) out.push([t.usp, usp]);
  const comp = s.competitors.map(one).filter(Boolean);
  if (comp.length) out.push([t.competitors, comp.join(", ")]);
  if (s.monetization.length) out.push([t.money, s.monetization.join(", ")]);
  if (s.payments.length) out.push([t.payments, paymentNames(s.payments)]);
  if (s.compliance.length) out.push([t.compliance, s.compliance.join(", ")]);
  return out;
}

const techList = (s: StudioState, notes = true) => stackLines(s).map((l) => `- ${l.label}: ${l.name}${notes && l.note ? ` — ${l.note}` : ""}`);

/**
 * The technology section's body: the selected options, then the layers left open. `notes: false` leaves out what
 * each option implies (experts who don't touch the code only need to know what the product is built with).
 */
function techBody(s: StudioState, opts: { intro?: boolean; notes?: boolean } = {}): string {
  const t = W[s.lang];
  const lines = techList(s, opts.notes !== false);
  if (!lines.length) return t.techNone;
  const missing = missingLayers(s);
  return [...(opts.intro === false ? [] : [t.techIntro]), ...lines, ...(missing.length ? [t.techMissing(missing.join(", "))] : [])].join("\n");
}

/** Built-in experts whose work is not about the code: their single prompt lists the stack without implementation notes. */
const NON_TECHNICAL = new Set(["pm", "growth", "copy", "monet", "ads", "launch"]);

/** The features as a numbered list with their acceptance criteria, plus one line about those that have none. */
const scopeList = (s: StudioState, features: string[] = s.features, from = 1) => [
  ...features.map((f, i) => `${from + i}. ${featureLine(f, s.lang)}`),
  ...(lacksCriteria(features) ? [OWN_CRITERIA[s.lang]] : []),
];

function scopeBody(s: StudioState): string {
  const t = W[s.lang];
  return s.features.length ? [t.scopeIntro, ...scopeList(s)].join("\n") : t.scopeNone;
}

function rulesBody(s: StudioState): string {
  const t = W[s.lang];
  return [...rulesFor(s, paymentNames(s.payments)).map((r) => `- ${r}`), `- ${t.done}: ${doneFor(s)}`].join("\n");
}

function teamBody(s: StudioState): string {
  const b = teamRuleBlocks(s);
  return b ? [b.intro, ...b.items.map(([label, text]) => `${label}:\n${text}`)].join("\n\n") : "";
}

function gapLines(s: StudioState): string[] {
  const t = W[s.lang];
  const out: string[] = [];
  if (!one(s.description)) out.push(one(s.pitch) ? t.gapDescShort : t.gapDesc);
  if (!one(s.audience.role)) out.push(t.gapAudience);
  if (!one(s.usp)) out.push(t.gapUsp);
  if (hasBilling(s) && s.payments.length === 0) out.push(t.gapPayments);
  return out;
}

const roleNames = (ids: string[]) => ids.map((id) => EXPERTS.find((e) => e.id === id)?.role ?? id);

function roadmapLines(s: StudioState, road: RoadmapStep[]): string[] {
  const t = W[s.lang];
  return road.map((st) => {
    const by = st.experts.length ? ` ${t.by}: ${roleNames(st.experts).join(", ")}.` : "";
    const feats = st.features.length ? ` ${t.feats}: ${st.features.join(", ")}.` : "";
    return `${st.n}. ${st.title} — ${t.out}: ${st.out}.${by}${feats}`;
  });
}

const finalBody = (s: StudioState) => [W[s.lang].finalIntro, ...finalCheckFor(s).map((l, i) => `${i + 1}. ${l}`)].join("\n");

/** Experts in the order their steps come up in the roadmap (selection order within a step). */
function byStep(experts: Expert[], stepOf: (id: string) => number | undefined): Expert[] {
  return experts.map((e, i) => ({ e, i, n: stepOf(e.id) ?? 99 })).sort((a, b) => a.n - b.n || a.i - b.i).map((x) => x.e);
}

/** "- <Role>: <done-test>" for the given experts. */
const barLines = (s: StudioState, experts: Expert[]) => experts.map((e) => `- ${e.role}: ${briefOf(e, s.lang).done}`);

/* ------------------------------------------------------------------ */
/*  Master prompt: Markdown and Claude XML                             */
/* ------------------------------------------------------------------ */

function masterMarkdown(s: StudioState): string {
  const t = W[s.lang];
  const road = roadmapFor(s);
  const stepOf = (id: string) => road.find((st) => st.experts.includes(id))?.n;
  const pitch = one(s.pitch);
  const team = teamBody(s);
  const gaps = gapLines(s);
  const brief = briefPairs(s);
  const experts = byStep(expertsOf(s), stepOf).map((e) => {
    const b = briefOf(e, s.lang);
    const n = stepOf(e.id);
    return [`### ${e.role} — ${e.spec}${n ? ` (${t.step(n)})` : ""}`, `- ${t.task}: ${b.task}`, `- ${t.deliver}: ${b.deliver}`, `- ${t.doneWhen}: ${b.done}`].join("\n");
  });
  return [
    `# ${nameOf(s)} — Master Build Prompt${pitch ? `\n> ${pitch}` : ""}`,
    `${t.howMd} ${t.answerLang}`,
    ...(brief.length ? [`## ${t.project}\n${brief.map(([k, v]) => `- ${k}: ${v}`).join("\n")}`] : []),
    `## ${t.tech}\n${techBody(s)}`,
    `## ${t.scope}\n${scopeBody(s)}`,
    `## ${t.rules}\n${rulesBody(s)}`,
    ...(team ? [`## ${t.team}\n${team}`] : []),
    `## ${t.experts}\n${t.expertsIntro}\n\n${experts.join("\n\n")}`,
    `## ${t.roadmap(road.length)}\n${roadmapLines(s, road).join("\n")}\n\n${t.roadmapOutro}`,
    ...(gaps.length ? [`## ${t.gaps}\n${t.gapsIntro}\n${gaps.map((g) => `- ${g}`).join("\n")}`] : []),
    `## ${t.check}\n${finalBody(s)}`,
  ].join("\n\n");
}

function masterXml(s: StudioState): string {
  const t = W[s.lang];
  const road = roadmapFor(s);
  const stepOf = (id: string) => road.find((st) => st.experts.includes(id))?.n;
  const pitch = one(s.pitch);
  const team = teamBody(s);
  const gaps = gapLines(s);
  const project = [`${t.name}: ${nameOf(s)}`, ...(pitch ? [`${t.oneLiner}: ${pitch}`] : []), ...briefPairs(s).map(([k, v]) => `${k}: ${v}`)].join("\n");
  const experts = byStep(expertsOf(s), stepOf).map((e) => {
    const b = briefOf(e, s.lang);
    const n = stepOf(e.id);
    return [`<expert id="${xmlAttr(e.id)}" name="${xmlAttr(e.role)}" specialty="${xmlAttr(e.spec)}"${n ? ` step="${n}"` : ""}>`, `${t.task}: ${b.task}`, `${t.deliver}: ${b.deliver}`, `${t.doneWhen}: ${b.done}`, `</expert>`].join("\n");
  });
  const blocks = [
    `<instructions>\n${t.howXml} ${t.answerLang}\n</instructions>`,
    `<project>\n${project}\n</project>`,
    `<technology>\n${techBody(s)}\n</technology>`,
    `<scope>\n${scopeBody(s)}\n</scope>`,
    `<rules>\n${rulesBody(s)}\n</rules>`,
    ...(team ? [`<team_conventions team="${xmlAttr(s.team?.name ?? "")}">\n${team}\n</team_conventions>`] : []),
    `<experts>\n${t.expertsIntro}\n\n${experts.join("\n\n")}\n</experts>`,
    `<roadmap steps="${road.length}">\n${roadmapLines(s, road).join("\n")}\n\n${t.roadmapOutro}\n</roadmap>`,
    ...(gaps.length ? [`<missing_information>\n${t.gapsIntro}\n${gaps.map((g) => `- ${g}`).join("\n")}\n</missing_information>`] : []),
    `<self_check scope="final">\n${finalBody(s)}\n</self_check>`,
  ];
  return `<master_prompt project="${xmlAttr(nameOf(s))}">\n${blocks.join("\n\n")}\n</master_prompt>`;
}

/* ------------------------------------------------------------------ */
/*  Master prompt: Cursor rules                                        */
/* ------------------------------------------------------------------ */

function masterCursor(s: StudioState): string {
  const t = W[s.lang];
  const road = roadmapFor(s);
  const team = teamBody(s);
  const brief = briefPairs(s, { descWords: 70 });
  return [
    t.cursorHead(nameOf(s)),
    `${t.cursorIntro(nameOf(s), one(s.pitch))} ${t.answerLang}`,
    ...(brief.length ? [`## ${t.project}\n${brief.map(([k, v]) => `- ${k}: ${v}`).join("\n")}`] : []),
    `## ${t.techShort}\n${techBody(s, { intro: false })}`,
    `## ${t.scopeOrdered}\n${s.features.length ? scopeList(s).join("\n") : t.scopeNone}`,
    `## ${t.rules}\n${rulesFor(s, paymentNames(s.payments))
      .map((r) => `- ${r}`)
      .join("\n")}`,
    ...(team ? [`## ${t.team}\n${team}`] : []),
    `## ${t.working}\n${t.workingList.map((l) => `- ${l}`).join("\n")}`,
    `## ${t.bars}\n${barLines(s, expertsOf(s)).join("\n")}`,
    `## ${t.order}\n${road.map((st) => `${st.n}. ${st.title}`).join("\n")}`,
    `## ${t.doneTitle}\n- ${doneFor(s)}\n- ${t.doneFeature}`,
  ].join("\n\n");
}

/* ------------------------------------------------------------------ */
/*  Master prompt: Lovable / Bolt and v0 (built in turns)              */
/* ------------------------------------------------------------------ */

interface Turn {
  title: string;
  lines: string[];
}

/** Features that are a screen of their own: the first one selected is what a builder shows first. */
const SCREENS = ["Dashboard + Command Palette", "Kanban / Board View", "Advanced CRUD + Bulk Ops", "Calendar & Scheduling", "Chat + Video Call", "Analytics Charts", "Workflow Builder", "AI Assistant Copilot", "CMS & Blog"];
const mainScreen = (s: StudioState) => SCREENS.find((f) => s.features.includes(f)) ?? "";

/** What the first turn of a builder produces, by kind of project. */
function shellTurn(s: StudioState): Turn {
  const t = W[s.lang];
  const fam = familyOf(s);
  if (fam === "automation") return { title: t.turnShellAuto, lines: [...t.shellLinesAuto] };
  if (fam === "content") return { title: t.turnShellSite, lines: [...t.shellLinesSite] };
  return { title: t.turnShell, lines: t.shellLines(mainScreen(s)) };
}

/** The build split into turns a builder can do one at a time: shell → data → sign-in / payments → features → AI → measure → checks. */
function turnsFor(s: StudioState, road: RoadmapStep[]): Turn[] {
  const t = W[s.lang];
  const fam = familyOf(s);
  const core = s.features.filter((f) => featureStep(f) === "core");
  const by = (id: RoadmapStep["id"]) => road.find((st) => st.id === id);
  const withCriteria = (features: string[]) => features.map((f) => featureLine(f, s.lang));
  const turns: Turn[] = [shellTurn(s)];

  const data = by("data");
  // A site or a set of workflows has a content model / a workflow map, not tables: the step's own output says it.
  if (data) turns.push({ title: data.title, lines: fam === "content" || fam === "automation" ? [`${data.out}.`] : [...t.dataLines] });

  const auth = by("auth");
  if (auth) {
    const lines = withCriteria(auth.features);
    if (!lines.length && s.auth.length) lines.push(t.authLine);
    if (s.payments.length) lines.push(t.payLine);
    if (lines.length) turns.push({ title: auth.title, lines });
  }

  // At most 4 features per turn, spread evenly (5 → 3 + 2, not 4 + 1).
  const chunks: string[][] = [];
  const perTurn = Math.ceil(core.length / Math.max(1, Math.ceil(core.length / 4)));
  for (let i = 0; i < core.length; i += perTurn) chunks.push(core.slice(i, i + perTurn));
  chunks.forEach((c, i) => turns.push({ title: t.featuresTurn(i + 1, chunks.length), lines: withCriteria(c) }));

  const ai = by("ai");
  if (ai) turns.push({ title: ai.title, lines: [...withCriteria(ai.features), t.aiLine] });

  const measure = by("measure");
  if (measure) turns.push({ title: measure.title, lines: [...withCriteria(measure.features), t.measureLine] });

  const launch = by("launch");
  turns.push({ title: launch?.title ?? t.check, lines: finalCheckFor(s) });
  return turns;
}

function masterLovable(s: StudioState): string {
  const t = W[s.lang];
  const road = roadmapFor(s);
  const team = teamBody(s);
  const pitch = one(s.pitch);
  const brief = briefPairs(s);
  const gaps = gapLines(s);
  const turns = turnsFor(s, road).map((turn, i) => `### ${t.turn(i + 1, turn.title)}\n${turn.lines.map((l) => `- ${l}`).join("\n")}`);
  return [
    `${t.lovableTitle(nameOf(s))}${pitch ? `\n> ${pitch}` : ""}`,
    `${t.lovableIntro} ${t.answerLang}`,
    ...(brief.length ? [`## ${t.project}\n${brief.map(([k, v]) => `- ${k}: ${v}`).join("\n")}`] : []),
    `## ${t.techShort}\n${techBody(s, { intro: false })}${techList(s).length ? `\n${t.toolFallback}` : ""}`,
    `## ${t.rules}\n${rulesBody(s)}`,
    ...(team ? [`## ${t.team}\n${team}`] : []),
    `## ${t.turns}\n${turns.join("\n\n")}`,
    `## ${t.bars}\n${barLines(s, expertsOf(s)).join("\n")}`,
    ...(gaps.length ? [`## ${t.gaps}\n${t.gapsIntro}\n${gaps.map((g) => `- ${g}`).join("\n")}`] : []),
  ].join("\n\n");
}

/** Features that get their acceptance criterion in the v0 prompt; the rest are named only, to stay within v0's prompt limit. */
const V0_DETAILED = 10;

function masterV0(s: StudioState): string {
  const t = W[s.lang];
  const pitch = one(s.pitch);
  const role = one(s.audience.role);
  const pain = one(s.audience.pain);
  const desc = one(s.description);
  // The screen turn 1 builds carries its acceptance criterion there, and is not asked for again in a later turn.
  const fam = familyOf(s);
  const first = fam === "automation" || fam === "content" ? "" : mainScreen(s);
  const firstCriterion = first ? criteriaFor(first, s.lang) : "";
  const later = first ? s.features.filter((f) => f !== first) : s.features;
  const detailedCount = V0_DETAILED - (firstCriterion ? 1 : 0);
  const detailed = later.slice(0, detailedCount);
  const rest = later.slice(detailedCount);
  const ui = expertsOf(s).filter((e) => UI_EXPERTS.includes(e.id));
  const lines = stackLines(s);
  // v0 builds the web UI: a mobile app next to it, like every other layer, is "outside the UI".
  const front = lines.filter((l) => l.role === "frontend").map((l) => l.name);
  const outside = lines.filter((l) => l.role !== "frontend").map((l) => `${l.label}: ${l.name}`);
  if (s.payments.length) outside.push(`${t.payments}: ${paymentNames(s.payments)}`);
  const team = teamBody(s);
  return [
    `${t.v0Title(nameOf(s))}${pitch ? `\n> ${pitch}` : ""}`,
    [...(role ? [`${t.v0User}: ${[role, pain ? `${t.pain}: ${pain}` : ""].filter(Boolean).join(" · ")}`] : pain ? [`${t.painAlone}: ${pain}`] : []), ...(desc ? [`${t.v0Product}: ${trimWords(desc, 60)}`] : []), t.answerLang].join("\n"),
    `${t.v0Now}\n${shellTurn(s)
      .lines.map((l, i) => `${i + 1}. ${l}`)
      .join("\n")}${firstCriterion ? `\n${t.v0NowCriterion(firstCriterion)}` : ""}`,
    `${t.v0Rules}:\n${[t.v0RuleTech((front.length ? front : s.frontend).join(", ")), ...t.v0RuleList].map((l) => `- ${l}`).join("\n")}`,
    ...(team ? [`${t.team}:\n${team}`] : []),
    ...(detailed.length ? [`${t.v0Later}\n${scopeList(s, detailed, 2).join("\n")}${rest.length ? `\n${t.v0More}: ${rest.join(", ")}` : ""}`] : []),
    t.v0Last,
    ...(ui.length ? [`${t.v0Bars}:\n${barLines(s, ui).join("\n")}`] : []),
    ...(outside.length ? [`${t.v0Outside}: ${outside.join(" · ")}`] : []),
  ].join("\n\n");
}

/* ------------------------------------------------------------------ */
/*  Public API (same shape as v1)                                      */
/* ------------------------------------------------------------------ */

/** The whole master prompt in the state's format. */
export function buildMegaPrompt(s0: StudioState): string {
  const s = effective(s0);
  switch (s.format) {
    case "Claude XML":
      return masterXml(s);
    case "Cursor Rules":
      return masterCursor(s);
    case "v0":
      return masterV0(s);
    case "Lovable/Bolt":
      return masterLovable(s);
    default:
      return masterMarkdown(s);
  }
}

/** Overview of a master prompt: title, pitch, size and the roadmap's step titles (format-independent). */
export function buildMegaHeader(s0: StudioState): string {
  const s = effective(s0);
  const t = W[s.lang];
  const road = roadmapFor(s);
  const pitch = one(s.pitch);
  return [
    `# ${nameOf(s)} — Master Build Prompt${pitch ? `\n> ${pitch}` : ""}`,
    t.headType(projectTypeName(s.projectType), s.experts.length, s.features.length, road.length),
    `${t.headRoad}:\n${road.map((st) => `${st.n}. ${st.title}`).join("\n")}`,
  ].join("\n\n");
}

/** What the Mega Chain panel shows: the master prompt itself. */
export const buildMegaPreview = buildMegaPrompt;

/** The closing self-check of a master prompt, in the state's format. */
export function buildFinalCheck(s: StudioState): string {
  const body = finalBody(s);
  return s.format === "Claude XML" ? `<self_check scope="final">\n${body}\n</self_check>` : `## ${W[s.lang].check}\n${body}`;
}

/** The team-conventions section in the state's format ("" when no team conventions apply). */
export function buildTeamSection(s: StudioState): string {
  const body = teamBody(s);
  if (!body) return "";
  return s.format === "Claude XML" ? `<team_conventions team="${xmlAttr(s.team?.name ?? "")}">\n${body}\n</team_conventions>` : `## ${W[s.lang].team}\n${body}`;
}

function section(format: OutputFormat, lang: OutputLang, key: PromptSection, body: string, attrs = ""): string {
  if (format === "Claude XML") return `<${SECTION_TAG[key]}${attrs}>\n${body}\n</${SECTION_TAG[key]}>`;
  return `## ${SECTION_V2[lang][key]}\n${body}`;
}

/**
 * A self-contained prompt for one expert: role, the project, the task, technology, scope, rules, what to deliver and
 * a self-check. Used on its own (one expert at a time), so it repeats the project context by design.
 */
export function buildExpertPrompt(s: StudioState, expertId: string, opts: { selfCheck?: boolean } = {}): string {
  const e = EXPERTS.find((x) => x.id === expertId);
  if (!e) return "";
  const t = W[s.lang];
  const f = s.format;
  const xml = f === "Claude XML";
  const b = briefOf(e, s.lang);
  const pitch = one(s.pitch);
  const team = teamBody(s);
  const gaps = gapLines(s);
  const context = [
    `${t.projectLine}: ${nameOf(s)}${pitch ? ` — ${pitch}` : ""}`,
    ...briefPairs(s).map(([k, v]) => `${k}: ${v}`),
    ...(gaps.length ? [`${t.gaps}: ${gaps.join(" ")}`] : []),
  ].join("\n");
  const parts = [
    section(f, s.lang, "role", `${t.roleText(e)} ${t.answerLang}`, xml ? ` name="${xmlAttr(e.role)}" specialty="${xmlAttr(e.spec)}"` : ""),
    section(f, s.lang, "context", context),
    ...(team ? [section(f, s.lang, "team", team, xml ? ` team="${xmlAttr(s.team?.name ?? "")}"` : "")] : []),
    section(f, s.lang, "task", b.task),
    section(f, s.lang, "arch", techBody(s, { notes: !NON_TECHNICAL.has(e.id) })),
    section(f, s.lang, "features", scopeBody(s)),
    section(f, s.lang, "constraints", rulesBody(s)),
    section(f, s.lang, "output", [`${t.deliver}: ${b.deliver}`, `${t.format}: ${t.formatText}`, `${t.doneWhen}: ${b.done}`].join("\n")),
    ...(opts.selfCheck === false ? [] : [section(f, s.lang, "check", t.selfCheck.join("\n"))]),
  ];
  if (xml) return `<prompt>\n${parts.join("\n\n")}\n</prompt>`;
  const note = f === "Cursor Rules" ? t.noteCursor : f === "v0" ? t.noteV0 : f === "Lovable/Bolt" ? t.noteLovable : "";
  return [`# ${nameOf(s)} — ${e.role}${note ? `\n> ${note}` : ""}`, ...parts].join("\n\n");
}

/** Token estimate from the real master prompt (Turkish needs more tokens per character than English). */
export function estimateTokens(s: StudioState): number {
  const chars = buildMegaPrompt(s).length;
  return Math.max(10, Math.round(chars / (s.lang === "TR" ? 3 : 3.8) / 10) * 10);
}

/** An expert's task in the output language (the knowledge-base brief, or the catalog's own text when it was rewritten). */
export const expertTask = (e: Expert, lang: OutputLang): string => briefOf(e, lang).task;

/** Opening line of the CLAUDE.md export, in the output language. */
export const claudeMdIntro = (s: StudioState): string => W[s.lang].claudeIntro;

/** The roadmap of a project (the Studio's Mega Chain panel and the sample pages list its steps). */
export { roadmapFor };
export type { RoadmapStep };
