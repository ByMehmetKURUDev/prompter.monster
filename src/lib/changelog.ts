/**
 * Product changelog — newest first. `title` / `items` are the admin notes (Turkish, may name migrations and
 * internals; shown in /admin). `public` is the user-facing wording for the public "Yenilikler" page
 * (/changelog, /en/changelog and their RSS feeds); a release without it stays admin-only.
 * Add an entry at the top with each release. Server-side only: don't import this into client components.
 */
export interface ChangelogNote {
  title: string;
  items: string[];
}

export interface ChangelogEntry {
  version: string;
  date: string; // ISO
  title: string;
  items: string[];
  /** Setting keys introduced with this release (rendered as quick links in the panel). */
  settings?: string[];
  /** Public notes in both languages (no internals: no migrations, RPCs, admin pages). */
  public?: { tr: ChangelogNote; en: ChangelogNote };
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "4.33",
    date: "2026-12-26",
    title: "Higgsfield ile üret: kendi anahtarınla, kendi bilgisayarında, anahtar bize gelmez",
    items: [
      "Proje alanı → Video altına 'Higgsfield ile üret': tek bir Node.js dosyası (src/lib/higgsfield-script.ts) iner; HF_API_KEY_ID / HF_API_KEY_SECRET ortam değişkenleriyle tüm sahneleri sırayla üretir (POST model uç noktası → /requests/{id}/status yoklama → MP4 indirme), önce sahne sayısı ve süreyle onay ister.",
      "Neden bilgisayarda: Higgsfield API'si tarayıcıya kapalı (CORS yok) ve anahtar sunucu tarafı için; anahtarı sunucumuzdan geçirmemek için. Sahne başına sabit Idempotency-Key: ağ hatasından sonra tekrar çalıştırmak iki kez ödetmez. Varsayılan Seedance 2.0, 720p, sessiz; --model, --resolution, --audio seçenekleri.",
      "Testler: tests/higgsfield-script.test.ts (geçerli JS, anahtarsız çıkış, sahte Higgsfield sunucusunda uçtan uca üretim).",
    ],
    public: {
      tr: { title: "Higgsfield ile üret", items: ["Tanıtım videosu paketinin tüm sahnelerini kendi Higgsfield anahtarınla, kendi bilgisayarında tek komutla üret. Anahtarın bize gelmez."] },
      en: { title: "Generate with Higgsfield", items: ["Generate every scene of the promo video pack with your own Higgsfield key on your own computer in one command. Your key never reaches us."] },
    },
  },
  {
    version: "4.32",
    date: "2026-12-26",
    title: "Monster Max satışa hazır (kapalı), sosyal pakete Facebook ve görsel adresi",
    items: [
      "Max ödeme altyapısı: subscriptions.tier ('pro' | 'max'), checkout'ta tier, Max varyantı LEMONSQUEEZY_VARIANT_MAX_MONTHLY / _YEARLY ya da mağazada adında 'Max' geçen ürün (fiyat tabanı: Pro fiyatıyla Max satılmaz). Webhook canlı Max aboneliğinde sahibin takımını 3 koltukla aktifleştirir, bitince yalnız ödemenin açtığı takımı 'pending'e alır; admin'in açtığı takıma dokunmaz (0028_max_tier.sql, sync_max_team, teams_sync_max tetikleyicisi). Migration öncesi webhook tier'sız kaydeder, olay kaybolmaz.",
      "Fiyat sayfası: satış açıkken Max kartında aylık / yıllık Max ödeme düğmeleri (MaxCta); kapalıyken eskisi gibi haber al bağlantısı. Pro abonesi Max'a müşteri portalından geçer (ikinci abonelik açılmaz).",
      "Sosyal paket: Facebook kanalı (uzun biçim) ve Mentalist'e gönderirken görsel adresi (Instagram / TikTok görselsiz gönderiyi reddeder; gerçek Mentalist hesabında doğrulandı). Testler: tests/billing-tier.test.ts.",
    ],
    public: {
      tr: { title: "Facebook ve görsel desteği", items: ["Sosyal medya paketine Facebook eklendi; Mentalist'e gönderirken gönderilere görsel ekleyebilirsin."] },
      en: { title: "Facebook and image support", items: ["The social media pack now includes Facebook, and you can attach an image when sending to Mentalist."] },
    },
  },
  {
    version: "4.31",
    date: "2026-12-26",
    title: "Planı kendi proje aracına aktar: CSV, kontrol listesi, JSON, webhook",
    items: [
      "Proje alanı → Plan altına 'Planı kendi aracına aktar': başlangıç tarihi seçilir, görevler iş günü takvimine yerleşir (hafta sonu atlanır), 'yalnızca MVP' seçeneği. src/lib/plan-export.ts.",
      "CSV (Summary, Description, Status, Phase, Estimate, Start date, Due date, Depends on, Labels; içe aktarma ekranında eşleştirilir), Markdown kontrol listesi (Notion / GitHub'a yapıştırınca yapılacaklar), JSON, webhook (Zapier / Make / n8n).",
      "StartHub'a doğrudan aktarma, ürün yayına çıkınca. Testler: tests/plan-export.test.ts.",
    ],
    public: {
      tr: { title: "Planı kendi aracına aktar", items: ["Proje planını tarihleriyle CSV, kontrol listesi ya da JSON olarak indir; webhook ile Zapier, Make veya n8n'e gönder."] },
      en: { title: "Send the plan to your own tool", items: ["Download the project plan with dates as CSV, a checklist or JSON, or send it to Zapier, Make or n8n by webhook."] },
    },
  },
  {
    version: "4.30",
    date: "2026-12-26",
    title: "Sosyal medya paketi ve kendi aracına gönderme: Mentalist, webhook, CSV / JSON",
    items: [
      "Proje alanına 'Sosyal' sekmesi: X, LinkedIn, Instagram, TikTok için 1 ya da 2 haftalık lansman takvimi (duyuru, sorun, özellik, nasıl kullanılır, perde arkası, soru, davet), kanal başına biçim (X ≤ 280), görsel önerisi. src/lib/social-pack.ts; AI yok, ağ yok.",
      "Mentalist'e gönder (src/lib/social-send.ts): kullanıcının Mentalist otomasyon API anahtarıyla, doğrudan tarayıcıdan; hesaplar /accounts ile gelir, gönderiler taslak (varsayılan) ya da takvim tarihine planlı düşer; external_reference ile tekrar göndermek kopya üretmez. Anahtar saklanmaz, sunucumuzdan geçmez.",
      "Webhook: her araç için (Zapier, Make, n8n, kendi sunucusu) paketin tamamı tek POST. CSV / JSON / Markdown indirme.",
      "Fikir kutusuna 'Sosyal medya' sekmesi: Proje alanı → Sosyal açılır. Testler: tests/social-pack.test.ts.",
    ],
    public: {
      tr: { title: "Sosyal medya paketi", items: ["Projen için 2 haftalık hazır gönderiler (X, LinkedIn, Instagram, TikTok). Kopyala, CSV indir ya da tek tıkla Mentalist'e veya webhook ile kendi aracına gönder."] },
      en: { title: "Social media pack", items: ["Two weeks of ready-to-post copy for your project (X, LinkedIn, Instagram, TikTok). Copy it, download a CSV, or send it to Mentalist or your own tool via webhook in one click."] },
    },
  },
  {
    version: "4.29",
    date: "2026-12-25",
    title: "Tanıtım videosu paketi: senaryo, sahneler, Higgsfield / Kling / Veo / Runway promptları",
    items: [
      "Proje alanına 'Video' sekmesi: süre (15 / 30 / 60 sn), format (9:16 / 1:1 / 16:9), ton (enerjik / sakin / kurumsal), araç seçimi. src/lib/video-pack.ts projeden senaryo, sahne süreleri, seslendirme, ekran yazısı ve sahne başına dört araç için prompt üretir (AI yok, ağ yok); paket .md olarak iner, pratik ipuçlarıyla.",
      "Fikir kutusuna 'Tanıtım videosu' sekmesi: gönderince Studio Proje alanı → Video'da açılır; proje tipi metinden seçilir.",
      "Video burada üretilmez; kullanıcı promptu kendi aracına yapıştırır. Testler: tests/video-pack.test.ts.",
    ],
    public: {
      tr: { title: "Tanıtım videosu paketi", items: ["Projen için senaryo, sahneler ve Higgsfield, Kling, Veo ve Runway'e yapıştırılacak promptlar: Proje alanı → Video ya da ana sayfadaki 'Tanıtım videosu' sekmesi."] },
      en: { title: "Promo video pack", items: ["A script, scenes and prompts to paste into Higgsfield, Kling, Veo and Runway for your project: Project space → Video, or the 'Promo video' tab on the home page."] },
    },
  },
  {
    version: "4.28",
    date: "2026-12-25",
    title: "Fikir kutusu: dosya ekle, GitHub'dan içe aktar, Plan modu, gelişmiş ayarlar, sesle yazma",
    items: [
      "Kutudaki '+' menüsü: Dosya ekle (metin ve kod dosyaları tarayıcıda okunur, toplam 8.000 karakter), GitHub'dan içe aktar (herkese açık deponun açıklaması, dili, konuları ve README'si; GitHub API'si tarayıcıdan, anahtarsız), Plan modu (Studio Proje alanı → Plan sekmesinde açılır), Gelişmiş ayarlar (çıktı dili TR/EN, format ChatGPT Markdown / Claude XML).",
      "Ekler, depo adı, plan modu ve ayarlar src/lib/idea-handoff.ts ile sessionStorage'dan (yalnız bu sekme) Studio'ya geçer; ekler Studio'da 'Açıklama' alanına yazılır. Sunucuya hiçbir şey gitmez.",
      "Mikrofon düğmesi (Web Speech API, tr-TR / en-US): konuştukça kutu dolar; desteklemeyen tarayıcıda düğme görünmez. Not: ses tanımayı tarayıcı yapar (Chrome'da Google).",
      "idea_start olayına plan ve ek bilgisi eklendi. Testler: parseGithubRepo, TEXT_FILE.",
    ],
    public: {
      tr: { title: "Fikir kutusuna dosya, GitHub, Plan modu ve sesle yazma", items: ["Fikrine dosya ekleyebilir ya da GitHub deposunu içe aktarabilirsin.", "Plan modu açıkken doğrudan görevler, sıra ve MVP süresiyle proje planı açılır.", "Mikrofona basıp fikrini sesle anlatabilirsin."] },
      en: { title: "Files, GitHub, Plan mode and dictation in the idea box", items: ["Attach a file to your idea or import a GitHub repository.", "With Plan mode on, you land on the project plan with tasks, order and MVP time.", "Press the microphone and describe your idea out loud."] },
    },
  },
  {
    version: "4.27",
    date: "2026-12-25",
    title: "Ana sayfada fikir kutusu: yaz, Studio planı ve promptu hazırlasın",
    items: [
      "Ana sayfa hero'suna fikir kutusu (IdeaBox): Web uygulaması / Mobil uygulama / AI ajanı / Açılış sayfası sekmeleri, 600 karakterlik alan, Enter ile gönder, 5 örnek fikir düğmesi (TR/EN).",
      "Gönderince /studio?idea=…&kind=… açılır: src/lib/idea-detect.ts metinden proje tipini anahtar kelimeyle seçer (AI yok, ağ yok); tipin uzmanları, stack'i ve özellikleri yüklenir, fikir pitch'e, kısa hali ada yazılır, 4. adımda çıktı kendiliğinden üretilir. Fikir sunucuya gönderilmez; adres çubuğundan hemen silinir.",
      "Yeni ölçüm olayı idea_start (proje tipi ve sekme; metin sayılmaz). Sol menüdeki 'AI düğmeleri yakında' başlığı 'AI düğmeleri ücretsiz' oldu.",
      "Testler: tests/idea-detect.test.ts (tip seçimi, sekme önceliği, her tipin preset'i olması, ad kısaltma).",
    ],
    public: {
      tr: { title: "Fikrini yaz, plan ve prompt hazır", items: ["Ana sayfadaki kutuya fikrini yaz: proje tipi otomatik seçilir, Studio planı ve build promptunu hemen hazırlar. Ücretsiz, kayıt gerekmez; fikrin tarayıcında kalır."] },
      en: { title: "Type your idea, get the plan and prompt", items: ["Type your idea into the box on the home page: the project type is picked for you and the Studio prepares the plan and build prompt right away. Free, no sign-up; your idea stays in your browser."] },
    },
  },
  {
    version: "4.26",
    date: "2026-12-17",
    title: "Fiyat sayfası: Monster Max ($59) ve kendi anahtarınla ücretsiz AI",
    items: [
      "Fiyat sayfasına üçüncü kart: Monster Max $59/ay ($590/yıl), Pro'nun hepsi + 3 kişilik takım (sen + 2 üye), takım kütüphanesi ve kuralları, öncelikli destek. Pro gibi 'Yakında'; satın alma yok, 'haber al' e-postası. Karşılaştırma tablosuna MAX sütunu ve takım satırı.",
      "AI sunucu tarafında kapalıyken 'AI düğmeleri yakında' kutusu yerine 'AI ücretsiz, özellikler plana göre': düğmeler kendi anahtarla (BYOK) çalışır, ücret yok. Tablo ve SSS buna göre.",
      "Fiyat sayfası meta açıklamaları (TR/EN) güncellendi: kredi vaadi kaldırıldı, Max eklendi. Ödeme (Lemon Squeezy canlı mod, Max ürünü) henüz bağlı değil.",
    ],
    public: {
      tr: { title: "Fiyatlar: Monster Max ve ücretsiz AI", items: ["Ekipler için Monster Max ($59/ay): Pro'nun hepsi + 3 kişilik takım. Pro ile birlikte satışa açılacak.", "AI düğmeleri her planda kendi AI anahtarınla ücretsiz; planlar Studio özelliklerini belirler."] },
      en: { title: "Pricing: Monster Max and free AI", items: ["Monster Max for teams ($59/mo): everything in Pro + a team of 3. It opens together with Pro.", "The AI buttons are free on every plan with your own AI key; plans set the Studio features."] },
    },
  },
  {
    version: "4.25",
    date: "2026-12-16",
    title: "Çerezsiz ölçüm (Yönetim → Trafik), rehber yazıları, vitrin",
    items: [
      "Çerezsiz ölçüm: /api/m (sayfa görüntüleme, dışarıdan giriş = ziyaret, dil, Studio olayları) gün bazında toplam sayar; cihaza hiçbir şey yazılmaz, IP/kimlik saklanmaz; botlar, DNT ve GPC sayılmaz. Migration 0027_site_stats.sql (site_stats, bump_site_stat yalnız service_role, admin_site_stats). Yönetim → Trafik: ziyaret, sayfa görüntüleme, Studio açılışı, üretim, kaynaklar, olaylar, en çok görülen sayfalar. track() olayları da sayılır: generate, template_open, project_space, byok_connect, share, pro_interest, sign_up, login, begin_checkout, purchase. Çerez Politikası'na açıklama eklendi.",
      "Rehberler: /guides ve /guides/[slug] (+ /en): Cursor için master prompt, Claude Code için CLAUDE.md, Lovable'da ilk prompt, Türkiye'de SaaS (iyzico, e-Fatura, KVKK). Article ve breadcrumb JSON-LD, site haritası, alt bilgide 'Yazılar'.",
      "Vitrin: ana sayfadaki topluluk kitleri öne çıkarılanları (Yönetim → Paylaşımlar ★) önce gösterir; galeride 3'ten az proje varsa yerine 6 hazır şablon çıkar.",
    ],
    public: {
      tr: {
        title: "Rehber yazıları ve ana sayfada hazır şablonlar",
        items: [
          "Yeni rehberler: Cursor için master prompt, Claude Code için CLAUDE.md, Lovable'da ilk prompt ve Türkiye'de SaaS kurarken iyzico, e-Fatura ve KVKK.",
          "Ana sayfada topluluğun öne çıkan projeleri ve hazır şablonlar.",
          "Ziyaretleri çerezsiz sayıyoruz: cihazına hiçbir şey yazılmaz, seni tanıtan bir bilgi saklanmaz.",
        ],
      },
      en: {
        title: "Guides and starter templates on the home page",
        items: [
          "New guides: a master prompt for Cursor, CLAUDE.md for Claude Code, your first Lovable prompt, and building a SaaS for Turkey with iyzico, e-invoicing and KVKK.",
          "The community's featured projects and starter templates on the home page.",
          "We now count visits without cookies: nothing is written to your device and nothing that identifies you is kept.",
        ],
      },
    },
  },
  {
    version: "4.24",
    date: "2026-12-16",
    title: "Araç seti ve proje alanı: kendi AI anahtarın, ajan MCP araçları, görev planı, mimari, maliyet, teklif; Türkiye paketi ve şablon sayfaları",
    items: [
      "Kendi AI anahtarın (BYOK): Studio → 'AI bağla' penceresi. Anthropic, OpenRouter, Groq, Mistral ya da OpenAI uyumlu özel adres (Ollama dahil). Anahtar yalnız tarayıcıda (localStorage pm.byok.v1) durur, sunucuya gitmez; Güçlendir, Stack öner ve İyileştir doğrudan sağlayıcıya gider, kredi düşmez. Enhance/Suggest sistem promptları src/lib/ai-prompts.ts'e taşındı (rotalar ve BYOK aynı metni kullanır).",
      "Proje alanı (Studio'da 'Oluştur | Proje alanı'): Genel bakış (ilerleme, sıradaki görev, MVP süresi tek kişi/paralel, riskler, son güncellemeler, değişiklik promptu), Plan (görevler, bağımlılıklar, MVP/v2, Gantt çubuğu, durum seçimi, görev promptu), Ajan hattı (Plan → Kapsam → Kod → Doğrulama → PR; görev, doğrulama ve PR promptları), Mimari (katmanlar + Mermaid), Maliyet (16 Aralık'ta kontrol edilen herkese açık fiyatlar, kaynak linkleriyle; 1.000 AI çağrısı tahmini), Sürümler (iki kayıtlı üretimin satır farkı), Türkiye (KVKK, İYS, mesafeli satış, e-Fatura, 3D Secure kontrol listesi), Teklif (ajans/serbest çalışan için gün ücreti ve payla teklif taslağı, .md indir). Bileşen ilk açılışta ayrı parça olarak yüklenir.",
      "Görev durumları: tarayıcıda pm.tasks.<proje> anahtarında; giriş yapılmış ve kayıtlı projede /api/projects/[id]/tasks ile hesaba yazılır. Migration 0026_project_tasks.sql (project_tasks tablosu, RLS 'own project tasks'); tablo yoksa API boş liste ve unavailable döner, arayüz tarayıcıda çalışmaya devam eder. Hesap dışa aktarma project_tasks'ı içerir.",
      "MCP 4.5.0: list_my_projects, get_project_plan, get_task (taskId verilmezse sıradaki açık görev; görev promptu, doğrulama ve PR şablonuyla) ve update_task_status (updated_by 'agent'). Geliştiriciler sayfasına 'Kendi ajanını bağla' bölümü (#agent) eklendi.",
      "Türkiye paketi: 5 yeni şablon (Trendyol tarzı pazaryeri, Getir tarzı hızlı market, Paraşüt tarzı ön muhasebe, Sahibinden tarzı ilan sitesi, Armut tarzı hizmet pazaryeri); iyzico/PayTR, KVKK, 3D Secure ve gerektiğinde e-Fatura hazır gelir. Toplam 20 şablon.",
      "Şablon sayfaları: /templates ve /templates/[id] (+ /en). Her sayfa şablonun fikir metnini, mimarisini, görev planını, başlangıç maliyetini ve özelliklerini gösterir; 'Studio'da aç' /studio?template=<id> ile şablonu yükler. Site haritasına ve alt bilgiye eklendi.",
      "Testler: plan/mimari/maliyet/BYOK/satır farkı için tests/plan.test.ts (tüm tipler × şablonlar × iki dil); şablon testi 20 şablonu bekler.",
    ],
    public: {
      tr: {
        title: "Proje alanı, kendi AI anahtarın ve Türkiye şablonları",
        items: [
          "Kendi AI anahtarını bağla: Anthropic, OpenRouter, Groq, Mistral ya da kendi sunucun. Anahtar yalnız tarayıcında kalır; Güçlendir, Stack öner ve İyileştir hemen açılır, kredi düşmez.",
          "Proje alanı: projen görevlere bölünür; her görevin promptu, kabul kriterleri, doğrulama promptu ve PR açıklaması hazır. Mimari şeması, başlangıç maliyeti, sürüm karşılaştırma ve değişiklik promptu da burada.",
          "Kendi kodlama ajanını bağla: ajanın MCP ile sıradaki görevi alır, işi bitirince durumunu günceller.",
          "Türkiye paketi: pazaryeri, hızlı market, ön muhasebe, ilan sitesi ve hizmet pazaryeri şablonları; iyzico/PayTR, KVKK ve e-Fatura hazır. KVKK ve e-Fatura kontrol listesi proje alanında.",
          "Ajans ve serbest çalışanlar için teklif taslağı: gün ücretini gir, plandan müşteriye gidecek teklifi indir.",
          "Hazır şablonların artık kendi sayfaları var: mimarisini, görev planını ve maliyetini görmeden önce incele.",
        ],
      },
      en: {
        title: "Project space, bring your own AI key, and Turkey templates",
        items: [
          "Bring your own AI key: Anthropic, OpenRouter, Groq, Mistral or your own server. The key stays in your browser; Enhance, Suggest a stack and Refine turn on right away, with no credits used.",
          "Project space: your project is split into tasks, each with its prompt, acceptance criteria, a verification prompt and a PR description. The architecture diagram, starting cost, version comparison and change prompt live here too.",
          "Connect your own coding agent: over MCP it picks up the next task and updates its status when the work is done.",
          "Turkey pack: marketplace, quick-commerce, bookkeeping, classifieds and local-services templates with iyzico/PayTR, KVKK and e-invoicing built in.",
          "A proposal draft for agencies and freelancers: enter your day rate and download the client proposal built from the plan.",
          "Starter templates now have their own pages: see the architecture, task plan and cost before you open one.",
        ],
      },
    },
  },
  {
    version: "4.23",
    date: "2026-12-16",
    title: "Studio düzeltmeleri: tek kalite puanı, komut paleti, gerçek şablonlar, mobil menü; tutarlı metinler; testler CI'da",
    items: [
      "Tek kalite puanı: Girdi Koçu dört adımı ölçer (fikir 75, stack 5, özellikler 10, uzmanlar 10 puan); adım çubuğu, 4. adım ve çıktı paneli aynı puanı ve aynı sözcüğü (Mükemmel / İyi / Gelişiyor / Başlangıç) gösterir. Eski 50–98'lik 'Quality' ölçeği ve sabit '%98 kalite skoru' yazısı kalktı. Adım çubuğundaki puana tıklamak Girdi Koçu'nu açar.",
      "Üst çubuk: sekmeler gerçek sayfalara gider (Build prompt'lar, Keşfet, Rehber, Fiyat); arama düğmesi ve Ctrl K / ⌘K komut paletini açar (işlemler, 4 adım, 28 tip, 15 şablon, sayfalar; Türkçe harf yazmadan da bulur). Zil Yenilikler sayfasına gider, tarayıcının görmediği bir sürüm notu varken nokta gösterir. FREE/PRO rozeti fiyat sayfasına ya da hesaba bağlanır; ULTIMATE etiketi kalktı. Hesap menüsü dışarı tıklayınca ve Esc ile kapanır.",
      "1024 pikselin altında sol menü çekmece olarak açılır: 28 tip, şablonlar, 'Yeni Canavar Yarat' ve sayfalar telefonda da var. 1. adımda 'Tüm 28 tipi göster' düğmesi. Sol menünün alt kutuları kısaldı (768 piksel yüksekliğindeki ekranda tip listesine yer kalıyor).",
      "15 hazır şablon gerçek proje: her biri bir proje tipine bağlı; fikir metni (pitch, açıklama, hedef kitle, rakipler, USP), stack, özellikler ve uzmanlar yüklenir, ad boş bırakılır, 'Geri al' vardır. Kayıtlı bir proje açıkken şablon yeni proje olarak açılır; kayıtlı proje ezilmez, 'Geri al' onu yeniden açar. Şablon metinleri ilk tıklamada ayrı parça olarak yüklenir.",
      "Üret düğmesi neyin eksik olduğunu söyler (ad yoksa '1. adıma git', uzman 3'ün altındaysa kaç tane gerektiği). İlk ziyarette çıkan 'Free plan: en fazla 3 uzman' uyarısı kalktı: örnek projenin uzmanları sessizce 3'e iner.",
      "AI kapalıyken (sunucuda sağlayıcı anahtarı yok, AI anahtarı kapalı ya da bakım modu) Güçlendir, Stack öner ve İyileştir düğmeleri 'yakında' etiketi taşır; tıklamak sunucuya gitmeden müşteri diliyle açıklama gösterir; sol menüde kredi sayacı yerine 'AI düğmeleri yakında'. /api/me 'ai' alanını döner. Sunucu mesajlarından 'Anthropic anahtarı tanımlı değil' gibi iç ayrıntılar çıktı.",
      "Çıktı paneli: 'Hepsini indir (.zip)' uzman promptlarını (iyileştirilmiş sürüm varsa onu) ve Pro'da master promptu seçili formatta tek zip olarak indirir. Türkçe arayüzde kalan İngilizce etiketler (LIVE, QUALITY, TOKENS, OPTIMIZED, MEGA CHAIN, EXPORT, Copy All, Export All) çevrildi. Pro'ya özel bir şeye tıklanınca uyarıdaki çıplak '/pricing' yazısı yerine 'Planları gör' düğmesi çıkar.",
      "Metin tutarlılığı: AI kapalıyken fiyat sayfası ve ana sayfa AI kredisi ya da model adı vaat etmiyor (Free: sınırsız prompt üretimi; Pro: 18 uzman, Mega Chain, 5 format, kodlama ajanı dosyaları); fiyat sayfasında kredi bölümünün yerinde 'AI düğmeleri yakında' var, karşılaştırmadaki 'AI modeli' satırı gizli. Rehber ve llms.txt'te Pro uzman sayısı 12 → 18; ana sayfadaki iki 'Claude ile Enhance / AI önerisi' cümlesi düzeltildi; README güncellendi (18 uzman, 28 tip).",
      "Pro satın alma: Yönetim → Ayarlar → 'Pro satın alma' kapalıyken fiyat sayfası 'Pro açılınca haber ver' gösterir (ilgi listesine yazar) ve Pro kartında 'YAKINDA' yazar. Önceden anahtar kapalıyken satın alma düğmeleri görünür, tıklayınca hata veriyordu. /api/me 'checkout' alanını döner.",
      "Testler depoda: npm test (scripts/test.mjs: esbuild + Node'un test çalıştırıcısı) CI'da derlemeden önce koşar. Motor çıktısı 560 kombinasyonda (2 motor × 28 tip × 2 dil × 5 format; uzman promptları, master prompt ve proje dosyaları) tests/engine.snapshot.json ile karşılaştırılır; anlık görüntü canlıdaki sürümden (4.22.1) üretildi ve bu sürümde 0 fark var. Girdi Koçu puanı, 15 şablon (yalnız bilinen stack, özellik ve uzmanlar; adı verilince puan ≥ 90) ve palet araması için birim testleri.",
    ],
    settings: ["checkout_enabled"],
    public: {
      tr: {
        title: "Studio yenilendi: tek kalite puanı, komut paleti, gerçek şablonlar ve mobil menü",
        items: [
          "Kalite puanı artık tek: Girdi Koçu dört adımın tamamını ölçer; üst çubuk, 4. adım ve çıktı paneli aynı puanı gösterir. Puana tıklayınca neyin eksik olduğunu görürsün.",
          "Komut paleti: Ctrl K (Mac'te ⌘K) ya da arama düğmesiyle adımlara, 28 proje tipine, hazır şablonlara ve sayfalara tek yerden ulaş.",
          "15 hazır şablon artık gerçek bir proje başlatıyor: fikir metni, stack, özellikler ve uzmanlar birlikte gelir; projene ad verip kendine göre düzenlersin. İstemezsen \"Geri al\".",
          "Telefonda ve tablette menü düğmesi: bütün proje tipleri, şablonlar ve yeni proje artık küçük ekranda da var.",
          "Üret düğmesi neyin eksik olduğunu söylüyor; \"Hepsini indir\" uzman promptlarını tek zip olarak indiriyor.",
          "AI düğmeleri (güçlendir, stack öner, iyileştir) yakında açılıyor; prompt üretimi her planda sınırsız ve ücretsiz.",
        ],
      },
      en: {
        title: "A refreshed Studio: one quality score, a command palette, real templates and a mobile menu",
        items: [
          "One quality score: the Input Coach now covers all four steps, and the top bar, step 4 and the output panel show the same number. Click it to see what's missing.",
          "Command palette: press Ctrl K (⌘K on a Mac) or the search button to jump to a step, any of the 28 project types, a starter template or a page.",
          "The 15 starter templates now start a real project: idea text, stack, features and experts arrive together; name your project and make it your own. \"Undo\" takes it back.",
          "A menu button on phones and tablets: every project type, every template and \"new project\" are on small screens too.",
          "The generate button tells you what's missing, and \"Download all\" saves the expert prompts as one zip.",
          "The AI buttons (enhance, suggest a stack, refine) are opening soon; prompt generation stays unlimited and free on every plan.",
        ],
      },
    },
  },
  {
    version: "4.22.1",
    date: "2026-12-10",
    title: "v0 formatı: Tur 1'de kurulan ekran sonraki turlarda yeniden istenmiyor",
    items: [
      "v0 çıktısında Tur 1 ana ekranı kuruyordu (ör. “Dashboard + Command Palette” ekranı, örnek veriyle), ama aynı özellik “Sonraki turlar” listesinde bir kez daha isteniyordu. Artık o özelliğin kabul kriteri Tur 1'in altına yazılıyor ve özellik sonraki turlardan çıkıyor; turlar 2'den başlayıp kesintisiz numaralanıyor. Kriteri yazılan özellik sayısı yine en çok 10 (Tur 1'deki dahil); kalanlar “Daha sonra” satırında adlarıyla duruyor.",
      "Ana ekranı olmayan projelerde çıktı aynı: otomasyon ve içerik sitesi tiplerinde, ya da ekran niteliğinde bir özellik seçilmemişse Tur 1 değişmedi. Lovable/Bolt formatına dokunulmadı: orada Tur 1 ekranı örnek veriyle kurar, özellik turu aynı ekranı gerçek veriyle ve kabul kriteriyle tamamlar.",
      "Etki: karşılaştırılan 2.753 v2 çıktısından 60'ı değişti, hepsi v0 formatında (28 tipin 24'ü × 2 dil ve demo projenin v0 çıktıları; +43 ile +75 karakter). v0 ortanca uzunluğu TR 2.398 → 2.442, EN 2.291 → 2.357 karakter. Eski motor (v1) 2.753/2.753 çıktıda aynı.",
      "Testler: 8.564 çıktıda 0 sorun; tip sayfası iddia denetimi 950 iddiada 0 sorun. Tarama testine iki denetim eklendi: v0'da Tur 1 ekranı sonraki turlarda tekrar etmiyor, seçilen her özellik v0 çıktısında adıyla geçiyor. Yeni denetim 4.22'yi 3.000 kombinasyonda 277 kez yakalıyor, bu sürümde 0.",
    ],
  },
  {
    version: "4.22",
    date: "2026-12-10",
    title: "Çıktı motoru v2: tek bağlam + uzman brifleri, kabul kriterleri, tipe özel kurallar; tip seçilince öneriler yüklenir",
    items: [
      "Yeni çıktı motoru (v2) varsayılan. Master prompt artık tek bir bağlamdan (proje, teknoloji kararları, kapsam ve kabul kriterleri, kurallar), uzman başına kısa bir briften (görev, teslim et, bitti sayılır), projeye göre 5–8 adımlık yol haritasından, eksik bilgilerden ve 'kendini doğrula' bölümünden oluşuyor. Aynı bağlamın her uzmanda tekrarı kalktı: 18 uzmanlı Markdown çıktı ≈ 43.000 karakterden ≈ 15.500 karaktere indi; tekrar eden satır oranı %63–66'dan %1'in altına.",
      "Bilgi tabanı (src/lib/prompt-kb.ts): 63 stack seçeneğinin her biri için 'ne anlama gelir' notu, 39 özelliğin kabul kriteri, 18 uzmanın brifi ve 28 proje tipinin 'işin kuralları' (ör. neobank: çift kayıtlı işlem defteri; booking: veritabanı seviyesinde çakışma kısıtı; chrome-ext: Manifest V3). Kurallar seçime göre değişir: ödeme yoksa ödeme kuralı, Postgres yoksa RLS, WordPress yoksa WP-CLI yazılmaz.",
      "Formatlar araca özel: v0 yalnız arayüz ve Tur 1 (≈ 2.300 karakter); Lovable/Bolt planın tamamı + 'şimdi yalnız Tur 1'; Cursor Rules kural dosyası (≈ 5.000 karakter); Claude XML etiketli; ChatGPT Markdown başlıklı. Eski motorda beş format aynı metnin farklı sarmalıydı (≈ 11.000 karakter).",
      "Studio: proje tipi seçilince önerilen stack, özellikler, uzmanlar, ödeme ve uyumluluk birlikte yüklenir ('Geri al' düğmesiyle; yazılan fikir metnine dokunulmaz); 'Yeni proje' seçili tipin önerileriyle açılır. Boş proje gerçekten boş: eskiden NeuroFlow'un stack'i, Stripe + Iyzico ve 3D Secure geliyordu; yalnız ad verilen API ve MCP çağrıları da artık boş projeden kurulur.",
      "Mega Chain paneli, tip sayfaları, ana sayfa, kılavuz, llms.txt ve dışa aktarılan dosyalar (AGENTS.md, CLAUDE.md, .claude/agents, .cursorrules, Copilot talimatları, Task Master PRD) yeni yol haritasını, kuralları ve bitti tanımını kullanır. Adım adları projeye göre değişir ('Mağaza optimizasyonu (ASO) ve analitik', 'Akışların kurulumu' vb.); 'Mega Chain 8 adım' ifadeleri '8 adıma kadar' oldu.",
      "28 tip sayfası: SSS yanıtları ve giriş paragrafları çıktıyla hizalandı. Eski metinler prompt'ta olmayan içerik vaat ediyordu (denetlenen 950 iddianın 716'sı eski çıktıda yoktu; yenisinde 0 eksik). Örnek prompt'ların 'hedef kullanıcı'sı artık örnek ürünün kullanıcısı (eskiden sayfanın hedef kitlesi yazılıyordu). Önerilen stack düzeltmeleri: ai-wrapper (PostgreSQL + pgvector, Better Auth), chrome-ext (Claude Haiku 4.5), ondemand ve logistics (React Native + Expo + Next.js); headless örneğinde arama Algolia.",
      "Geri dönüş: Admin → Ayarlar → Genel → 'Yeni çıktı motoru (v2)' kapatılırsa eski motor (v1) aynen çalışır (sunucuda en geç 15 saniyede; açık Studio sekmelerinde sayfa yenilenince). v1 yolu 2.753 çıktıda eski sürümle karşılaştırıldı: girdisi değişmeyen 2.287 çıktı bayt bayt aynı; farklı olan 466 çıktının tamamı girdi değişikliğinden (boş proje, dört tipin önerilen stack'i, tip sayfası örnekleri). Kod geri dönüşü için GitHub'da yedek/2026-12-10 dalı.",
      "Studio hızı: çıktı motorları ve bilgi tabanı (≈ 55 kB gzip) sayfayla birlikte değil, sayfa kullanılabilir olduktan hemen sonra ayrı bir parça olarak yüklenir. Studio'nun ilk yükü 180 kB'tan 173 kB'a indi (motor aynı pakette kalsaydı 225 kB olacaktı); yerel mobil Lighthouse ortancası 94 → 96. Token sayısı motor gelince görünür (yerelde sayfa yüklendikten ≈ 0,2 sn sonra). Parça yüklenemezse üç kez denenir; olmazsa 'Çıktı yüklenemedi — Yeniden dene' gösterilir, üretim düğmesi de aynı durumu bildirir.",
      "Testler: 8.564 çıktıda 0 sorun (28 tip × 2 dil × 5 format, tek uzman prompt'ları, proje dosyaları, girdi sadakati, Free kuralları, 3.000 rastgele kombinasyon). Aynı denetimler eski motoru her durumda yakalıyor (tekrar, yığına ait olmayan terimler, Türkçe çıktıda İngilizce cümle). Studio tarayıcı testi: 11 senaryoda 113 denetim (TR/EN, Free/Pro, v1'e dönüş, telefon, kayıtlı sürüm, bağlantı kesintisi); kopyalanan ve indirilen her metin, aynı girdi için motorun ürettiğiyle bayt bayt karşılaştırıldı.",
    ],
    settings: ["prompt_engine_v2"],
    public: {
      tr: {
        title: "Yeni çıktı motoru: daha net, tekrarsız ve araca özel prompt'lar",
        items: [
          "Master prompt yeniden yazıldı: tek bir proje bağlamı, her teknoloji seçiminin ne anlama geldiği, her özellik için kabul kriteri ve her uzman için kısa bir brif (görev, teslimatlar, \"bitti\" ölçütü). Aynı bilgi artık her uzmanda tekrar etmiyor; bütün uzmanlar seçiliyken prompt eskisinin yaklaşık üçte biri uzunlukta.",
          "Proje tipine özel kurallar: fintech'te çift kayıtlı işlem defteri, randevu ürünlerinde veritabanı seviyesinde çakışma engeli, Chrome eklentilerinde Manifest V3 kuralları gibi, deneyimli bir ekibin baştan verdiği kararlar 28 proje tipinin her biri için prompt'a yazılıyor.",
          "Yol haritası projene göre kuruluyor: AI ya da ödeme yoksa o adım zincire girmiyor (5–8 adım). Prompt araca her adımdan sonra durup onayını beklemesini söylüyor.",
          "v0, Lovable ve Bolt formatları tur tur ilerliyor: prompt planın tamamını içeriyor ama araca önce yalnız ilk turu yaptırıyor. Cursor formatı kısa bir kural dosyası.",
          "Studio'da proje tipini seçince önerilen stack, özellikler ve uzmanlar birlikte yükleniyor; istemezsen \"Geri al\" ile önceki seçimlerine dönersin.",
        ],
      },
      en: {
        title: "New output engine: clearer, repetition-free prompts tailored to each tool",
        items: [
          "The master prompt was rewritten: one project context, what every technology choice implies, an acceptance criterion for every feature and a short brief for every expert (task, deliverables, done-test). The same information no longer repeats under every expert; with all experts selected the prompt is about a third of its former length.",
          "Rules of the trade per project type: a double-entry ledger for fintech, database-level overlap protection for booking products, Manifest V3 rules for Chrome extensions and more. The decisions an experienced team makes up front are written into the prompt for each of the 28 project types.",
          "The roadmap follows your project: without AI or payments that step is left out (5 to 8 steps). The prompt tells the tool to stop after every step and wait for your approval.",
          "The v0, Lovable and Bolt formats work turn by turn: the prompt contains the whole plan but has the tool build the first turn only. The Cursor format is a short rules file.",
          "Picking a project type in the Studio now loads its recommended stack, features and experts together; \"Undo\" brings your previous selections back.",
        ],
      },
    },
  },
  {
    version: "4.21.3",
    date: "2026-12-10",
    title: "Geliştirici satırı: Organization JSON-LD'de creator; Studio ve site alt bilgisinde satır kırılması",
    items: [
      "Ana sayfanın Organization JSON-LD düğümüne de creator eklendi (site sahibinin isteği: SoftwareApplication ya da Organization). Not: schema.org'da creator'ın beklenen türleri arasında Organization yok; doğrulayıcılar bu alan için uyarı gösterebilir, arama motorları tanımadıkları alanı yok sayar.",
      "Studio alt bilgisi: 640 px altında © satırı ve geliştirici satırı kendi içinde ikiye bölünüyordu. Artık geliştirici satırı sağa yaslı kendi satırında; ikisi de tek satır.",
      "Site ve ana sayfa alt bilgisi: yasal bağlantılar ile \"Studio →\" tek grup; satıra sığmadıklarında birlikte alt satıra iniyorlar. Geliştirici satırı eklendikten sonra 1280 px'de ana sayfada, 1440 px'de diğer sayfalarda \"Studio →\" tek başına alt satırda kalıyordu. Tek satıra sığan genişliklerde ve mobilde görünüm aynı.",
    ],
  },
  {
    version: "4.21.2",
    date: "2026-12-09",
    title: "Alt bilgide geliştirici satırı; SoftwareApplication JSON-LD'de creator; 4.21.1 geri alındı",
    items: [
      "Bütün alt bilgilerde (ana sayfa, herkese açık sayfalar, Studio, paylaşım sayfası) \"Prompter.Monster © yıl\" yanında \"Geliştirici: By Mehmet KURU Dev\" → https://mehmetkuru.dev/ (İngilizce sayfalarda \"Developer: By Mehmet KURU Dev\" → https://mehmetkuru.dev/en/). Aynı yazı boyutu ve renk, target=_blank + rel=noopener; nofollow ve UTM yok. Kaynak: src/lib/credits.ts, src/components/site/DeveloperCredit.tsx.",
      "Ana sayfa ve /extensions sayfasındaki SoftwareApplication JSON-LD'ye creator: {Organization, By Mehmet KURU Dev, https://mehmetkuru.dev/}. Organization düğümlerine eklenmedi (schema.org'da Organization'ın creator alanı yok); yeni şema eklenmedi.",
      "4.21.1 bir yanlış anlamaydı ve geri alındı: hesap sayfalarına eklenen alt bilgi, Hesabım → Eklentiler kısayolu ve paylaşım sayfasının yeni alt bilgisi kaldırıldı (önceki hâline döndü). SiteFooter yalnız herkese açık sayfalarda, önceki alt bilgiyle aynı işaretlemeyle.",
    ],
  },
  {
    version: "4.21.1",
    date: "2026-12-09",
    title: "Alt bilgi her sayfada: hesap ve paylaşım sayfaları",
    items: [
      "Giriş, şifre, Projelerim, API ve Hesabım sayfalarında alt bilgi yoktu; paylaşım sayfasının (/p/…) alt bilgisinde yalnız yasal bağlantılar vardı. Hepsi artık sitenin alt bilgisini gösteriyor: build prompt'lar, Keşfet, Rehber, API ve MCP, Eklentiler, Yenilikler, yasal sayfalar, Studio. Alt bilgi tek bileşende (src/components/site/SiteFooter.tsx); PublicShell de onu kullanıyor. Ana sayfa ve Studio kendi alt bilgilerini koruyor.",
      "Paylaşım sayfasındaki yasal bağlantılar artık sayfanın dilinde (İngilizce paylaşımlarda Türkçe çıkıyordu); \"Paylaşılan içerik, paylaşan kullanıcıya aittir\" notu alt bilginin son satırında.",
      "Hesabım → Kısayollar'a Eklentiler eklendi.",
    ],
  },
  {
    version: "4.21",
    date: "2026-11-20",
    title: "Eklentiler sayfası: Chrome ve Raycast eklentisini indir ve kur",
    items: [
      "Yeni /extensions ve /en/extensions: Chrome eklentisi (zip indir, Geliştirici modu ile 4 adımda kurulum, izinler ve gizlilik, desteklenen tarayıcılar, güncelleme) ve Raycast eklentisi (Beta; Raycast 1.26+, Node.js 22.14+, npm install && npm run dev, isteğe bağlı pm_live_ anahtarı). Mağaza bağlantıları src/lib/extensions.ts'de boş; doldurulunca sayfa mağazayı ana düğme yapar.",
      "Zip'ler her build ve dev öncesinde scripts/build-extension-zips.mjs ile public/downloads/'a üretiliyor (bağımlılıksız, deterministik, git dışı): prompter-monster-chrome.zip ve prompter-monster-raycast.zip (node_modules yok). Raycast zip'inden npm ci + ray build denendi: derleme başarılı.",
      "Chrome eklentisi 1.0.1: Chrome eklentiyi hiç yüklemiyordu (manifest'te default_locale vardı ama _locales klasörü yoktu). _locales/tr ve en eklendi; ad ve açıklama tarayıcı diline göre, varsayılan İngilizce. Popup Türkçe dışındaki her dilde İngilizce (eskiden Almanca vb. tarayıcıda Türkçe açılıyordu), Studio bağlantısı dile göre, tarayıcı iç sayfalarında ve eklenti mağazalarında düğme kapalı.",
      "Raycast eklentisinin paket adı prompter-monster (Store'a gönderilmeden önce marka adıyla aynı).",
      "Bağlantılar: site, ana sayfa ve Studio alt bilgisi, geliştirici sayfası, kılavuzun ajanlar bölümü (eskiden \"MCP sunucusu ve Chrome eklentisi yolda\" diyordu), llms.txt, site haritası.",
    ],
    public: {
      tr: {
        title: "Chrome ve Raycast eklentileri",
        items: [
          "Yeni Eklentiler sayfası: Chrome eklentisi Studio'da kopyaladığın master prompt'u ChatGPT, Claude, Gemini ve diğer AI sohbetlerinin mesaj kutusuna tek tıkla yapıştırır. Raycast eklentisi (beta) Mac'inde, komut paletinden fikrinden master prompt üretir. İkisi de ücretsiz; kurulum adımları sayfada.",
        ],
      },
      en: {
        title: "Chrome and Raycast extensions",
        items: [
          "New Extensions page: the Chrome extension pastes the master prompt you copied in the Studio into the message box of ChatGPT, Claude, Gemini and other AI chats in one click. The Raycast extension (beta) turns an idea into a master prompt from the command palette on your Mac. Both are free; install steps are on the page.",
        ],
      },
    },
  },
  {
    version: "4.20.2",
    date: "2026-11-20",
    title: "AI: kısa yanıtlarda düşünme kapalı (anahtar eklenmeden önce)",
    items: [
      "Claude 5 modelleri varsayılan olarak düşünüyor ve düşünme token'ları max_tokens'a sayılıyor. Pro modeli Claude Sonnet 5'te Enhance (600), stack önerisi (700) ve admin AI testi (40) yanıtı kesik ya da boş gelebilirdi. Yeni answerOptions(): düşünme modelin izin verdiği yerde kapalı (Sonnet 5, Haiku 4.5/5.5, Opus 5 ve 4.x: disabled; Sonnet 5.5: between_tools), kapatılamayan modellerde (Opus 5.5, Fable, Mythos) +4.000 token pay.",
      "Fiyat sayfasında Claude Sonnet 5.5 ve Haiku 5.5 adları tanınıyor (Admin → Ayarlar'dan model değiştirilirse). Varsayılan modeller değişmedi: Free Claude Haiku 4.5, Pro Claude Sonnet 5 (ikisi de etkin).",
    ],
  },
  {
    version: "4.20.1",
    date: "2026-11-20",
    title: "SEO: başlıklar arama sonucuna sığıyor, boş filtre ve profil sayfaları indekslenmiyor",
    items: [
      "Canlı tarama (175 sayfa): 152 başlık 60 karakteri aşıyordu (en uzun 86), 102'si 70'i. Yeni pageTitle(): \" · Prompter.Monster\" eki yalnız başlık 60 karaktere sığıyorsa ekleniyor, sığmıyorsa sayfanın kendi başlığı tek başına (Google site adını zaten ayrıca gösteriyor). Proje tipi sayfalarında uzun 9 başlığa kısa metaTitle (H1 aynı kaldı); Keşfet tip/uzman başlıkları kısaldı; geliştirici sayfasının başlığı marka adıyla başlıyor.",
      "Keşfet tip/uzman filtre sayfaları galeride paylaşım yokken noindex (takip açık) ve site haritasında değil; ilk paylaşımla kendiliğinden indekslenir ve haritaya girer. Galeride paylaşımı olmayan profil sayfaları da noindex (harita onları zaten almıyordu). Filtre sayfasının sayacı istek başına tek RPC (React cache).",
      "160 karakteri aşan son 6 açıklama kısaldı: TR kılavuz, AI SaaS Wrapper (TR/EN), 3 uzun uzman adlı filtre sayfası.",
    ],
  },
  {
    version: "4.20",
    date: "2026-11-20",
    title: "Marka adı her yerde Prompter.Monster",
    items: [
      "Prompt.Monster → Prompter.Monster: logonun yanındaki yazı, sekme başlıkları, açıklamalar, paylaşım önizlemeleri (og-tr/og-en yeniden üretildi), JSON-LD (alternateName: Prompt.Monster), e-postalar (gönderen adı EMAIL_FROM, konu ve gövde), Supabase giriş e-postası şablonları, kılavuz, geliştirici sayfası, OpenAPI başlığı, MCP açıklamaları, yasal metinler (LEGAL_UPDATED 2026-11-20), tarayıcı ve Raycast eklentileri.",
      "Teknik adlar değişmedi: MCP sunucu takma adı prompt-monster, API anahtar öneki pm_live_, çerez ve localStorage anahtarları, Worker adı. Uygulanmış migration ve SQL testlerindeki yorumlara dokunulmadı.",
    ],
    public: {
      tr: {
        title: "Yeni adımız: Prompter.Monster",
        items: ["Ürünün adı artık alan adıyla aynı: Prompter.Monster. Hesabın, projelerin, paylaşım bağlantıların ve API anahtarların aynen çalışmaya devam ediyor."],
      },
      en: {
        title: "Our new name: Prompter.Monster",
        items: ["The product now carries the same name as its domain: Prompter.Monster. Your account, projects, share links and API keys keep working as before."],
      },
    },
  },
  {
    version: "4.19.3",
    date: "2026-11-19",
    title: "www adresi ana adrese yönleniyor; CI'da actions v7",
    items: [
      "www.prompter.monster sayfaları artık 301 ile prompter.monster'a yönleniyor (Worker). Önceden www ayrı bir kopya gibi açılıyordu: arama motorları için çift adres, girişte de ayrı oturum (Supabase giriş bağlantılarını yalnız ana adrese gönderir). /api/ yolları yönlendirilmez; webhook ve MCP istemcileri yönlendirme izlemez.",
      "GitHub Actions: actions/checkout ve actions/setup-node v4 → v7 (Node 24). 'Node.js 20 actions are deprecated' uyarısı kalktı.",
    ],
  },
  {
    version: "4.19.2",
    date: "2026-11-19",
    title: "Canlı site taraması: İngilizce sayfalarda lang, site haritası, uzun açıklamalar",
    items: [
      "Canlı tarama: site haritasındaki 173 sayfa ve sayfalardan çıkan 70 iç bağlantı 200 döndü; hepsinde başlık, açıklama, canonical, hreflang, paylaşım görseli ve tek h1 var; 11 önemli sayfada konsol hatası yok; İngilizce sayfalarda Türkçe başlık ya da açıklama kalmamış.",
      "İngilizce sayfaların HTML'i <html lang=\"tr\"> ile geliyordu (tarayıcıda bir betik düzeltiyordu, ama arama motoru botları, bağlantı önizlemeleri ve doğrulayıcılar ham HTML'i okur). Worker artık /en altındaki HTML belgelerinde lang=\"en\" yazıyor; hydration uyarısı da susturuldu.",
      "Site haritasına /explore/leaderboard ve /en/explore/leaderboard eklendi (sayfalardan bağlantılıydı ama listede yoktu).",
      "160 karakteri aşan 7 açıklama kısaltıldı (fiyatlandırma, geliştiriciler, build prompt'lar, İngilizce kılavuz).",
    ],
  },
  {
    version: "4.19.1",
    date: "2026-11-19",
    title: "Veritabanı davranış testleri canlıda; admin hunisi düzeltmesi (0025)",
    items: [
      "0021 (takım kuralları), 0022 (admin huni) ve 0023 (e-postalar) davranış testleri canlı veritabanında çalıştırıldı, test verisi geri alındı: 0021 ve 0023'ün bütün kontrolleri beklenenle aynı.",
      "0022'de tek sapma: admin olmayan bir kullanıcı admin_funnel'dan boş liste yerine değerleri sıfır olan tek bir 'toplam' satırı alıyordu (grouping sets'in boş kümesi, girdi olmasa da bir satır üretir). Gerçek veri yoktu. Migration 0025 bu satırı da 'having is_admin()' ile süzer; admin sonuçları değişmez.",
      "0022 testine sızıntı kontrolü eklendi (leak=f): admin olmayana dönen satırlarda sıfırdan büyük sayı ya da kanal bilgisi olmamalı.",
    ],
  },
  {
    version: "4.19",
    date: "2026-11-19",
    title: "Haftalık admin özeti: her pazartesi 08:17'de son 7 günün e-postası",
    items: [
      "Her pazartesi 08:17'de (İstanbul) admin hesaplarına son 7 günün özeti gider: yeni kayıt, aktif kullanıcı, üretim ve AI çağrısı (önceki 7 güne göre oklarla), kredi, yeni proje, paylaşım, Pro ilgisi ve abonelikler, takımlar, bilgilendirme e-postaları, kayıt kanalları (Kanallar sayfasıyla aynı etiketler), en çok üretilen proje tipleri ve 'Göz at' listesi (başarısız AI çağrısı, gönderilemeyen e-posta, yeni bildirim, biten abonelik).",
      "Admin → E-postalar → Haftalık admin özeti: canlı önizleme, alıcı sayısı ve 'Özeti şimdi bana gönder' (konu [Test] ile başlar).",
      "Migration 0024: admin_weekly_summary() — yalnız servis rolü çağırabilir (anon/authenticated kapalı). 0024 uygulanmadan özet hazırlanmaz; sayfa uyarı gösterir.",
      "Saatlik cron'a bağlı, ayrı tetikleyici yok; aynı gün aynı kişiye iki kez gitmez (Resend idempotency). RESEND_API_KEY eklenene kadar kapalı; WEEKLY_SUMMARY = off ile ayrıca kapatılır (LIFECYCLE_EMAILS'ten bağımsız).",
    ],
  },
  {
    version: "4.18",
    date: "2026-11-19",
    title: "Herkese açık Yenilikler sayfası (/changelog, /en/changelog) ve RSS akışı",
    items: [
      "Yeni /changelog ve /en/changelog: CHANGELOG girdilerindeki `public` (TR/EN) notlarından üretilir, aya göre gruplu, her sürüme bağlantı (#v4-18). Admin notları (migration, RPC, iç ayrıntılar) gösterilmez; `public` notu olmayan sürümler (yalnız admin/altyapı) listelenmez.",
      "RSS: /changelog/rss.xml ve /en/changelog/rss.xml, sayfalarda <link rel=alternate> ile duyurulur. Sitemap ve hreflang'e eklendi; site alt bilgilerinde ve Studio'daki sürüm rozetinde 'Yenilikler' bağlantısı.",
      "Studio alt bilgisindeki sürüm artık sunucudan geliyor: sürüm notları tarayıcıya giden Studio paketinden çıktı.",
      "Yeni sürüm eklerken: admin notları (title/items) ve public.tr / public.en yaz; yalnız iç değişiklikse public'i yazma.",
    ],
    public: {
      tr: {
        title: "Yenilikler sayfası",
        items: ["Prompter.Monster'daki tüm yenilikler artık bu sayfada, en yenisi en üstte. RSS akışıyla takip edebilirsin."],
      },
      en: {
        title: "What's new page",
        items: ["Everything new in Prompter.Monster now lives on this page, newest first. Follow along with the RSS feed."],
      },
    },
  },
  {
    version: "4.17",
    date: "2026-11-19",
    public: {
      tr: {
        title: "Studio otomatik kaydediyor",
        items: [
          "Giriş yaptıysan Studio'daki değişikliklerin, yazmayı bıraktığın anda kütüphanene kaydedilir; ayrıca Kaydet'e basman gerekmez.",
          "Sağ üstteki durum yazısı ne olduğunu gösterir: Kaydediliyor… / Kaydedildi. Bağlantı koparsa birkaç saniye sonra yeniden denenir.",
          "Studio'yu yeniden açınca kaldığın projeye devam edersin; sekmeyi kapatırken bekleyen değişiklik de kaydedilir.",
        ],
      },
      en: {
        title: "Studio saves automatically",
        items: [
          "When you're signed in, your Studio changes are saved to your library as soon as you stop typing — no need to press Save.",
          "The status at the top right shows where things stand: Saving… / Saved. If the connection drops, it retries a few seconds later.",
          "Reopen Studio and you continue the project you left; closing the tab saves any pending change too.",
        ],
      },
    },
    title: "Studio otomatik kaydetme: giriş yaptıysan işin kendiliğinden kütüphanene kaydedilir",
    items: [
      "Değişikliklerin yazmayı bıraktıktan 2 saniye sonra (sürekli yazarken en geç 10 saniyede bir) kütüphanene kaydedilir; ilk değişiklikte proje kendiliğinden oluşur. Sağ üstte durum görünür: Kaydediliyor… / Kaydedildi / Kaydedilemedi (birkaç saniye sonra yeniden denenir).",
      "Yalnız senin değişikliklerin kaydedilir: adımlar arasında gezinmek, hazır proje tipiyle başlamak, paylaşılan ya da takımdan bir projeyi açmak ve Free plan kısıtlaması tek başına proje oluşturmaz.",
      "Sekmeyi kapatınca ya da başka sekmeye geçince bekleyen değişiklik hemen yazılır. Studio'yu yeniden açınca kaldığın kütüphane projesine devam edersin, kopya oluşmaz; başka yerde silinmiş bir projede çalışıyorsan işin yeni proje olarak saklanır.",
      "Kaydet düğmesi ve her üretimin versiyon olarak saklanması aynen duruyor; tüm kayıtlar tek sırayla yapılır, birbirini ezmez.",
    ],
  },
  {
    version: "4.16",
    date: "2026-11-19",
    public: {
      tr: {
        title: "Giriş e-postaları artık Türkçe ve İngilizce",
        items: [
          "Kayıt doğrulama, sihirli giriş bağlantısı ve şifre sıfırlama e-postaları kaydolduğun dilde ve yeni tasarımla geliyor.",
          "Süresi dolmuş ya da kullanılmış bir bağlantıya tıklarsan, isteği yaptığın dildeki giriş sayfası nedenini söylüyor.",
        ],
      },
      en: {
        title: "Sign-in emails in English and Turkish",
        items: [
          "Sign-up confirmation, magic sign-in link and password reset emails now arrive in the language you signed up in, with a new design.",
          "Click an expired or already-used link and the sign-in page explains why, in the language you used.",
        ],
      },
    },
    title: "Giriş e-postaları Türkçe ve İngilizce: kayıt doğrulama, sihirli bağlantı, şifre sıfırlama",
    items: [
      "Supabase'in gönderdiği altı e-posta (kayıt doğrulama, sihirli bağlantı, şifre sıfırlama, e-posta değişikliği, davet, doğrulama kodu) karşılama e-postalarıyla aynı tasarımda ve iki dilde.",
      "Dil, kişinin kaydolduğu dildir (kayıt formu sayfanın dilini hesaba yazar); bilinmiyorsa Türkçe. Bozuk ya da süresi dolmuş bağlantı kişiyi isteği yaptığı dildeki giriş sayfasına götürür (giriş formu bağlantıya ?lang= ekler).",
      "Bağlantılar sunucu tarafı doğrulama yapan /auth/callback?token_hash=… adresine gider; kişi kaydı nereden başlattıysa (ör. ekip daveti /join/…) oraya döner.",
      "Şablonlar supabase/email-templates/ içinde (src/lib/email/auth-templates.ts'den üretilir); Admin → E-postalar'da önizlemesi var.",
    ],
  },
  {
    version: "4.15",
    date: "2026-11-19",
    public: {
      tr: {
        title: "E-posta tercihleri",
        items: [
          "Hesabım → E-posta: Prompter.Monster'ın bilgilendirme e-postalarını (karşılama ve başlangıç ipuçları) kapatabilir, dillerini seçebilirsin.",
          "Her bilgilendirme e-postasında tek tıkla abonelikten çıkış bağlantısı var. Kampanya ya da reklam e-postası göndermiyoruz.",
        ],
      },
      en: {
        title: "Email preferences",
        items: [
          "Account → Email: turn off Prompter.Monster's informational emails (welcome and getting-started tips) and pick their language.",
          "Every informational email has a one-click unsubscribe link. We don't send promotional emails.",
        ],
      },
    },
    title: "Karşılama ve başlangıç hatırlatması e-postaları (Resend), tek tıkla çıkış",
    items: [
      "Karşılama e-postası: e-postası doğrulanmış yeni hesaba bir kez — girişten hemen sonra (hızlı yol) ya da en geç bir saat içinde (saatlik cron, her saat :17). Başlangıç hatırlatması: 1–7 günlük, hiç proje kaydetmemiş hesaba bir kez; hazır proje tipi bağlantılarıyla Studio'yu önerilen ayarlarla açar.",
      "Türkçe ve İngilizce şablonlar (kayıt dili / giriş sayfasının dili; Hesabım'dan değiştirilebilir). İçerik yalnız kullanım bilgilendirmesi, kampanya içermez; gizlilik metni buna göre güncellendi (2026-11-19).",
      "Çıkış: her e-postada bağlantı (/unsubscribe, onay düğmeli) + Gmail/Yahoo için RFC 8058 tek tık List-Unsubscribe başlığı; Hesabım → E-posta bölümünden aç/kapat ve dil seçimi. Veri indirmeye e-posta tercihi ve gönderim geçmişi eklendi.",
      "Admin → E-postalar: durum, son 30 gün sayıları, sıradakiler, son gönderimler, şablon önizlemeleri, 'kendime test gönder' ve 'şimdi çalıştır'. Sistem sayfasına RESEND_API_KEY kontrolü.",
      "Migration 0023: email_prefs + email_log (RLS açık, politika yok) ve SECURITY DEFINER fonksiyonlar; (kullanıcı × e-posta türü) tekil olduğundan aynı e-posta iki kez gitmez, başarısız gönderim 1 saat arayla en fazla 3 kez denenir. RESEND_API_KEY eklenene kadar hiçbir e-posta gitmez; LIFECYCLE_EMAILS = off duraklatır.",
      "Altyapı: Worker girişi custom-worker.ts (OpenNext fetch işleyicisi + scheduled); wrangler.jsonc'de saatlik cron ve EMAIL_FROM.",
    ],
  },
  {
    version: "4.14",
    date: "2026-11-19",
    title: "Admin → Huni: kayıttan ödemeye kullanıcı yolculuğu, kanal ve gün bazında",
    items: [
      "Yeni Admin → Huni sayfası: seçilen dönemde (7/30/90/365 gün) kaydolanların proje kaydetme, prompt üretme, AI kullanma, paylaşma, Pro ilgisi ve ödeme adımlarına ulaşma oranı; aktivasyon oranı ve kayıttan ilk üretime medyan süre.",
      "Kanal bazında huni (etiketler Kanallar sayfasıyla aynı; yalnız davet linkiyle gelenler 'davet' satırında) ve günlük grafikler: kayıt / prompt üreten kişi, AI çağrısı / paylaşım (Türkiye saatiyle gün).",
      "Migration 0022: admin_funnel ve admin_activity_daily — yalnız okuma, is_admin() ile süzülür, anonim erişim kapalı. 0022 uygulanmadan önce sayfa bir uyarı gösterir.",
    ],
  },
  {
    version: "4.13",
    date: "2026-11-19",
    public: {
      tr: {
        title: "Takım kuralları",
        items: [
          "Takım sahibi ve yöneticiler takımın ortak stack'ini, kod kurallarını ve marka sesini bir kez yazar; üyelerin her master prompt'una ve ajan dosyasına otomatik eklenir.",
          "Kurallar paylaşılan sayfalara ve kayıtlı versiyonlara girmez; istersen proje bazında kapatabilirsin.",
        ],
      },
      en: {
        title: "Team conventions",
        items: [
          "Team owners and admins write the team's shared stack, coding rules and brand voice once; they're added to every member's master prompt and agent files.",
          "Conventions never appear on shared pages or in saved versions, and you can switch them off per project.",
        ],
      },
    },
    title: "Takım kuralları: takımın ortak stack'i, kod kuralları ve marka sesi her master prompt'a eklenir",
    items: [
      "Hesabım → Takım kuralları: sahip/yönetici takımın stack ve altyapısını, kod kurallarını ve marka sesini yazar (1.500 / 3.000 / 1.500 karakter); 'Üyelerin prompt'larına ekle' ile açıp kapatır. Üyeler salt okunur görür. Takım beklemedeyken hazırlanabilir, aktifken geçerli olur.",
      "Studio: aktif takım üyelerinin master prompt'larına 'TAKIM KURALLARI / TEAM CONVENTIONS' bölümü eklenir — Mega Chain'de başlıktan hemen sonra bir kez, tek uzman prompt'larında bağlamdan sonra; CLAUDE.md, AGENTS.md, .cursor/rules, Copilot ve Task Master dosyalarında da. Çıktı panelindeki düğmeyle proje bazında kapatılabilir (projeyle kaydedilir).",
      "API ve MCP: anahtar sahibinin aktif takım kuralları generate_build_prompt / export_files / POST /api/v1/generate çıktısına eklenir ve yanıtta not olarak belirtilir.",
      "Gizlilik: takım kuralları kayıtlı versiyonlara ve paylaşım sayfalarına eklenmez (kayıtta state'ten ayıklanır). Migration 0021: teams.rules_* sütunları, my_team_rules / set_team_rules (yetki kontrollü) ve yalnız servis rolüne açık team_rules_for. 0021 uygulanmadan önce özellik görünmez.",
    ],
  },
  {
    version: "4.12",
    date: "2026-11-19",
    public: {
      tr: {
        title: "Daha erişilebilir, paylaşırken daha güzel",
        items: [
          "Paylaştığın bağlantılar sosyal medyada ve mesajlaşma uygulamalarında sayfaya özel başlık ve önizleme görseliyle görünüyor.",
          "Erişilebilirlik iyileştirmeleri: daha okunaklı kontrast, klavyeyle gezinme ve ekran okuyucu etiketleri.",
          "Telefonda Studio üst çubuğu taşmıyor; siteyi ana ekrana uygulama gibi ekleyebilirsin.",
        ],
      },
      en: {
        title: "More accessible, nicer to share",
        items: [
          "Links you share now show a page-specific title and preview image on social media and in chat apps.",
          "Accessibility improvements: more readable contrast, keyboard navigation and screen reader labels.",
          "Studio's top bar no longer overflows on phones, and you can add the site to your home screen like an app.",
        ],
      },
    },
    title: "Lansman kalite turu: bağlantı önizlemeleri, erişilebilirlik, SEO, güvenlik başlıkları",
    items: [
      "Bağlantı önizlemeleri: her sayfada 1200×630 önizleme görseli (TR ve EN ayrı, public/og/), og:url artık sayfanın kendi adresi (önceden birçok sayfa ana sayfayı gösteriyordu); Studio, Keşfet, lider tablosu, tip/uzman ve profil sayfalarına sayfaya özel başlık/açıklama.",
      "SEO: başlık ve açıklama etiketleri her ziyaretçide <head> içinde (htmlLimitedBots); Keşfet başlıklarında çift 'Prompter.Monster' ve emoji kaldırıldı; ana sayfalara schema.org (Organization, WebSite, SoftwareApplication + Free/Pro fiyatları); /en sayfaları ilk HTML'den itibaren lang=\"en\".",
      "Erişilebilirlik (WCAG AA): ikincil metin renkleri (zinc-500/600) ve mor etiketler 4.5:1 kontrasta çekildi; ana sayfa ve 404'te <main>; Studio'da h1 ve ikon düğmesine erişilebilir ad; Keşfet filtrelerine etiket; kaydırılabilir kod/ tablo alanları klavyeyle odaklanabilir; metin içi bağlantılar altı çizili; dil düğmesi ve menü işaretleri düzeltildi. Lighthouse erişilebilirlik puanı 90–96 → 100.",
      "Mobil: Studio üst çubuğu 390 px telefonlarda yatay kaymaya yol açmıyor. Simgeler: favicon.ico, apple-touch-icon, 192/512 PNG ve /manifest.webmanifest (ana ekrana ekleme). Güvenlik: Strict-Transport-Security ve Permissions-Policy başlıkları; statik görseller middleware'den geçmiyor.",
    ],
  },
  {
    version: "4.11",
    date: "2026-11-19",
    public: {
      tr: {
        title: "Takım kütüphanesi",
        items: [
          "Projelerim'den bir projeyi takımınla paylaşabilirsin; takım arkadaşların onun kendi kopyasını Studio'da açar, orijinal değişmez.",
        ],
      },
      en: {
        title: "Team library",
        items: [
          "Share a project with your team from My projects; teammates open their own copy in Studio and the original stays untouched.",
        ],
      },
    },
    title: "Takım kütüphanesi: projeyi takımla paylaş, takımın paylaştıklarının kopyasını aç",
    items: [
      "Projelerim: aktif bir takımdaysan her projede 'Takımla paylaş' düğmesi; altta 'Takım kütüphanesi' bölümü — üyelerin paylaştığı projeler (kim paylaştı, tip, versiyon sayısı).",
      "'Kopyasını aç' projeyi Studio'da senin kaydedilmemiş kopyan olarak açar (?teamProject=<id>); kaydedince kendi projelerine eklenir, orijinal değişmez. Kendi paylaştığın proje normal şekilde açılır.",
      "Migration 0020: team_projects tablosu (RLS açık, erişim yalnız RPC'lerle), set_project_team_share / my_team_shared_projects / team_library / team_project; yalnız proje sahibi ve yalnız kendi aktif takımına paylaşır; üye takımdan çıkınca paylaştıkları otomatik kalkar; projects tablosuna ve updated_at'e dokunulmaz.",
      "Hesabım → Takım: aktif takımda 'Takım kütüphanesi →' bağlantısı. 0020 uygulanmadan önce bu özellikler görünmez.",
    ],
  },
  {
    version: "4.10",
    date: "2026-11-19",
    public: {
      tr: {
        title: "Girdi Koçu",
        items: [
          "Studio'nun ilk adımında fikrini 0–100 arası puanlayan bir kontrol listesi: ad, pitch, açıklama, hedef kitle, rakipler ve fark yaratan özellik için somut ipuçları.",
          "Tek tıkla örnek fikirlerle iyi bir girdinin nasıl göründüğünü gör. Puanlama tarayıcında çalışır, AI kredisi harcamaz.",
        ],
      },
      en: {
        title: "Input Coach",
        items: [
          "A checklist on Studio's first step scores your idea from 0 to 100, with concrete tips for the name, pitch, description, audience, competitors and USP.",
          "Load an example idea in one click to see what a strong input looks like. Scoring runs in your browser and uses no AI credits.",
        ],
      },
    },
    title: "Girdi Koçu: Studio'nun ilk adımında içerik kontrol listesi ve örnek fikirler",
    items: [
      "Studio → Fikir & Vizyon: yeni Girdi Koçu kartı. 0–100 'Girdi Kalitesi' skoru ve 6 maddelik ağırlıklı kontrol listesi (proje adı 10, pitch 25, açıklama 20, hedef kitle 20, rakipler 10, USP 15); her madde için somut ipucu (klişe pitch, genel USP, eksik acı noktası gibi). Üstteki 'Quality' göstergesi değişmedi.",
      "Tek tıkla örnek fikir: StudioFlow, ShipDeck, Nestegg — adım 1'i (ad, pitch, açıklama, hedef kitle, rakipler, USP, proje tipi, gelir modeli) doldurur; kendi girdilerin varsa önce onay ister. TR ve EN (/en/studio) ayrı metinlerle.",
      "Kart 'Gizle' ile daraltılabilir; tercih tarayıcıda hatırlanır. Skorlama yerel ve ücretsiz — AI kredisi harcamaz, hiçbir şey sunucuya gitmez.",
      "Paylaşımlar: migration 0019 (get_shared_v2, admin_shares_v2) — paylaşım sayfasında çatal sayısı ve Admin → Paylaşımlar'da galeri/öne çıkar/gizle durumu artık doğru geliyor (0010'un DROP gerektiren kalan kısmı, DROP'suz). Uygulama 0019 yoksa eski fonksiyonlara düşer.",
    ],
  },
  {
    version: "4.9.1",
    date: "2026-11-19",
    title: "Otomatik deploy açıldı, admin rolü düzeltmesi, RPC sertleştirmesi",
    items: [
      "GitHub Actions artık main'e her push'ta Cloudflare'e otomatik deploy ediyor (CLOUDFLARE_API_TOKEN eklendi).",
      "Admin paneli: veritabanı sahibi admin olarak tanımıyorsa (profiles.role ≠ 'admin') her admin sayfasının üstünde uyarı ve tek satırlık düzeltme SQL'i çıkar. Migration 0018 sahip hesabının rolünü düzeltir; önceden istatistikler boş görünüyor, takım aktivasyonu 'forbidden' veriyordu.",
      "Migration 0018: giriş gerektiren SECURITY DEFINER RPC'lerden (takım, admin, kredi, beğeni, kullanıcı adı) anon yetkisi kaldırıldı; touch_updated_at ve _slugify için search_path sabitlendi (Supabase güvenlik uyarıları).",
      "Takım planı, bonus kredi cüzdanı ve arkadaşını getir ödülü canlı veritabanında uçtan uca test edildi (60+ senaryo, test verisi geri alındı).",
    ],
  },
  {
    version: "4.9",
    date: "2026-11-17",
    public: {
      tr: {
        title: "Takımlar, Arkadaşını getir ve büyüyen Keşfet",
        items: [
          "Takım planı (erken erişim): takım kur, davet linkiyle üye ekle; takım aktif olunca tüm üyeler Pro özelliklerini kullanır.",
          "Arkadaşını getir: davet linkinle gelen arkadaşın ilk AI işlemini yapınca ikinize de bonus AI kredisi.",
          "Keşfet: beğeniler, haftalık ve aylık Usta Canavarlar lider tablosu, herkese açık profil sayfaları; proje tipi, uzman ve çıktı formatına göre filtreler.",
          "Ana sayfada topluluktan canlı başlangıç kitleri ve kullanım sayaçları.",
        ],
      },
      en: {
        title: "Teams, Invite a friend and a bigger Explore",
        items: [
          "Team plan (early access): create a team and add members with an invite link; once the team is active, every member gets the Pro features.",
          "Invite a friend: when someone who joined through your link makes their first AI request, you both get bonus AI credits.",
          "Explore: likes, weekly and monthly Master Monsters leaderboards, public profile pages, and filters by project type, expert and output format.",
          "Live starter kits from the community and usage counters on the home page.",
        ],
      },
    },
    title: "Takım planı, Arkadaşını getir, Keşfet büyümesi (beğeni, profiller, filtreler) ve canlı sayaçlar",
    items: [
      "Takım planı: Hesabım → Takım bölümünden takım kur, davet linkiyle üye ekle (tek kullanımlık, 14 gün; /join/<token>), sahip/yönetici rolleri, sahiplik devri, üye başına aylık kredi. Takım aktif olunca tüm üyeler Pro (Studio, kota, API, MCP aynı kaynaktan: effective_plan). Admin → Takımlar: aktifleştir / beklemeye al / iptal / koltuk / not. Koltuk bazlı Lemon Squeezy ödemesi LS aktivasyonuna bırakıldı.",
      "Arkadaşını getir: herkesin davet linki ?invite=<kullanıcı adı>; davet edilen ilk AI eylemini yapınca iki tarafa bonus kredi. Bonus artık normal kota bitince harcanan bir bakiye (süresi dolmaz, başarısız çağrıda iade edilir); davet eden için ödül tavanı var.",
      "Keşfet: beğeni + haftalık/aylık 'Usta Canavarlar' lider tablosu, herkese açık profil sayfaları (/u/<kullanıcı adı>), proje tipi / uzman SEO sayfaları, çıktı formatı filtresi.",
      "Ana sayfa: topluluktan canlı başlangıç kitleri ve canlı kullanım sayaçları (sayaçlar 50 üretimin altında gizli kalır).",
      "Repo'da ayrıca: tarayıcı eklentisi (extension/) ve Raycast eklentisi (raycast-extension/) — site deploy'undan bağımsız.",
    ],
    settings: ["team_default_seats", "referral_bonus_credits", "referral_max_rewards"],
  },
  {
    version: "4.8",
    date: "2026-11-16",
    public: {
      tr: {
        title: "Keşfet galerisi",
        items: [
          "Topluluğun paylaştığı prompt'ların herkese açık galerisi: dile ve proje tipine göre filtrele; yeni, popüler ya da en çok çatallananlara göre sırala.",
          "Paylaştığın prompt'u galeride göstermek tamamen isteğe bağlı, varsayılan olarak kapalı.",
          "Paylaşım sayfalarından prompt'u doğrudan Claude Code ya da Cursor'da açabilir, uygunsuz içeriği tek tıkla bildirebilirsin.",
        ],
      },
      en: {
        title: "Explore gallery",
        items: [
          "A public gallery of prompts shared by the community: filter by language and project type, sort by new, popular or most forked.",
          "Showing your shared prompt in the gallery is entirely optional and off by default.",
          "Open a shared prompt straight in Claude Code or Cursor, and report inappropriate content in one click.",
        ],
      },
    },
    title: "Keşfet galerisi, AI araç bağlantıları, bildirim sistemi",
    items: [
      "/explore (/en/explore): topluluğun paylaştığı promptların herkese açık galerisi — dil/tip filtresi, yeni/popüler/çok çatallanan sıralaması, 'daha fazla yükle'. Paylaşım sayfasında sahibine 'Galeride göster' anahtarı (varsayılan kapalı, tamamen isteğe bağlı).",
      "Paylaşım sayfasına Claude Code ve Cursor'da doğrudan aç bağlantıları eklendi (prompt_url / deeplink); /p/<slug>/raw düz metin uç noktası.",
      "Çatal sayacı: 'Studio'da çatalla' her yüklendiğinde artar; paylaşım sayfası ve admin panelinde görünür.",
      "Admin → Paylaşımlar: galeride öne çıkar / gizle / kaldır butonları, galeri durumu rozeti; kullanıcıların gönderdiği kısa bildirimler (uygunsuz içerik vb.) ayrı bir tabloda listelenir.",
      "Paylaşım sayfasında 'Uygunsuz içerik mi? Bildir' bağlantısı — kayıt gerektirmez.",
    ],
  },
  {
    version: "4.7",
    date: "2026-09-27",
    public: {
      tr: {
        title: "Hesabım: verilerini indir, hesabını sil",
        items: [
          "Yeni Hesabım sayfası: planın, AI kredilerin ve proje, versiyon, paylaşım sayıların tek yerde.",
          "Tüm verilerini tek dosyada indirebilir ya da hesabını kalıcı olarak silebilirsin (KVKK / GDPR).",
          "Stack listesi güncellendi (Next.js 16, Astro 6, Nuxt 4, Claude Opus 5.5 / Sonnet 5, GPT-6, Gemini 3.1 Pro…); eski projelerdeki eski adlar kendiliğinden yenilenir.",
        ],
      },
      en: {
        title: "Account: download your data, delete your account",
        items: [
          "A new Account page shows your plan, AI credits and project, version and share counts in one place.",
          "Download all your data in a single file or delete your account permanently (GDPR).",
          "Refreshed stack list (Next.js 16, Astro 6, Nuxt 4, Claude Opus 5.5 / Sonnet 5, GPT-6, Gemini 3.1 Pro…); old names in existing projects are updated automatically.",
        ],
      },
    },
    title: "Hesabım sayfası (verilerimi indir, hesabımı sil) ve güncel stack listesi",
    items: [
      "Yeni /account (/en/account): plan ve abonelik, günlük/aylık AI kredisi, proje/versiyon/paylaşım/anahtar sayıları, kısayollar. Studio kullanıcı menüsünde 'Hesabım'.",
      "Verilerimi indir: profil, projeler, tüm versiyonlar, paylaşımlar, abonelik, API anahtarı özetleri ve AI kullanım kayıtları tek JSON dosyasında (KVKK md. 11 / GDPR md. 15 ve 20).",
      "Hesabımı sil: 'SİL' / 'DELETE' onayıyla kalıcı silme; aktif Lemon Squeezy aboneliği önce iptal edilir, AI kullanım kayıtları anonim kalır. Admin hesapları buradan silinemez. Silinmiş hesaba gelen abonelik webhook'u artık 200 ile yok sayılıyor.",
      "Stack listesi Eylül 2026'ya göre yenilendi: Next.js 16, React Router v7, Astro 6, Nuxt 4, TanStack Start, Laravel 13, Convex, Better Auth, Claude Opus 5.5 / Sonnet 5 / Haiku 4.5, OpenAI GPT-6, Gemini 3.1 Pro, Vercel AI SDK. Eski adlar (Next.js 15, Claude 3.5 Sonnet, GPT-4o, Lucia…) kayıtlı projelerde, çatallarda, API girdisinde ve katalogda otomatik olarak yenisine çevrilir.",
      "Kullanım koşulları ve gizlilik politikası: hesap kapatma ve veri indirme artık Hesabım sayfasından yapılabiliyor.",
    ],
  },
  {
    version: "4.6",
    date: "2026-09-27",
    public: {
      tr: {
        title: "İngilizce şablonlarda ödeme seçenekleri",
        items: [
          "İngilizce proje tipi şablonları artık Türkiye'ye özel ödeme yöntemlerini (Iyzico, PayTR, e-Fatura) önceden seçmiyor; Stripe varsayılan.",
        ],
      },
      en: {
        title: "Payment presets in English templates",
        items: [
          "English project-type templates no longer preselect Turkey-only payment providers (Iyzico, PayTR, e-invoice); Stripe is the default.",
        ],
      },
    },
    title: "İngilizce hızlı başlangıçta Türkiye'ye özel ödeme seçenekleri kapalı",
    items: [
      "İngilizce Studio'da proje tipiyle hızlı başlangıç (?type=), /en/prompt sayfaları, API ve MCP artık Iyzico, PayTR ve e-Fatura'yı önceden seçmiyor; Stripe varsayılan kalıyor. Türkçe tarafta değişiklik yok.",
      "GET /api/v1/types/{id} için yeni ?lang=TR|EN parametresi (varsayılan EN); MCP get_type_preset İngilizce hazır ayarı döner.",
    ],
  },
  {
    version: "4.5",
    date: "2026-09-26",
    public: {
      tr: {
        title: "18 uzman, 28 proje tipi, ajan dosyaları",
        items: [
          "6 yeni uzman (AI Ajan Mimarı, Otomasyon Mühendisi, Motion & 3D Tasarımcı, Performans Pazarlamacısı, Lansman & Topluluk Yöneticisi, Mobil & ASO Uzmanı) ve 6 yeni proje tipi (AI ajan sistemi, n8n otomasyonu, WordPress sitesi, açılış sayfası, mobil uygulama, şirket içi araç).",
          "Her prompt bir öz-kontrol listesiyle ve \"çıktını test et, düzelt\" adımıyla bitiyor.",
          "Kodlama ajanı dosyaları (Pro): AGENTS.md, CLAUDE.md, uzman başına alt ajanlar, Cursor kuralları, Copilot talimatları ve Task Master PRD — tek tek ya da tek .zip.",
        ],
      },
      en: {
        title: "18 experts, 28 project types, agent files",
        items: [
          "6 new experts (AI Agent Architect, Automation Engineer, Motion & 3D Designer, Performance Marketer, Launch & Community Manager, Mobile & ASO Specialist) and 6 new project types (AI agent system, n8n automation, WordPress site, landing page, mobile app, internal tool).",
          "Every prompt now ends with a self-check list and a \"test your output and fix it\" step.",
          "Coding agent files (Pro): AGENTS.md, CLAUDE.md, a subagent per expert, Cursor rules, Copilot instructions and a Task Master PRD — one by one or as a single .zip.",
        ],
      },
    },
    title: "18 uzman, 28 proje tipi, ajan dosyaları, kendini doğrula, admin kataloğu",
    items: [
      "6 yeni uzman: AI Ajan Mimarı, Otomasyon Mühendisi, Motion & 3D Tasarımcı, Performans Pazarlamacısı, Lansman & Topluluk Yöneticisi, Mobil & ASO Uzmanı (Pro: 18 uzmanın hepsi).",
      "6 yeni proje tipi (TR + EN SEO sayfalarıyla): Otonom AI ajan sistemi, n8n otomasyon akışı, WordPress / Elementor sitesi, Açılış sayfası / portfolyo, Mobil uygulama (iOS/Android), Şirket içi araç / admin paneli. Yeni kategoriler: AI & AUTOMATION, WEB & MOBILE.",
      "Yeni stack seçenekleri (Claude Sonnet 5, Claude Agent SDK, MCP Servers, WordPress, MySQL, n8n, Expo EAS) ve 12 yeni özellik (ajan hafızası/MCP, zamanlanmış işler, insan onayı, CMS, push, çevrimdışı mod, uygulama içi satın alma…).",
      "Kendini doğrula: her uzman prompt'u bir öz-kontrol listesiyle, her master prompt 'kendi çıktını test et ve düzelt' adımıyla biter (testler, Playwright ekran görüntüsü, Lighthouse ≥ 90, rapor).",
      "Studio Export: kodlama ajanı dosyaları (Pro) — AGENTS.md, CLAUDE.md, .claude/agents (uzman başına alt ajan), .cursor/rules, .cursorrules, Copilot talimatları, Task Master PRD, JSON; tek tek ya da tek .zip.",
      "Admin → Katalog: deploy gerekmeden yeni uzman / proje tipi ekle, yerleşik olanların metnini ve hazır ayarlarını düzenle, gizle ya da varsayılana döndür. Studio, API, MCP, /prompt sayfaları ve sitemap katalogu ~1 dakikada alır.",
    ],
  },
  {
    version: "4.4",
    date: "2026-09-26",
    public: {
      tr: {
        title: "API ve MCP sunucusu",
        items: [
          "Prompter.Monster artık editörünün içinde: MCP sunucusuyla Claude Code, Cursor, VS Code, Windsurf ve Claude Desktop'tan master build prompt'u ve proje dosyaları üret.",
          "REST API ve OpenAPI şeması (ChatGPT GPT Actions ile uyumlu). API anahtarını Hesabım → API ve MCP'den oluşturursun; anahtarsız kullanım da Free sınırlarıyla çalışır.",
        ],
      },
      en: {
        title: "API and MCP server",
        items: [
          "Prompter.Monster now lives in your editor: generate master build prompts and project files from Claude Code, Cursor, VS Code, Windsurf and Claude Desktop with the MCP server.",
          "A REST API with an OpenAPI schema (works with ChatGPT GPT Actions). Create API keys under Account → API & MCP; it also works without a key within the Free limits.",
        ],
      },
    },
    title: "Public API + MCP sunucusu — Prompter.Monster editörlerin içinde",
    items: [
      "MCP sunucusu (/api/mcp, Streamable HTTP): Claude Code, Cursor, VS Code, Windsurf, Claude Desktop. Araçlar: generate_build_prompt, list_project_types, get_type_preset, list_experts, export_files (Pro), get_shared_prompt, refine_prompt (kredi). Claude Code'da /mcp__prompt-monster__new_project komutu.",
      "REST API (/api/v1): types, types/{id}, generate, refine, shared/{slug} + OpenAPI 3.1 şeması (ChatGPT GPT Actions ile uyumlu).",
      "Kullanıcı API anahtarları: /account/api (en fazla 5 aktif; anahtar bir kez gösterilir, yalnız özeti saklanır; iptal edilebilir). Studio menüsünde 'API ve MCP'.",
      "Pro proje dosyaları (API/MCP): AGENTS.md, CLAUDE.md, .claude/agents/*.md (uzman başına alt ajan), .cursor/rules/*.mdc, .cursorrules, .github/copilot-instructions.md, Task Master prd.txt, prompt-monster.json.",
      "Anahtarsız kullanım Free sınırlarıyla çalışır (3 uzman, 2 format). Hız sınırı: anahtarla 30/dk, anahtarsız 10/dk — Ayarlar → Entegrasyon.",
      "Yeni admin sayfası: API ve MCP (günlük çağrılar, uç nokta/araç dağılımı, kaynağa göre AI kredisi, tüm anahtarlar).",
      "Herkese açık geliştirici sayfası: /developers ve /en/developers; llms.txt API/MCP bölümüyle güncellendi.",
    ],
    settings: ["api_enabled", "mcp_enabled", "api_rate_per_minute", "api_anon_rate_per_minute"],
  },
  {
    version: "4.3",
    date: "2026-09-26",
    public: {
      tr: {
        title: "İngilizce arayüz",
        items: [
          "Sitenin ve Studio'nun tamamı artık İngilizce de var (/en); İngilizce Studio İngilizce örnek projeyle ve İngilizce çıktıyla açılır.",
          "TR/EN düğmesi seçimini hatırlar.",
        ],
      },
      en: {
        title: "English interface",
        items: [
          "The whole site and Studio are now available in English (/en); English Studio opens with an English sample project and English output.",
          "The TR/EN switch remembers your choice.",
        ],
      },
    },
    title: "İngilizce arayüz (/en) — Product Hunt'a hazırlık",
    items: [
      "Tüm herkese açık sayfaların İngilizcesi: /en (ana sayfa), /en/studio, /en/pricing, /en/docs, /en/prompt + 22 proje tipi sayfası, /en/login, /en/library, /en/legal/*.",
      "Studio tamamen iki dilli (146 metin); İngilizce Studio İngilizce örnek projeyle ve EN çıktı diliyle açılır.",
      "Uzman görevlerinin İngilizcesi eklendi: EN çıktıda artık Türkçe görev metni yok. EN çıktı + Türkçe girdi için uyarı.",
      "Dil düğmesi (TR/EN) seçimi hatırlar; İngilizce seçen ziyaretçi Türkçe bağlantılardan İngilizce sayfaya yönlenir. Türkçe olmayan tarayıcılara 'English' önerisi.",
      "hreflang (tr/en/x-default), İngilizce sitemap girdileri, İngilizce meta açıklamaları.",
      "Duyuru şeridinin İngilizcesi için yeni ayar: announcement_en.",
    ],
    settings: ["announcement_en"],
  },
  {
    version: "4.2",
    date: "2026-09-26",
    public: {
      tr: {
        title: "AI kredileri",
        items: [
          "AI işlemleri kredi kullanır: açıklamayı güçlendirme ve stack önerisi 1, prompt iyileştirme 3 kredi. Prompt üretimi ücretsiz ve sınırsız.",
          "Başarısız bir AI çağrısında kredin iade edilir.",
        ],
      },
      en: {
        title: "AI credits",
        items: [
          "AI actions use credits: Enhance and stack suggestions cost 1, prompt refinement 3. Generating prompts is free and unlimited.",
          "If an AI request fails, your credits are refunded.",
        ],
      },
    },
    title: "Kredi sistemi, gerçek maliyet takibi, kanal/indirim bağlantıları, güvenlik düzeltmesi",
    items: [
      "GÜVENLİK: kullanıcılar kendi profilinde plan/rol alanını değiştiremez (0006_security.sql; RLS + tetikleyici).",
      "Kredi sistemi: enhance 1, stack 1, iyileştir 3 kredi. Ziyaretçi günde 3, Free günde 5, Pro ayda 1.000 (günde ≤150) — hepsi Ayarlar → Krediler'den.",
      "Plana göre model: Free/ziyaretçi Claude Haiku 4.5, Pro Claude Sonnet 5 (Ayarlar → AI). Model kalkarsa otomatik Sonnet 5'e düşer.",
      "Her AI çağrısının gerçek token sayısı ve modeli kaydedilir; Kullanım sayfası gerçek maliyeti gösterir. Başarısız çağrıda kredi iade edilir.",
      "?code=KOD bağlantıları: kod 30 gün saklanır ve Lemon Squeezy ödemesine otomatik uygulanır; lansman kuponu ayarı da otomatik uygulanır.",
      "Kanal takibi: utm_source / ref / dış site ilk ziyarette kaydedilir, kayıtta profile yazılır. Yeni admin sayfası: Kanallar (+ kampanya bağlantısı oluşturucu).",
      "Fiyat sayfası ayarlardan beslenir (krediler, model, kupon), İngilizce metinleri hazır.",
    ],
    settings: ["free_credits_per_day", "pro_credits_per_month", "credit_cost_refine", "ai_model_free", "ai_model_pro", "launch_coupon"],
  },
  {
    version: "4.1",
    date: "2026-09-26",
    public: {
      tr: {
        title: "Yasal sayfalar ve çerez izni",
        items: [
          "Kullanım koşulları, gizlilik (KVKK aydınlatma), çerez ve iade politikaları Türkçe ve İngilizce.",
          "Analitik ve reklam çerezleri yalnızca izin verirsen yüklenir; tercihini istediğin zaman değiştirebilirsin.",
        ],
      },
      en: {
        title: "Legal pages and cookie consent",
        items: [
          "Terms of use, privacy, cookie and refund policies in English and Turkish.",
          "Analytics and advertising cookies load only if you allow them, and you can change your choice any time.",
        ],
      },
    },
    title: "Yasal sayfalar, çerez izni, İngilizce altyapısı",
    items: [
      "/legal/terms, /legal/privacy (KVKK aydınlatma), /legal/cookies, /legal/refund — Türkçe + İngilizce (/en/legal/…).",
      "İşletmeci adı, e-posta, adres ve vergi bilgisi admin ayarlarından (Yasal grubu) değiştirilebilir; sayfalara otomatik yansır.",
      "Çerez bandı: GA4 / Google Ads / Meta Pixel yalnızca izin verilirse yüklenir (Consent Mode v2). Etiket tanımlı değilse bant görünmez.",
      "Dönüşüm olayları izin kategorisine göre gönderilir (analitik ↔ reklam).",
      "Tüm alt bilgilere ve giriş formuna yasal bağlantılar eklendi; fiyat sayfasına güvenli ödeme + 14 gün iade notu.",
      "i18n altyapısı: /en yolları, dil düğmesi (yalnızca İngilizcesi olan sayfalarda görünür), pm_lang çerezi.",
    ],
    settings: ["legal_name", "legal_email", "legal_address", "legal_registry"],
  },
  {
    version: "4.0",
    date: "2026-09-26",
    public: {
      tr: {
        title: "Rehber ve llms.txt",
        items: [
          "Studio'ya iyi içerik girmenin rehberi (Rehber sayfası) ve AI ajanları için llms.txt.",
        ],
      },
      en: {
        title: "Guide and llms.txt",
        items: [
          "A guide to getting the most out of Studio, plus llms.txt for AI agents.",
        ],
      },
    },
    title: "Admin paneli, çalışma zamanı ayarları, dokümantasyon",
    items: [
      "/admin: genel bakış KPI'ları, kullanıcılar (plan/rol/ban), abonelikler, kullanım grafikleri, paylaşım moderasyonu, ayarlar, sistem.",
      "Ayarlar veritabanından okunur: AI kill switch, model, günlük/aylık kotalar, bakım modu, duyuru şeridi, lansman kuponu.",
      "Kota fonksiyonları (consume_ai_call) artık admin ayarlarını kullanır; Pro için aylık tavan eklendi.",
      "/docs: Studio'ya içerik girme rehberi + /llms.txt (AI ajanları için).",
      "Analitik: GA4 / Google Ads / Meta Pixel etiketleri ortam değişkeniyle açılır; dönüşüm olayları (sign_up, generate, begin_checkout, purchase).",
      "Siteden GitHub bağlantıları kaldırıldı.",
    ],
    settings: ["maintenance_mode", "ai_enabled", "ai_model", "pro_ai_per_month", "announcement", "launch_coupon"],
  },
  {
    version: "3.2",
    date: "2026-09-26",
    public: {
      tr: {
        title: "Free ve Pro planları, proje tipi sayfaları",
        items: [
          "Free: 3 uzman ve 2 çıktı formatı. Pro: tüm uzmanlar, Mega Chain, 5 format ve Export to Builders.",
          "Her proje tipi için bir başlangıç sayfası: Studio'yu o tipin uzmanları, stack'i ve özellikleriyle açar.",
        ],
      },
      en: {
        title: "Free and Pro plans, project type pages",
        items: [
          "Free: 3 experts and 2 output formats. Pro: every expert, Mega Chain, 5 formats and Export to Builders.",
          "A starter page for every project type that opens Studio with that type's experts, stack and features.",
        ],
      },
    },
    title: "Monster Pro, Free/Pro ayrımı, programmatic SEO",
    items: [
      "Lemon Squeezy ile $29/ay – $290/yıl abonelik; webhook ile plan güncellemesi; müşteri portalı.",
      "Free: 3 uzman + 2 format; Pro: 12 uzman, Mega Chain, 5 format, Export to Builders.",
      "22 proje tipi için /prompt/<slug> landing sayfaları ve /prompt hub'ı; Studio ?type= hızlı başlangıç.",
    ],
  },
  {
    version: "3.1",
    date: "2026-09-25",
    public: {
      tr: {
        title: "Paylaşılabilir prompt sayfaları",
        items: [
          "Her versiyonu herkese açık bir sayfa olarak paylaş; başkaları kopyalayabilir, indirebilir ya da Studio'da çatallayabilir.",
          "Şifre sıfırlama eklendi.",
        ],
      },
      en: {
        title: "Shareable prompt pages",
        items: [
          "Share any version as a public page; others can copy it, download it or fork it in Studio.",
          "Password reset added.",
        ],
      },
    },
    title: "Paylaşılabilir prompt sayfaları",
    items: ["/p/<slug> herkese açık sayfa, çatallama, sitemap, Open Graph.", "Şifre sıfırlama ve hesap sayfası."],
  },
  {
    version: "2.0",
    date: "2026-09-24",
    public: {
      tr: {
        title: "Hesaplar ve kütüphane",
        items: [
          "E-posta ve şifreyle ya da sihirli bağlantıyla giriş; projelerin kütüphanende, her üretim bir versiyon olarak saklanıyor.",
        ],
      },
      en: {
        title: "Accounts and library",
        items: [
          "Sign in with email and password or a magic link; your projects live in your library and every generation is kept as a version.",
        ],
      },
    },
    title: "Hesaplar ve kütüphane",
    items: ["Supabase Auth, proje kütüphanesi, versiyon geçmişi, hesaba bağlı günlük AI hakkı, Resend SMTP."],
  },
];
