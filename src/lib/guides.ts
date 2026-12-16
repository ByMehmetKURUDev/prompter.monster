/**
 * Guide articles (/guides, /guides/[slug] and the /en twins). Plain data, rendered by GuidesView. Every article ends
 * with a call to action that opens the Studio with a matching project type or template.
 * Tool facts were checked against the vendors' public docs on 2026-12-16 (Cursor rules and AGENTS.md, Claude Code
 * CLAUDE.md, Lovable project instructions and Plan mode); keep claims general so they stay true as the tools change.
 */

export type GuideBlock = { p: string } | { ul: string[] } | { code: string };
export interface GuideSection {
  h: string;
  blocks: GuideBlock[];
}
export interface GuideText {
  title: string;
  description: string;
  lead: string;
  sections: GuideSection[];
  cta: string;
}
export interface Guide {
  slug: string;
  updated: string;
  /** Studio link the call to action opens (query string, without the /studio prefix). */
  studio: string;
  tr: GuideText;
  en: GuideText;
}

export const GUIDES: Guide[] = [
  {
    slug: "cursor-master-prompt",
    updated: "2026-12-16",
    studio: "?type=saas-dash",
    tr: {
      title: "Cursor için master prompt nasıl yazılır?",
      description: "Cursor'a projeyi tek seferde anlatan master prompt: bağlam, stack, kapsam, kurallar ve kabul kriterleri. Örnek yapı ve kalıcı kurallar için AGENTS.md.",
      lead: "Cursor'a \"bana bir SaaS yap\" demek, her oturumda aynı şeyleri yeniden anlatmak demek. Master prompt, projenin tamamını bir kez ve düzenli anlatır; Cursor her görevde aynı zemine basar.",
      sections: [
        {
          h: "Master prompt neyi çözer?",
          blocks: [
            { p: "AI kodlama araçları en çok bağlam eksik olduğunda hata yapar: yanlış kütüphane seçer, var olan bir yapıyı baştan yazar ya da kapsam dışına taşar. Master prompt bu bağlamı tek bir metinde toplar: ne yapıyoruz, kimin için, hangi teknolojiyle, neyi yapmıyoruz ve iş ne zaman bitmiş sayılır." },
          ],
        },
        {
          h: "İyi bir master prompt'un bölümleri",
          blocks: [
            {
              ul: [
                "Ürün: bir cümlelik tanım, hedef kullanıcı ve çözdüğü sorun.",
                "Kapsam: MVP'de olanlar ve bilerek dışarıda bırakılanlar.",
                "Stack: framework, veritabanı, kimlik doğrulama, ödeme ve barındırma; sürümleriyle.",
                "Veri modeli: ana tablolar ve ilişkiler.",
                "Kurallar: kod stili, klasör yapısı, test beklentisi, güvenlik (yetki kontrolü sunucuda, gizli anahtar kodda yok).",
                "Kabul kriterleri: her özellik için \"bitti\" sayılmanın ölçülebilir şartı.",
                "Çalışma şekli: önce plan yaz, sonra küçük adımlarla kodla, her adımda testleri çalıştır.",
              ],
            },
          ],
        },
        {
          h: "Kalıcı kurallar: AGENTS.md ve proje kuralları",
          blocks: [
            { p: "Cursor, proje kökündeki AGENTS.md dosyasını ve .cursor/rules klasöründeki proje kurallarını her oturumda ajana verir. Her görevde geçerli olan kuralları (stack, kod stili, güvenlik) buraya koy; tek seferlik görev anlatımını sohbete yaz. Böylece master prompt'u her seferinde yapıştırman gerekmez." },
            { code: "# AGENTS.md\n## Ürün\nKüçük ekipler için iş takip aracı. MVP: proje, görev, pano görünümü.\n## Stack\nNext.js (App Router), PostgreSQL, Better Auth.\n## Kurallar\n- Her veri erişiminde kullanıcı yetkisi sunucuda kontrol edilir.\n- Gizli anahtarlar yalnız ortam değişkeninde.\n- Her özellik için en az bir test.\n## Bitti tanımı\nTestler geçer, tip denetimi temiz, kabul kriterleri karşılanır." },
          ],
        },
        {
          h: "Büyük işi görevlere böl",
          blocks: [
            { p: "Tek bir dev prompt yerine planı görevlere ayır: PRD, tasarım sistemi, veri modeli, kimlik doğrulama ve ödeme, çekirdek özellikler, test ve yayın. Her görevi ayrı ver; ajan bitirince kabul kriterlerine göre kendi kodunu denetlesin. Prompter.Monster'ın proje alanı bunu hazır verir: her görev için iş promptu, doğrulama promptu ve PR açıklaması." },
          ],
        },
        {
          h: "Sık yapılan hatalar",
          blocks: [
            {
              ul: [
                "Stack'i yazmamak: ajan kendi favorisini seçer.",
                "\"Dışarıda kalanlar\" listesi olmadan başlamak: kapsam sessizce büyür.",
                "Kabul kriteri yazmamak: \"çalışıyor gibi\" kod birikir.",
                "Her şeyi tek mesajda istemek: ajan bağlamı kaybeder, önceki kararları unutur.",
              ],
            },
          ],
        },
      ],
      cta: "Master prompt'unu 4 adımda oluştur",
    },
    en: {
      title: "How to write a master prompt for Cursor",
      description: "A master prompt that explains the whole project to Cursor once: context, stack, scope, rules and acceptance criteria. A sample structure, plus AGENTS.md for rules that stick.",
      lead: "Telling Cursor \"build me a SaaS\" means explaining the same things again every session. A master prompt describes the whole project once, in order, so every task starts from the same ground.",
      sections: [
        {
          h: "What a master prompt solves",
          blocks: [
            { p: "AI coding tools make most of their mistakes when context is missing: they pick the wrong library, rewrite something that already exists, or wander out of scope. A master prompt puts that context in one text: what we are building, for whom, with which stack, what we are not building, and when the work counts as done." },
          ],
        },
        {
          h: "The parts of a good master prompt",
          blocks: [
            {
              ul: [
                "Product: a one-sentence definition, the target user and the problem it solves.",
                "Scope: what is in the MVP and what is deliberately left out.",
                "Stack: framework, database, auth, payments and hosting, with versions.",
                "Data model: the main tables and their relations.",
                "Rules: code style, folder structure, testing expectations, security (authorization on the server, no secrets in code).",
                "Acceptance criteria: a measurable condition for each feature to count as done.",
                "Way of working: write a plan first, then code in small steps, run the tests at each step.",
              ],
            },
          ],
        },
        {
          h: "Rules that stick: AGENTS.md and project rules",
          blocks: [
            { p: "Cursor gives the agent the AGENTS.md file in your project root and the project rules in .cursor/rules in every session. Put the rules that apply to every task (stack, code style, security) there, and write the one-off task in the chat. That way you don't paste the master prompt every time." },
            { code: "# AGENTS.md\n## Product\nIssue tracker for small teams. MVP: projects, tasks, board view.\n## Stack\nNext.js (App Router), PostgreSQL, Better Auth.\n## Rules\n- Every data access checks the user's permission on the server.\n- Secrets live in environment variables only.\n- At least one test per feature.\n## Definition of done\nTests pass, type check is clean, acceptance criteria are met." },
          ],
        },
        {
          h: "Split big work into tasks",
          blocks: [
            { p: "Instead of one giant prompt, split the plan into tasks: PRD, design system, data model, auth and payments, core features, testing and launch. Give each task on its own, and when the agent finishes, have it check its own code against the acceptance criteria. Prompter.Monster's project space gives you this ready-made: a task prompt, a verification prompt and a PR description for every task." },
          ],
        },
        {
          h: "Common mistakes",
          blocks: [
            {
              ul: [
                "Leaving out the stack: the agent picks its own favourite.",
                "Starting without an \"out of scope\" list: the scope quietly grows.",
                "No acceptance criteria: code that only \"seems to work\" piles up.",
                "Asking for everything in one message: the agent loses context and forgets earlier decisions.",
              ],
            },
          ],
        },
      ],
      cta: "Build your master prompt in 4 steps",
    },
  },
  {
    slug: "claude-code-claude-md",
    updated: "2026-12-16",
    studio: "?type=ai-agents",
    tr: {
      title: "Claude Code için CLAUDE.md nasıl hazırlanır?",
      description: "Claude Code'un her oturumda okuduğu CLAUDE.md dosyasına ne yazılır, ne yazılmaz; proje bağlamı, komutlar ve kurallar için örnek yapı.",
      lead: "Claude Code, proje klasöründeki CLAUDE.md dosyasını her oturumda okur. Bu dosya ajanın proje hafızasıdır: doğru yazılırsa her görevde aynı şeyleri anlatmazsın.",
      sections: [
        {
          h: "CLAUDE.md'ye ne yazılır?",
          blocks: [
            {
              ul: [
                "Projenin bir paragraflık özeti ve hedef kullanıcısı.",
                "Sık kullanılan komutlar: kurulum, geliştirme sunucusu, test, tip denetimi, derleme.",
                "Klasör yapısı ve önemli dosyalar.",
                "Kurallar: kod stili, isimlendirme, test beklentisi, yasaklar (ör. ana dala doğrudan yazma).",
                "Alan bilgisi: iş kuralları, terimler, dikkat edilmesi gereken tuzaklar.",
              ],
            },
          ],
        },
        {
          h: "Ne yazılmaz?",
          blocks: [
            {
              ul: [
                "Gizli anahtarlar, şifreler, müşteri verisi: dosya depoya girer.",
                "Tek seferlik görev anlatımı: o sohbete yazılır.",
                "Koddan okunabilen uzun ayrıntılar: dosya kısa kalınca ajan onu daha iyi uygular.",
              ],
            },
          ],
        },
        {
          h: "Başlangıç için iskelet",
          blocks: [
            { p: "Claude Code'da /init komutu kodu tarayıp bir başlangıç CLAUDE.md'si önerir; onu kendi kurallarınla düzelt. Sıfırdan yazıyorsan şu iskelet yeter:" },
            { code: "# Proje\nFreelancer'lar için fatura ve tahsilat takibi.\n\n## Komutlar\n- npm run dev — geliştirme sunucusu\n- npm test — testler\n- npm run typecheck — tip denetimi\n\n## Kurallar\n- Her değişiklikten sonra testleri ve tip denetimini çalıştır.\n- Yetki kontrolü sunucuda; istemciye güvenme.\n- Veritabanı değişiklikleri yalnız migration dosyasıyla.\n\n## Bitti tanımı\nTestler geçer, kabul kriterleri karşılanır, PR açıklaması yazılır." },
          ],
        },
        {
          h: "Master prompt ile birlikte kullanmak",
          blocks: [
            { p: "CLAUDE.md kalıcı kuralları taşır; master prompt ise projenin tamamını ve plan sırasını. Prompter.Monster'da projeni anlatınca master prompt'u, görev planını ve her görev için iş ve doğrulama promptlarını alırsın; ajanını MCP ile bağlarsan sıradaki görevi kendisi çeker ve durumunu günceller." },
          ],
        },
      ],
      cta: "Projeni anlat, planı ve promptları al",
    },
    en: {
      title: "How to set up CLAUDE.md for Claude Code",
      description: "What to put in the CLAUDE.md file Claude Code reads every session and what to leave out, with a sample structure for project context, commands and rules.",
      lead: "Claude Code reads the CLAUDE.md file in your project folder in every session. It is the agent's project memory: written well, it saves you from explaining the same things in every task.",
      sections: [
        {
          h: "What goes in CLAUDE.md",
          blocks: [
            {
              ul: [
                "A one-paragraph summary of the project and its target user.",
                "Common commands: install, dev server, tests, type check, build.",
                "Folder structure and the important files.",
                "Rules: code style, naming, testing expectations, things never to do (e.g. writing straight to the main branch).",
                "Domain knowledge: business rules, terms, known pitfalls.",
              ],
            },
          ],
        },
        {
          h: "What stays out",
          blocks: [
            {
              ul: [
                "Secret keys, passwords, customer data: the file goes into the repository.",
                "One-off task descriptions: those belong in the chat.",
                "Long details the code already shows: a short file gets followed better.",
              ],
            },
          ],
        },
        {
          h: "A starting skeleton",
          blocks: [
            { p: "In Claude Code, the /init command scans the code and suggests a first CLAUDE.md; edit it with your own rules. If you are starting from scratch, this skeleton is enough:" },
            { code: "# Project\nInvoicing and payment tracking for freelancers.\n\n## Commands\n- npm run dev — dev server\n- npm test — tests\n- npm run typecheck — type check\n\n## Rules\n- Run the tests and type check after every change.\n- Authorization happens on the server; never trust the client.\n- Database changes only through migration files.\n\n## Definition of done\nTests pass, acceptance criteria are met, a PR description is written." },
          ],
        },
        {
          h: "Using it with a master prompt",
          blocks: [
            { p: "CLAUDE.md carries the lasting rules; the master prompt carries the whole project and the order of the plan. Describe your project in Prompter.Monster and you get the master prompt, the task plan, and a task and verification prompt for each task; connect your agent over MCP and it pulls the next task itself and updates its status." },
          ],
        },
      ],
      cta: "Describe your project, get the plan and prompts",
    },
  },
  {
    slug: "lovable-first-prompt",
    updated: "2026-12-16",
    studio: "?type=landing",
    tr: {
      title: "Lovable'da ilk prompt: ilk seferde doğru uygulama",
      description: "Lovable'da ilk mesajda ne yazılmalı: ürün, sayfalar, veri, tasarım yönü ve kapsam. Plan modu ve proje talimatlarıyla küçük adımlarla ilerleme.",
      lead: "Lovable ilk mesajdan bütün bir uygulama kurar. Bu yüzden ilk prompt, sonraki her düzeltmenin zeminidir: eksik başlarsan sonra yamalarla uğraşırsın.",
      sections: [
        {
          h: "İlk mesajda olması gerekenler",
          blocks: [
            {
              ul: [
                "Ürün ve kullanıcı: kim, neyi, neden kullanıyor.",
                "Sayfalar ve akışlar: giriş, pano, ayarlar gibi; her birinde ne var.",
                "Veri: hangi kayıtlar tutulacak ve kim neyi görebilecek.",
                "Tasarım yönü: ton, renkler, örnek aldığın sitelerin tarzı.",
                "Kapsam dışı: ilk sürümde istemediklerin.",
              ],
            },
          ],
        },
        {
          h: "Önce plan, sonra kod",
          blocks: [
            { p: "Lovable'ın Plan modu kod yazmadan önce yaklaşımı konuşmana izin verir; ondan sana soru sormasını iste, planı onaylayınca kodlamaya geç. Hata çıktığında da önce Plan modunda nedenini araştırtmak, doğrudan düzelttirmekten daha az kredi harcatır." },
          ],
        },
        {
          h: "Kalıcı talimatlar",
          blocks: [
            { p: "Projeye özel bilgileri (ürün amacı, veri şeması, terimler, entegrasyonlar) projenin talimatlarına, birden çok projede geçerli kuralları (kütüphane tercihleri, kod stili) çalışma alanı talimatlarına yaz. Böylece her mesajda tekrar etmezsin." },
          ],
        },
        {
          h: "Küçük döngülerle ilerle",
          blocks: [
            { p: "Her mesajda tek bir özellik iste, sonucu kullanıcı gibi dene, sonra bir sonrakine geç. Veritabanını, veriler kalıcı olmak zorunda kaldığında ekle. Prompter.Monster'da \"Lovable/Bolt\" formatını seçersen master prompt bu araçlara uygun biçimde çıkar ve görev planı hangi sırayla ilerleyeceğini gösterir." },
          ],
        },
      ],
      cta: "Lovable için prompt'unu oluştur",
    },
    en: {
      title: "Your first prompt in Lovable: the right app the first time",
      description: "What to put in your first Lovable message: product, pages, data, design direction and scope. Moving in small steps with Plan mode and project instructions.",
      lead: "Lovable builds a whole app from the first message. That makes the first prompt the ground every later fix stands on: start incomplete and you spend the rest of the project patching.",
      sections: [
        {
          h: "What the first message needs",
          blocks: [
            {
              ul: [
                "Product and user: who uses it, for what, and why.",
                "Pages and flows: sign-in, dashboard, settings and so on, and what each one holds.",
                "Data: which records are kept and who can see what.",
                "Design direction: tone, colours, the style of sites you like.",
                "Out of scope: what you don't want in the first version.",
              ],
            },
          ],
        },
        {
          h: "Plan first, then code",
          blocks: [
            { p: "Lovable's Plan mode lets you talk through the approach before any code is written; ask it to ask you questions, and switch to building once you approve the plan. When something breaks, having it investigate the cause in Plan mode first usually costs fewer credits than asking for a fix straight away." },
          ],
        },
        {
          h: "Instructions that stick",
          blocks: [
            { p: "Put project-specific knowledge (the app's purpose, data schema, terms, integrations) in the project instructions, and rules that apply across projects (preferred libraries, code style) in the workspace instructions, so you don't repeat them in every message." },
          ],
        },
        {
          h: "Move in small loops",
          blocks: [
            { p: "Ask for one feature per message, try the result as a user would, then move on. Add the database once data has to survive. In Prompter.Monster, pick the \"Lovable/Bolt\" format and the master prompt comes out shaped for these tools, with a task plan that shows the order to build in." },
          ],
        },
      ],
      cta: "Build your prompt for Lovable",
    },
  },
  {
    slug: "turkiye-saas-kvkk-efatura-iyzico",
    updated: "2026-12-16",
    studio: "?template=parasut",
    tr: {
      title: "Türkiye'de SaaS: iyzico, e-Fatura ve KVKK'yı AI ile kurmak",
      description: "Türkiye'de satış yapacak bir SaaS'ta ödeme (iyzico/PayTR), e-Fatura/e-Arşiv ve KVKK için AI kodlama aracına ne söylemeli; kontrol listesi ve sık hatalar.",
      lead: "AI kodlama araçları varsayılan olarak Stripe ve ABD odaklı düzen kurar. Türkiye'de satış yapacaksan bunu baştan söylemen gerekir; sonradan değiştirmek ödeme, fatura ve veri akışının tamamına dokunur.",
      sections: [
        {
          h: "Ödeme: iyzico ya da PayTR",
          blocks: [
            {
              ul: [
                "Üye işyeri başvurusunu erken yap: evrak ve onay günler sürebilir, kodu bekletmesin.",
                "3D Secure akışını ve ödeme sonucu bildirimini (callback/webhook) sunucuda doğrulat; tarayıcıdan gelen \"başarılı\" bilgisine güvenme.",
                "Bildirim tekrar gelse de bir kez işlensin (idempotent); iade ve iptali test ortamında uçtan uca dene.",
              ],
            },
          ],
        },
        {
          h: "e-Fatura ve e-Arşiv",
          blocks: [
            { p: "Fatura kesimini bir özel entegratör üzerinden yap ve ödeme onaylandıktan sonra kuyruğa al; entegratör o an yanıt vermezse yeniden denensin. Entegratörün test ortamını erken iste. Hangi belgenin (e-Fatura ya da e-Arşiv) kesileceği müşterinin durumuna bağlıdır; bunu mali müşavirinle netleştir." },
          ],
        },
        {
          h: "KVKK",
          blocks: [
            {
              ul: [
                "Aydınlatma metni sitede ve kayıt formunun yanında.",
                "Açık rıza yalnız gerektiği yerde (pazarlama iletisi, yurt dışına aktarım) ve ayrı onay kutusuyla.",
                "Veri indirme ve hesap silme yolu.",
                "Veri işleyenler listesi (barındırma, e-posta, ödeme, analitik) ve yurt dışına aktarım dayanağı.",
                "Kişisel veriyi loglara yazma.",
              ],
            },
            { p: "Bu liste hukuki danışmanlık değildir; yayından önce bir uzmana kontrol ettir." },
          ],
        },
        {
          h: "AI aracına nasıl söylenir?",
          blocks: [
            { p: "Master prompt'ta ödeme sağlayıcısını, fatura entegrasyonunu ve KVKK gereklerini açıkça yaz; kabul kriterlerine \"ödeme sonucu sunucuda doğrulanır\", \"fatura ödeme onayından sonra kesilir\" gibi maddeler koy. Prompter.Monster'ın Türkiye şablonları (pazaryeri, hızlı market, ön muhasebe, ilan sitesi, hizmet pazaryeri) bunları hazır getirir; proje alanındaki Türkiye sekmesi kontrol listesini işaretlemeni sağlar." },
          ],
        },
      ],
      cta: "Ön muhasebe şablonuyla başla",
    },
    en: {
      title: "Building a SaaS for Turkey: iyzico, e-invoicing and KVKK with AI",
      description: "What to tell your AI coding tool when the SaaS will sell in Turkey: payments (iyzico/PayTR), e-invoicing and KVKK data protection, with a checklist and common mistakes.",
      lead: "AI coding tools default to Stripe and a US-centric setup. If you will sell in Turkey, say so from the start; changing it later touches the whole payment, invoicing and data flow.",
      sections: [
        {
          h: "Payments: iyzico or PayTR",
          blocks: [
            {
              ul: [
                "Apply for the merchant account early: paperwork and approval can take days, so don't let the code wait.",
                "Verify the 3D Secure flow and the payment result notification (callback/webhook) on the server; never trust a \"success\" coming from the browser.",
                "Process a repeated notification only once (idempotent), and test refunds and cancellations end to end in the sandbox.",
              ],
            },
          ],
        },
        {
          h: "e-Invoice and e-Archive",
          blocks: [
            { p: "Issue invoices through a licensed e-invoice provider, queued after the payment is confirmed, so they are retried if the provider doesn't answer. Ask for the provider's test environment early. Which document applies (e-Invoice or e-Archive) depends on the customer; settle this with your accountant." },
          ],
        },
        {
          h: "KVKK (Turkey's data protection law)",
          blocks: [
            {
              ul: [
                "A privacy notice on the site and next to the sign-up form.",
                "Explicit consent only where required (marketing messages, transfers abroad), as a separate checkbox.",
                "A way to export data and delete the account.",
                "A list of processors (hosting, email, payments, analytics) and the basis for transfers abroad.",
                "No personal data in logs.",
              ],
            },
            { p: "This list is not legal advice; have an expert review it before launch." },
          ],
        },
        {
          h: "How to tell the AI tool",
          blocks: [
            { p: "State the payment provider, the invoicing integration and the KVKK requirements plainly in the master prompt, and add acceptance criteria such as \"the payment result is verified on the server\" and \"the invoice is issued after payment confirmation\". Prompter.Monster's Turkey templates (marketplace, quick commerce, bookkeeping, classifieds, local services) come with these built in, and the Turkey tab in the project space lets you tick off the checklist." },
          ],
        },
      ],
      cta: "Start with the bookkeeping template",
    },
  },
];

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
