import { EXPERTS, TEMPLATES } from "./data";
import { localizePreset, presetPatch, stackPatch, stackPatchFor } from "./type-presets";
import type { StudioState } from "./types";

/**
 * Ready-made projects ("Hazır şablonlar" in the Studio menu). A template starts from its project type's
 * recommendation (type-presets.ts) and adds its own idea text, and where the product needs it its own stack,
 * features and experts. The project name is left empty on purpose: the reference product's name is not the user's.
 *
 * The Studio loads this file when a template is first used, so the texts stay out of the page's first load.
 * The labels and the type of each template are in data.ts (TEMPLATES).
 */
interface TemplateText {
  pitch: string;
  description: string;
  audience: { role: string; pain: string; budget: string };
  competitors: [string, string, string];
  usp: string;
}

export interface TemplateBody {
  tr: TemplateText;
  en: TemplateText;
  /** Replace the type's recommendation where set. */
  stack?: string[];
  features?: string[];
  experts?: string[];
  monetization?: string[];
  payments?: string[];
  compliance?: string[];
}

export const TEMPLATE_BODIES: Record<string, TemplateBody> = {
  linear: {
    stack: ["Next.js 16 (App Router)", "Hono + CF Workers", "Neon Serverless", "Clerk", "Liveblocks", "Resend", "Typesense"],
    features: [
      "Email/Pass + Magic Link",
      "Social OAuth (Google/Github)",
      "Team Invite & Roles",
      "Dashboard + Command Palette",
      "Kanban / Board View",
      "Global Search (⌘K)",
      "Realtime Presence",
      "Comments & Threads",
      "Notifications Center",
      "Integrations (Slack/Notion/Sheets)",
      "Billing & Subscriptions",
    ],
    experts: ["cto", "pm", "design", "growth", "monet"],
    monetization: ["Freemium", "Subscription (MRR)"],
    tr: {
      pitch: "Yazılım ekipleri için klavyeyle kullanılan, hızlı bir iş takip aracı: işler, döngüler ve yol haritası tek yerde.",
      description:
        "Ekip işleri klavye kısayollarıyla açar, önceliklendirir ve haftalık döngülere bağlar. Pano ve liste görünümü, anlık güncellenen durumlar, GitHub ve Slack bağlantısı var. İlk sürümde zaman takibi ve kaynak planlaması yok. Hedef: bir işi açmak 5 saniyeden kısa sürsün.",
      audience: { role: "5-50 kişilik yazılım ekiplerinin teknik liderleri", pain: "Ağır ve yavaş proje araçlarında kaybolan işler", budget: "Kullanıcı başına aylık $8-12" },
      competitors: ["Linear", "Jira", "Asana"],
      usp: "Türkçe arayüz, yurt içi fatura ve 10 kişiye kadar sabit fiyat; kurulum 5 dakikadan kısa sürer.",
    },
    en: {
      pitch: "A fast, keyboard-first issue tracker for software teams: issues, cycles and the roadmap in one place.",
      description:
        "Teams create, prioritize and schedule issues into weekly cycles with keyboard shortcuts. Board and list views, live status updates, GitHub and Slack integrations. Time tracking and resource planning are out of the first release. Goal: creating an issue takes under 5 seconds.",
      audience: { role: "Tech leads of 5-50 person software teams", pain: "Issues getting lost in heavy, slow project tools", budget: "$8-12 per user per month" },
      competitors: ["Linear", "Jira", "Asana"],
      usp: "Flat pricing up to 10 people, imports from Jira and Trello, and a setup that takes under 5 minutes.",
    },
  },
  notion: {
    stack: ["Next.js 16 (App Router)", "Hono + CF Workers", "PostgreSQL + pgvector", "Better Auth", "Claude Sonnet 5", "Vercel AI SDK", "Liveblocks", "UploadThing"],
    features: [
      "Email/Pass + Magic Link",
      "Social OAuth (Google/Github)",
      "Team Invite & Roles",
      "Advanced CRUD + Bulk Ops",
      "File Upload + CDN",
      "Global Search (⌘K)",
      "Comments & Threads",
      "Realtime Presence",
      "AI Assistant Copilot",
      "Billing & Subscriptions",
    ],
    experts: ["ai", "cto", "design", "pm", "monet"],
    monetization: ["Freemium", "Subscription (MRR)"],
    tr: {
      pitch: "Küçük ekipler için notları, belgeleri ve wiki'yi tek yerde toplayan, içeriğe soru sorulabilen çalışma alanı.",
      description:
        "Ekip sayfalar ve iç içe belgeler oluşturur, birlikte düzenler ve yorum yazar. AI asistan yalnız ekibin kendi belgelerinden, kaynak göstererek yanıt verir; toplantı notunu özetler, taslak çıkarır. İlk sürümde veritabanı görünümleri ve herkese açık site yayını yok.",
      audience: {
        role: "10-100 kişilik ekiplerin operasyon ve ürün yöneticileri",
        pain: "Bilginin sohbetlere ve dosyalara dağılması, aynı sorunun tekrar tekrar sorulması",
        budget: "Kullanıcı başına aylık $8-15",
      },
      competitors: ["Notion", "Confluence", "Slite"],
      usp: "AI yanıtları yalnız ekibin belgelerine dayanır ve her cümlenin kaynağını gösterir; veriler Türkiye'de ya da AB'de barındırılır.",
    },
    en: {
      pitch: "A workspace for small teams that keeps notes, docs and the wiki in one place and answers questions from them.",
      description:
        "Teams create pages and nested docs, edit them together and leave comments. The AI assistant answers only from the team's own documents and cites its sources; it summarizes meeting notes and drafts pages. Database views and public site publishing are out of the first release.",
      audience: {
        role: "Operations and product leads at 10-100 person teams",
        pain: "Knowledge scattered across chats and files, the same question asked again and again",
        budget: "$8-15 per user per month",
      },
      competitors: ["Notion", "Confluence", "Slite"],
      usp: "AI answers rely only on the team's own documents and show the source of every sentence; data stays in the EU.",
    },
  },
  shopify: {
    features: [
      "Email/Pass + Magic Link",
      "Advanced CRUD + Bulk Ops",
      "Global Search (⌘K)",
      "File Upload + CDN",
      "Ratings & Reviews",
      "Notifications Center",
      "SEO Pages & Sitemap",
      "CMS & Blog",
      "Analytics Charts",
      "Webhooks & Events",
    ],
    monetization: ["One-time + Lifetime"],
    tr: {
      pitch: "Kendi markasıyla satış yapan üreticiler için hızlı açılan, arama ve SEO'su güçlü bir online mağaza.",
      description:
        "Mağaza ürün kataloğunu, varyantları, stok ve kampanyaları tek panelden yönetir. Vitrin sayfaları sunucuda hazırlanır ve mobilde 2 saniyenin altında açılır. Ödeme Iyzico ya da PayTR ile 3D Secure üzerinden alınır, fatura otomatik kesilir. İlk sürümde pazaryeri entegrasyonu yok.",
      audience: {
        role: "Kendi markasıyla satış yapan küçük ve orta ölçekli üreticiler",
        pain: "Hazır temalarda yavaş açılan sayfalar ve pazaryerine ödenen yüksek komisyon",
        budget: "Aylık 1.500-5.000 TL",
      },
      competitors: ["Shopify", "ikas", "Ticimax"],
      usp: "Ürün sayfaları mobilde 2 saniyenin altında açılır; Iyzico, PayTR ve e-Fatura kurulumdan itibaren hazırdır.",
    },
    en: {
      pitch: "A fast online store for brands that sell direct, with strong search and SEO out of the box.",
      description:
        "The store manages the catalog, variants, stock and promotions from one admin. Storefront pages are rendered on the server and load in under 2 seconds on mobile. Checkout runs on Stripe with 3D Secure, and receipts are sent automatically. Marketplace integrations are out of the first release.",
      audience: {
        role: "Small and mid-size brands that sell directly to customers",
        pain: "Slow pages on off-the-shelf themes and high marketplace commissions",
        budget: "$50-200 a month",
      },
      competitors: ["Shopify", "BigCommerce", "Medusa"],
      usp: "Product pages load in under 2 seconds on mobile, and search, filters and structured data are ready from day one.",
    },
  },
  ubereats: {
    features: [
      "Social OAuth (Google/Github)",
      "Advanced CRUD + Bulk Ops",
      "Realtime Presence",
      "Ratings & Reviews",
      "Notifications Center",
      "Push Notifications",
      "Referral + Credits",
      "Admin Panel + Impersonate",
      "Analytics Charts",
    ],
    tr: {
      pitch: "Bir ilçedeki restoranları, müşterileri ve kuryeleri buluşturan yemek siparişi ve teslimat uygulaması.",
      description:
        "Müşteri menüden sipariş verir ve kuryeyi haritada canlı izler. Restoran siparişi tablet panelinden onaylar, hazırlık süresini girer; kurye uygulaması en yakın işi önerir. Ödeme uygulama içinde alınır, komisyon her hafta restorana raporlanır. İlk sürüm tek ilçe için, market siparişi yok.",
      audience: { role: "Tek bir ilçede hizmet veren restoranlar ve müşterileri", pain: "Büyük platformların yüksek komisyonu ve geç gelen ödemeler", budget: "Sipariş başına %10-12 komisyon" },
      competitors: ["Uber Eats", "Yemeksepeti", "Getir Yemek"],
      usp: "Komisyon %12 ile sınırlıdır ve restoranın ödemesi her hafta yatar; restoran kendi kuryesini de kullanabilir.",
    },
    en: {
      pitch: "A food ordering and delivery app that connects restaurants, customers and couriers in one neighborhood.",
      description:
        "Customers order from the menu and follow the courier live on the map. Restaurants accept orders on a tablet dashboard and set the prep time; the courier app suggests the nearest job. Payment is taken in the app and commissions are reported to the restaurant every week. The first release covers one district, with no grocery orders.",
      audience: { role: "Restaurants serving a single district, and their customers", pain: "High commissions on the big platforms and late payouts", budget: "10-12% commission per order" },
      competitors: ["Uber Eats", "DoorDash", "Deliveroo"],
      usp: "Commission is capped at 12% and restaurants are paid every week; a restaurant can also use its own couriers.",
    },
  },
  calcom: {
    features: [
      "Email/Pass + Magic Link",
      "Social OAuth (Google/Github)",
      "Team Invite & Roles",
      "Calendar & Scheduling",
      "Notifications Center",
      "Billing & Subscriptions",
      "Integrations (Slack/Notion/Sheets)",
      "Webhooks & Events",
      "Analytics Charts",
    ],
    tr: {
      pitch: "Danışmanlar ve klinikler için, müşterinin uygun saati kendisinin seçtiği online randevu sayfası.",
      description:
        "Uzman çalışma saatlerini ve hizmet sürelerini tanımlar, takvimini bağlar. Müşteri bağlantıya girip uygun saati seçer, isterse ön ödeme yapar; iki tarafa da SMS ve e-posta hatırlatması gider. Aynı saate iki randevu veritabanı seviyesinde engellenir. İlk sürümde grup dersleri ve paket satışı yok.",
      audience: { role: "Danışmanlar, diyetisyenler, psikologlar ve küçük klinikler", pain: "Telefon ve mesajla randevu ayarlamak, gelmeyen müşteriler", budget: "Aylık $10-25" },
      competitors: ["Cal.com", "Calendly", "Acuity Scheduling"],
      usp: "Ön ödemeli randevu ve SMS hatırlatması gelmeyen müşteri sayısını azaltır; Iyzico ile ödeme ilk günden hazırdır.",
    },
    en: {
      pitch: "An online booking page for consultants and clinics where clients pick an open slot themselves.",
      description:
        "Professionals set their working hours and service lengths and connect their calendar. Clients open the link, pick a free slot and can prepay; both sides get SMS and email reminders. Double bookings are blocked at the database level. Group classes and package sales are out of the first release.",
      audience: { role: "Consultants, dietitians, therapists and small clinics", pain: "Arranging appointments by phone and chat, and clients who don't show up", budget: "$10-25 a month" },
      competitors: ["Cal.com", "Calendly", "Acuity Scheduling"],
      usp: "Prepaid bookings and SMS reminders cut no-shows, and each professional gets a booking page on their own domain.",
    },
  },
  producthunt: {
    features: [
      "Social OAuth (Google/Github)",
      "Advanced CRUD + Bulk Ops",
      "File Upload + CDN",
      "Comments & Threads",
      "Ratings & Reviews",
      "Notifications Center",
      "Global Search (⌘K)",
      "SEO Pages & Sitemap",
      "Admin Panel + Impersonate",
    ],
    experts: ["cto", "growth", "design", "seo"],
    monetization: ["Freemium", "One-time + Lifetime"],
    tr: {
      pitch: "Yeni çıkan ürünlerin her gün paylaşıldığı, oylandığı ve yorumlandığı bir lansman topluluğu.",
      description:
        "Üretici ürününü görseller ve kısa bir açıklamayla ekler; topluluk gün boyunca oy verir ve soru sorar. Günün, haftanın ve ayın ürünleri listelenir, her ürünün arama motorlarında görünen kendi sayfası olur. Sahte oyları sınırlamak için hesap yaşı ve hız sınırı uygulanır. İlk sürümde iş ilanı ve etkinlik bölümü yok.",
      audience: {
        role: "Türkiye'de ürün çıkaran bağımsız geliştiriciler ve girişimler",
        pain: "Yeni ürünü ilk kullanıcılara duyuracak yerel bir yer olmaması",
        budget: "Ücretsiz; öne çıkarma için tek seferlik ödeme",
      },
      competitors: ["Product Hunt", "Hacker News", "Indie Hackers"],
      usp: "Yalnız Türkçe ürünler ve topluluk; her lansman, kurucunun 24 saat içinde yanıtladığı soru-cevap ile yayınlanır.",
    },
    en: {
      pitch: "A launch community where new products are shared, upvoted and discussed every day.",
      description:
        "Makers add a product with images and a short description; the community votes and asks questions through the day. Products of the day, week and month are listed, and every product gets its own page that search engines can index. Account age and rate limits keep fake votes down. Job listings and events are out of the first release.",
      audience: {
        role: "Indie makers and startups launching products in one niche",
        pain: "No focused place to reach the first users of a new product",
        budget: "Free; one-time payment for featured placement",
      },
      competitors: ["Product Hunt", "Hacker News", "Indie Hackers"],
      usp: "One niche only, and every launch goes out with a Q&A the maker answers within 24 hours.",
    },
  },
  framer: {
    features: [
      "Social OAuth (Google/Github)",
      "Multi-tenancy",
      "File Upload + CDN",
      "Realtime Presence",
      "CMS & Blog",
      "SEO Pages & Sitemap",
      "Contact Forms & Lead Capture",
      "Billing & Subscriptions",
      "Analytics Charts",
    ],
    tr: {
      pitch: "Tasarımcıların kod yazmadan sürükle bırak ile site kurup kendi alan adında yayınladığı bir site oluşturucu.",
      description:
        "Kullanıcı hazır bölümlerle sayfayı kurar, metin ve görselleri yerinde düzenler, mobil görünümü ayrı ayarlar. Blog ve form içeriği yerleşik CMS'ten gelir; yayınla düğmesi siteyi alan adına saniyeler içinde gönderir. İlk sürümde e-ticaret ve üyelik sistemi yok.",
      audience: { role: "Serbest çalışan tasarımcılar ve küçük ajanslar", pain: "Müşteri sitesindeki her değişiklik için geliştirici beklemek", budget: "Site başına aylık $10-20" },
      competitors: ["Framer", "Webflow", "Wix Studio"],
      usp: "Türkçe şablonlar ve KVKK çerez bildirimi hazır gelir; yayınlanan sayfalar statik olduğu için hızlı açılır.",
    },
    en: {
      pitch: "A site builder where designers drag, drop and publish to their own domain without writing code.",
      description:
        "Users build pages from ready-made sections, edit text and images in place and tune the mobile layout separately. Blog and form content comes from a built-in CMS; the publish button ships the site to the domain in seconds. E-commerce and memberships are out of the first release.",
      audience: { role: "Freelance designers and small agencies", pain: "Waiting for a developer every time a client site needs a change", budget: "$10-20 per site per month" },
      competitors: ["Framer", "Webflow", "Wix Studio"],
      usp: "Published pages are static, so they load fast, and a cookie-consent banner and SEO settings come ready in every template.",
    },
  },
  stripe: {
    features: [
      "Email/Pass + Magic Link",
      "2FA & Passkeys",
      "Team Invite & Roles",
      "Dashboard + Command Palette",
      "Advanced CRUD + Bulk Ops",
      "Analytics Charts",
      "Billing & Subscriptions",
      "Webhooks & Events",
      "API Keys & Rate Limit",
      "Audit Logs",
    ],
    payments: ["iyzico", "stripe", "paddle"],
    tr: {
      pitch: "Abonelikle satış yapan işletmeler için tahsilat, fatura ve gelir raporlarını tek ekranda gösteren ödeme paneli.",
      description:
        "İşletme müşterilerini, aboneliklerini ve ödemelerini tek panelde görür. Başarısız ödemeler otomatik yeniden denenir, müşteriye hatırlatma gider. Aylık yinelenen gelir, kayıp ve tahsilat oranı grafiklerle izlenir; her ödeme için e-Fatura kesilir. İlk sürümde kendi ödeme altyapısı yok; Iyzico, Stripe ve Paddle hesapları bağlanır.",
      audience: { role: "Abonelik satan SaaS kurucuları ve finans sorumluları", pain: "Tahsilatı, faturayı ve gelir raporunu ayrı araçlardan toplamak", budget: "Aylık $29-99" },
      competitors: ["Stripe Dashboard", "Chargebee", "Baremetrics"],
      usp: "Iyzico, Stripe ve Paddle ödemelerini tek gelir raporunda birleştirir; e-Fatura ve başarısız ödeme takibi otomatiktir.",
    },
    en: {
      pitch: "A payments dashboard for subscription businesses that shows collections, invoices and revenue reports on one screen.",
      description:
        "The business sees its customers, subscriptions and payments in one dashboard. Failed payments are retried automatically and the customer gets a reminder. Monthly recurring revenue, churn and collection rate are tracked in charts, and every payment gets an invoice. The first release has no payment rails of its own; it connects Stripe and Paddle accounts.",
      audience: { role: "SaaS founders and finance leads who sell subscriptions", pain: "Piecing together collections, invoices and revenue reports from separate tools", budget: "$29-99 a month" },
      competitors: ["Stripe Dashboard", "Chargebee", "Baremetrics"],
      usp: "Combines Stripe and Paddle payments in one revenue report, with automatic follow-up on failed payments.",
    },
  },
  superhuman: {
    stack: ["Next.js 16 (App Router)", "Hono + CF Workers", "Neon Serverless", "Upstash Redis", "Better Auth", "Claude Haiku 4.5", "Vercel AI SDK", "Typesense"],
    features: [
      "Social OAuth (Google/Github)",
      "Dashboard + Command Palette",
      "Global Search (⌘K)",
      "Notifications Center",
      "Calendar & Scheduling",
      "AI Assistant Copilot",
      "Offline Mode & Sync",
      "In-app Onboarding Tour",
      "Billing & Subscriptions",
    ],
    experts: ["cto", "design", "ai", "pm", "monet"],
    monetization: ["Subscription (MRR)"],
    tr: {
      pitch: "Gelen kutusunu klavyeyle yöneten yoğun profesyoneller için hızlı bir e-posta istemcisi.",
      description:
        "Kullanıcı Gmail ya da Outlook hesabını bağlar; her işlem klavye kısayoluyla yapılır ve 100 milisaniyenin altında yanıt verir. AI asistan uzun yazışmaları özetler ve yanıt taslağı hazırlar; e-postalar sonraya ertelenebilir, takip hatırlatması kurulabilir. İlk sürümde ortak gelen kutusu yok.",
      audience: { role: "Günde 100'den fazla e-posta alan kurucular ve satış yöneticileri", pain: "Gelen kutusunu boşaltmaya her gün saatler harcamak", budget: "Aylık $15-30" },
      competitors: ["Superhuman", "Spark", "Shortwave"],
      usp: "Türkçe yazışmalarda özet ve yanıt taslağı her planda vardır; bütün işlemler klavyeden, çevrimdışıyken de çalışır.",
    },
    en: {
      pitch: "A fast email client for busy professionals who run their inbox from the keyboard.",
      description:
        "Users connect a Gmail or Outlook account; every action has a keyboard shortcut and responds in under 100 milliseconds. The AI assistant summarizes long threads and drafts replies; emails can be snoozed and follow-up reminders set. Shared inboxes are out of the first release.",
      audience: { role: "Founders and sales leads who get more than 100 emails a day", pain: "Spending hours every day getting the inbox to zero", budget: "$15-30 a month" },
      competitors: ["Superhuman", "Spark", "Shortwave"],
      usp: "Everything works from the keyboard and offline, with AI summaries and reply drafts included in every plan.",
    },
  },
  loom: {
    stack: ["Next.js 16 (App Router)", "Hono + CF Workers", "Supabase", "Supabase Auth", "Groq (open models)", "Cloudflare R2", "Resend"],
    features: [
      "Social OAuth (Google/Github)",
      "Team Invite & Roles",
      "File Upload + CDN",
      "Comments & Threads",
      "Notifications Center",
      "In-app Onboarding Tour",
      "Referral + Credits",
      "Billing & Subscriptions",
      "Analytics Charts",
    ],
    tr: {
      pitch: "Ekiplerin ekranını ve kamerasını kaydedip tek bağlantıyla paylaştığı video mesaj aracı.",
      description:
        "Kullanıcı tarayıcıdan ekranını ve kamerasını kaydeder; kayıt biter bitmez paylaşım bağlantısı hazır olur. İzleyen kişi videonun belirli saniyesine yorum bırakır, kaydı yapan kimin ne kadarını izlediğini görür. Ücretsiz planda video 5 dakikayla sınırlıdır. İlk sürümde masaüstü uygulaması ve video düzenleme yok.",
      audience: { role: "Uzaktan çalışan ürün, destek ve satış ekipleri", pain: "Yazıyla anlatması uzun süren konular için toplantı ayarlamak", budget: "Kullanıcı başına aylık $8-12" },
      competitors: ["Loom", "Vimeo Record", "Tella"],
      usp: "Kurulum gerektirmez, tarayıcıda çalışır; Türkçe otomatik altyazı ve konuşma dökümü her videoda hazırdır.",
    },
    en: {
      pitch: "A video messaging tool where teams record their screen and camera and share it with one link.",
      description:
        "Users record their screen and camera from the browser; the share link is ready the moment the recording ends. Viewers comment on a specific second of the video, and the author sees who watched how much. Videos are limited to 5 minutes on the free plan. A desktop app and video editing are out of the first release.",
      audience: { role: "Remote product, support and sales teams", pain: "Setting up a meeting for things that take too long to explain in writing", budget: "$8-12 per user per month" },
      competitors: ["Loom", "Vimeo Record", "Tella"],
      usp: "Runs in the browser with nothing to install; automatic captions and a transcript come with every video.",
    },
  },
  gumroad: {
    features: [
      "Email/Pass + Magic Link",
      "File Upload + CDN",
      "Billing & Subscriptions",
      "Affiliate System",
      "Ratings & Reviews",
      "Notifications Center",
      "SEO Pages & Sitemap",
      "Webhooks & Events",
      "Analytics Charts",
    ],
    monetization: ["Commission %"],
    tr: {
      pitch: "İçerik üreticilerinin e-kitap, şablon ve kurs gibi dijital ürünlerini tek sayfadan sattığı satış platformu.",
      description:
        "Üretici ürününü yükler, fiyatını belirler ve satış sayfasının bağlantısını paylaşır. Alıcı kartla öder; dosya e-postayla ve indirme sayfasıyla anında teslim edilir. İndirim kodu, satış ortaklığı ve satış raporları yerleşiktir; KDV ve fatura otomatik hesaplanır. İlk sürümde abonelik ve topluluk özelliği yok.",
      audience: { role: "Türkiye'deki içerik üreticileri, eğitmenler ve tasarımcılar", pain: "Yurt dışı platformlarda TL ile tahsilatın ve fatura kesmenin zorluğu", budget: "Satış başına %5-8 komisyon" },
      competitors: ["Gumroad", "Lemon Squeezy", "Shopier"],
      usp: "TL ile tahsilat, otomatik e-Arşiv fatura ve haftalık ödeme; aylık sabit ücret yoktur.",
    },
    en: {
      pitch: "A sales platform where creators sell digital products such as e-books, templates and courses from a single page.",
      description:
        "Creators upload a product, set a price and share the link to its sales page. Buyers pay by card and get the file at once, by email and on a download page. Discount codes, affiliates and sales reports are built in; sales tax is calculated automatically. Subscriptions and community features are out of the first release.",
      audience: { role: "Creators, educators and designers who sell digital products", pain: "High platform fees and slow payouts", budget: "5-8% commission per sale" },
      competitors: ["Gumroad", "Lemon Squeezy", "Payhip"],
      usp: "No monthly fee, weekly payouts, and a sales page that takes under 5 minutes to set up.",
    },
  },
  substack: {
    features: [
      "Email/Pass + Magic Link",
      "CMS & Blog",
      "Billing & Subscriptions",
      "Comments & Threads",
      "Referral + Credits",
      "Notifications Center",
      "SEO Pages & Sitemap",
      "Analytics Charts",
    ],
    experts: ["monet", "pm", "copy", "growth", "seo"],
    monetization: ["Subscription (MRR)", "Commission %"],
    tr: {
      pitch: "Yazarların bültenini yayınladığı ve okurlarından aylık abonelikle gelir elde ettiği bülten platformu.",
      description:
        "Yazar yazısını editörde hazırlar; yazı aynı anda e-posta olarak gönderilir ve web'de yayınlanır. Bazı yazılar yalnız ücretli abonelere açılır; okur kartla aylık ya da yıllık abone olur. Açılma oranı, yeni abone ve gelir raporları panelde görünür. İlk sürümde podcast ve sohbet yok.",
      audience: { role: "Türkçe yazan gazeteciler, uzmanlar ve bağımsız yazarlar", pain: "Okurdan TL ile abonelik toplamanın ve fatura kesmenin zorluğu", budget: "Abonelik gelirinden %8-10 komisyon" },
      competitors: ["Substack", "Beehiiv", "Ghost"],
      usp: "TL abonelik, Türkçe arayüz ve yazarın kendi alan adı; abone listesi her zaman dışa aktarılabilir.",
    },
    en: {
      pitch: "A newsletter platform where writers publish and earn monthly subscription income from their readers.",
      description:
        "Writers prepare a post in the editor; it goes out by email and is published on the web at the same time. Some posts are open only to paying subscribers; readers subscribe monthly or yearly by card. Open rates, new subscribers and revenue are reported in the dashboard. Podcasts and chat are out of the first release.",
      audience: { role: "Journalists, experts and independent writers", pain: "Platform fees that take a large share of subscription income", budget: "5% commission on subscription income" },
      competitors: ["Substack", "Beehiiv", "Ghost"],
      usp: "A 5% commission, the writer's own domain, and a subscriber list that can be exported at any time.",
    },
  },
  raycast: {
    stack: ["Next.js 16 (App Router)", "Hono + CF Workers", "PostgreSQL + pgvector", "Better Auth", "Claude Sonnet 5", "Claude Haiku 4.5", "MCP Servers", "Vercel AI SDK"],
    features: [
      "Social OAuth (Google/Github)",
      "Dashboard + Command Palette",
      "Global Search (⌘K)",
      "AI Assistant Copilot",
      "Agent Memory & Tools (MCP)",
      "Human-in-the-loop Approvals",
      "Integrations (Slack/Notion/Sheets)",
      "API Keys & Rate Limit",
      "Billing & Subscriptions",
    ],
    experts: ["ai", "cto", "design", "agents", "monet"],
    monetization: ["Freemium", "Hybrid / Credits"],
    tr: {
      pitch: "Tek kısayolla açılan, bağlı araçlarda arama yapan ve komutları AI ile çalıştıran bir komut paleti.",
      description:
        "Kullanıcı kısayola basar, ne istediğini yazar; palet takvim, e-posta, belge ve görev araçlarında arar ya da işlemi yapar. Sık yapılan işler kayıtlı komut olur: toplantı notunu özetle, yanıt taslağı yaz, görev aç. Araçlar MCP sunucuları üzerinden bağlanır. İlk sürüm web uygulaması ve tarayıcı eklentisi; masaüstü uygulaması yok.",
      audience: { role: "Gün içinde çok sayıda araç arasında geçiş yapan bilgi çalışanları", pain: "Aynı bilgiyi bulmak için beş ayrı aracı tek tek açmak", budget: "Aylık $8-16" },
      competitors: ["Raycast AI", "Alfred", "Notion AI"],
      usp: "Bağlı bütün araçlarda tek aramayla sonuç verir; bir işlemi yapmadan önce her adım için onay ister.",
    },
    en: {
      pitch: "A command palette that opens with one shortcut, searches connected tools and runs commands with AI.",
      description:
        "Users press the shortcut and type what they want; the palette searches calendar, email, docs and task tools, or carries out the action. Frequent jobs become saved commands: summarize meeting notes, draft a reply, create a task. Tools connect through MCP servers. The first release is a web app and a browser extension, with no desktop app.",
      audience: { role: "Knowledge workers who switch between many tools all day", pain: "Opening five separate tools to find the same piece of information", budget: "$8-16 a month" },
      competitors: ["Raycast AI", "Alfred", "Notion AI"],
      usp: "One search across every connected tool, and it asks for approval before each action it takes.",
    },
  },
  retool: {
    stack: ["Next.js 16 (App Router)", "NestJS", "PostgreSQL + pgvector", "WorkOS SSO", "Trigger.dev"],
    features: [
      "RBAC + Permissions",
      "Multi-tenancy",
      "Team Invite & Roles",
      "Advanced CRUD + Bulk Ops",
      "Workflow Builder",
      "Integrations (Slack/Notion/Sheets)",
      "API Keys & Rate Limit",
      "Audit Logs",
      "Billing & Subscriptions",
    ],
    experts: ["cto", "design", "security", "devops", "monet"],
    monetization: ["Subscription (MRR)"],
    compliance: ["KVKK/GDPR", "SOC2"],
    tr: {
      pitch: "Operasyon ekiplerinin veritabanına ve API'lere bağlanıp sürükle bırak ile iç araç kurduğu platform.",
      description:
        "Kullanıcı PostgreSQL, REST API ya da Google Sheets kaynağını bağlar; tablo, form ve düğme bileşenlerini sürükleyip sorgulara bağlar. Her uygulama için rol bazlı erişim tanımlanır ve yapılan her işlem denetim kaydına yazılır. İlk sürümde mobil uygulama üretimi ve kendi sunucunda barındırma yok.",
      audience: { role: "Orta ölçekli şirketlerin operasyon ve destek ekipleri", pain: "Her iç araç için geliştirici ekibinden haftalarca sıra beklemek", budget: "Kullanıcı başına aylık $10-25" },
      competitors: ["Retool", "Appsmith", "Budibase"],
      usp: "Veriler şirketin kendi veritabanında kalır; rol bazlı erişim ve denetim kaydı bütün planlarda vardır.",
    },
    en: {
      pitch: "A platform where operations teams connect databases and APIs and build internal tools by drag and drop.",
      description:
        "Users connect a PostgreSQL, REST API or Google Sheets source, then drag tables, forms and buttons onto the page and bind them to queries. Role-based access is set per app and every action is written to the audit log. Mobile app output and self-hosting are out of the first release.",
      audience: { role: "Operations and support teams at mid-size companies", pain: "Waiting weeks in the engineering queue for every internal tool", budget: "$10-25 per user per month" },
      competitors: ["Retool", "Appsmith", "Budibase"],
      usp: "Data stays in the company's own database; role-based access and audit logs are included in every plan.",
    },
  },
  vercel: {
    stack: ["Next.js 16 (App Router)", "Go Fiber", "PostgreSQL + pgvector", "Upstash Redis", "WorkOS SSO", "Cloudflare R2"],
    features: [
      "Social OAuth (Google/Github)",
      "Team Invite & Roles",
      "RBAC + Permissions",
      "Dashboard + Command Palette",
      "Analytics Charts",
      "Notifications Center",
      "API Keys & Rate Limit",
      "Webhooks & Events",
      "Audit Logs",
      "Billing & Subscriptions",
    ],
    experts: ["cto", "devops", "security", "design", "monet"],
    monetization: ["Freemium", "Usage-Based"],
    compliance: ["KVKK/GDPR", "SOC2"],
    tr: {
      pitch: "Git deposunu bağlayınca her commit'i otomatik derleyip yayınlayan, önizleme adresi veren bir deploy platformu.",
      description:
        "Geliştirici GitHub deposunu bağlar; her dal için önizleme adresi, ana dal için canlı yayın otomatik oluşur. Derleme kayıtları, ortam değişkenleri, alan adı ve SSL panelden yönetilir; hatalı yayın tek tıkla geri alınır. Kullanım, derleme dakikası ve trafik üzerinden faturalanır. İlk sürümde yalnız statik siteler ve Node.js uygulamaları desteklenir.",
      audience: { role: "Ön yüz geliştiricileri ve küçük ürün ekipleri", pain: "Sunucu kurmak, CI ayarlamak ve SSL yenilemekle uğraşmak", budget: "Aylık $20 ve üzeri, kullanıma göre" },
      competitors: ["Vercel", "Netlify", "Cloudflare Pages"],
      usp: "TL fatura ve her planda harcama sınırı; sınıra gelince yayın durur, sürpriz fatura çıkmaz.",
    },
    en: {
      pitch: "A deployment platform that builds and ships every commit from a connected Git repo and gives each branch a preview URL.",
      description:
        "Developers connect a GitHub repo; every branch gets a preview URL and the main branch goes live automatically. Build logs, environment variables, domains and SSL are managed in the dashboard, and a bad deploy is rolled back with one click. Usage is billed by build minutes and traffic. The first release supports static sites and Node.js apps only.",
      audience: { role: "Front-end developers and small product teams", pain: "Setting up servers, CI and SSL renewals by hand", budget: "From $20 a month, based on usage" },
      competitors: ["Vercel", "Netlify", "Cloudflare Pages"],
      usp: "A hard spending limit on every plan, so a traffic spike never turns into a surprise bill.",
    },
  },
  trendyol: {
    stack: ["Next.js 16 (App Router)", "NestJS", "PostgreSQL + pgvector", "Better Auth", "Upstash Redis", "Meilisearch", "Cloudflare R2", "Resend", "Inngest"],
    features: [
      "Email/Pass + Magic Link",
      "Social OAuth (Google/Github)",
      "RBAC + Permissions",
      "Multi-tenancy",
      "Advanced CRUD + Bulk Ops",
      "File Upload + CDN",
      "Global Search (⌘K)",
      "Ratings & Reviews",
      "Notifications Center",
      "Admin Panel + Impersonate",
      "Webhooks & Events",
      "SEO Pages & Sitemap",
    ],
    experts: ["cto", "pm", "design", "seo", "security", "monet"],
    monetization: ["Commission %"],
    payments: ["iyzico", "paytr"],
    compliance: ["KVKK/GDPR", "3D Secure", "E-Fatura"],
    tr: {
      pitch: "Küçük satıcıların ürünlerini tek panelden listeleyip sattığı, komisyonla çalışan çok satıcılı bir pazaryeri.",
      description:
        "Satıcı başvurur, onaylanınca ürünlerini toplu yükler ve stoğu panelden yönetir. Alıcı arar, filtreler, sepete ekler ve 3D Secure ile öder; para satıcıya kargo teslim edildikten sonra komisyon düşülerek aktarılır. Her siparişte e-Arşiv fatura kesilir. İlk sürümde kendi kargo ağı ve yurt dışı satış yok. Hedef: bir satıcının ilk ürününü 15 dakikada yayına alması.",
      audience: { role: "Instagram ve WhatsApp üzerinden satış yapan küçük üreticiler", pain: "Ödeme toplama, fatura ve iade işlerinin elle yürümesi", budget: "Satış başına %8-12 komisyon" },
      competitors: ["Trendyol", "Hepsiburada", "n11"],
      usp: "Düşük komisyon, ertesi gün satıcı ödemesi ve her satıcıya kendi mağaza adresi.",
    },
    en: {
      pitch: "A multi-vendor marketplace where small sellers list and sell from one panel, paid by commission.",
      description:
        "Sellers apply, get approved, bulk-upload products and manage stock from the panel. Buyers search, filter, add to cart and pay with 3D Secure; the payout reaches the seller after delivery, minus the commission. Every order gets an invoice. The first release has no own courier network and no cross-border sales. Goal: a seller's first product goes live in 15 minutes.",
      audience: { role: "Small makers who sell through Instagram and WhatsApp", pain: "Collecting payments, invoicing and returns by hand", budget: "8-12% commission per sale" },
      competitors: ["Etsy", "Amazon", "eBay"],
      usp: "A low commission, next-day seller payouts and a store address of their own for every seller.",
    },
  },
  getir: {
    stack: ["React Native + Expo", "NestJS", "PostgreSQL + pgvector", "Supabase Auth", "Upstash Redis", "Pusher", "Expo EAS + Push", "Inngest"],
    features: [
      "Email/Pass + Magic Link",
      "RBAC + Permissions",
      "Advanced CRUD + Bulk Ops",
      "Global Search (⌘K)",
      "Notifications Center",
      "Push Notifications",
      "Ratings & Reviews",
      "Analytics Charts",
      "Admin Panel + Impersonate",
      "Referral + Credits",
    ],
    experts: ["cto", "pm", "design", "mobile", "growth", "data"],
    monetization: ["Commission %"],
    payments: ["iyzico"],
    compliance: ["KVKK/GDPR", "3D Secure", "E-Fatura"],
    tr: {
      pitch: "Mahalledeki depodan 15 dakikada market teslimatı yapan bir mobil uygulama.",
      description:
        "Müşteri adresini girer, o depoda stokta olan ürünleri görür, sepeti onaylar ve kartla öder. Depo ekibi siparişi toplar, kurye canlı konumla teslim eder, müşteri kuryeyi haritada izler. Stok, kurye ataması ve teslim süresi panelden yönetilir. İlk sürümde tek şehir ve iki depo var; planlı teslimat yok. Hedef: ortalama teslim süresi 15 dakikanın altında.",
      audience: { role: "Büyük şehirlerde yaşayan, vakti az çalışanlar", pain: "Küçük alışveriş için markete gitmek zorunda kalmak", budget: "Sipariş başına 25-40 TL teslimat ücreti" },
      competitors: ["Getir", "Yemeksepeti Market", "Migros Hemen"],
      usp: "Mahalle esnafıyla ortak depo modeli: daha geniş ürün yelpazesi, daha düşük teslimat ücreti.",
    },
    en: {
      pitch: "A mobile app that delivers groceries from a neighbourhood warehouse in 15 minutes.",
      description:
        "The customer enters an address, sees what is in stock at that warehouse, confirms the cart and pays by card. The warehouse team picks the order and a courier delivers it with a live location the customer follows on a map. Stock, courier assignment and delivery times are managed in a panel. The first release covers one city and two warehouses, with no scheduled delivery. Goal: average delivery under 15 minutes.",
      audience: { role: "Busy city workers", pain: "Having to go to the shop for a few items", budget: "A delivery fee per order" },
      competitors: ["Gopuff", "Instacart", "Getir"],
      usp: "A shared warehouse with local shops: a wider range and a lower delivery fee.",
    },
  },
  parasut: {
    stack: ["Next.js 16 (App Router)", "Laravel 13", "PostgreSQL + pgvector", "Better Auth", "Resend", "Trigger.dev"],
    features: [
      "Email/Pass + Magic Link",
      "2FA & Passkeys",
      "Team Invite & Roles",
      "Dashboard + Command Palette",
      "Advanced CRUD + Bulk Ops",
      "File Upload + CDN",
      "Analytics Charts",
      "Billing & Subscriptions",
      "Audit Logs",
      "Scheduled Jobs & Triggers",
      "Integrations (Slack/Notion/Sheets)",
    ],
    experts: ["cto", "pm", "design", "security", "copy", "monet"],
    monetization: ["Subscription (MRR)"],
    payments: ["iyzico"],
    compliance: ["KVKK/GDPR", "E-Fatura"],
    tr: {
      pitch: "Küçük işletmeler için e-Fatura kesen, tahsilatı ve gideri takip eden bulut ön muhasebe.",
      description:
        "İşletme müşterisini ve ürününü kaydeder, faturayı birkaç tıkla keser; fatura özel entegratör üzerinden e-Fatura ya da e-Arşiv olarak gider. Tahsilat ve gider girilir, vadesi geçen alacak için hatırlatma e-postası otomatik gider. Mali müşavir aynı hesaba ayrı yetkiyle bağlanır. İlk sürümde bordro ve stok yok. Hedef: ilk faturanın kayıttan sonra 10 dakika içinde kesilmesi.",
      audience: { role: "Serbest çalışanlar ve 1-20 kişilik işletme sahipleri", pain: "Faturayı ve alacak takibini Excel ve WhatsApp'la yürütmek", budget: "Aylık 300-800 TL" },
      competitors: ["Paraşüt", "Logo İşbaşı", "BizimHesap"],
      usp: "Mali müşavirle tek ekranda çalışma ve vadesi geçen alacağa otomatik hatırlatma.",
    },
    en: {
      pitch: "Cloud bookkeeping for small businesses that issues e-invoices and tracks collections and expenses.",
      description:
        "The business saves its customers and products and issues an invoice in a few clicks, sent through a licensed e-invoice provider. Payments and expenses are recorded, and an overdue invoice triggers an automatic reminder email. The accountant joins the same account with separate permissions. Payroll and inventory are out of the first release. Goal: the first invoice goes out within 10 minutes of sign-up.",
      audience: { role: "Freelancers and owners of 1-20 person businesses", pain: "Running invoices and receivables in spreadsheets and chat", budget: "A monthly subscription" },
      competitors: ["QuickBooks", "Xero", "FreshBooks"],
      usp: "Working with the accountant on one screen, and automatic reminders for overdue invoices.",
    },
  },
  sahibinden: {
    stack: ["Next.js 16 (App Router)", "Go Fiber", "PostgreSQL + pgvector", "Better Auth", "Typesense", "Cloudflare R2", "Resend"],
    features: [
      "Email/Pass + Magic Link",
      "Social OAuth (Google/Github)",
      "2FA & Passkeys",
      "Advanced CRUD + Bulk Ops",
      "File Upload + CDN",
      "Global Search (⌘K)",
      "Chat + Video Call",
      "Notifications Center",
      "Admin Panel + Impersonate",
      "Billing & Subscriptions",
      "SEO Pages & Sitemap",
    ],
    experts: ["cto", "pm", "design", "seo", "security", "monet"],
    monetization: ["Freemium"],
    payments: ["iyzico"],
    compliance: ["KVKK/GDPR", "3D Secure"],
    tr: {
      pitch: "İkinci el araç ve ev eşyası için doğrulanmış kullanıcılarla çalışan bir ilan sitesi.",
      description:
        "Kullanıcı telefonunu doğrular, fotoğraflı ilan verir; alıcı kategoriye, fiyata ve konuma göre filtreler ve satıcıyla site içinden yazışır. Öne çıkarma ve vitrin ücretlidir. Şüpheli ilanlar otomatik işaretlenir, moderatör panelinden incelenir. İlk sürümde emlak ve araç ekspertizi yok. Hedef: bir ilanın 3 dakikada yayına girmesi.",
      audience: { role: "Elindeki eşyayı satmak isteyen bireyler", pain: "Sahte ilanlar ve dolandırıcılık korkusu", budget: "Ücretsiz ilan; öne çıkarma ilan başına 50-150 TL" },
      competitors: ["sahibinden.com", "Letgo", "Dolap"],
      usp: "Her satıcı telefonla doğrulanır; site içi yazışma numarayı gizli tutar.",
    },
    en: {
      pitch: "A classifieds site for used cars and household items where every user is verified.",
      description:
        "Users verify their phone number and post listings with photos; buyers filter by category, price and location and message the seller on the site. Featured placement is paid. Suspicious listings are flagged automatically and reviewed in a moderation panel. Real estate and vehicle inspections are out of the first release. Goal: a listing goes live in 3 minutes.",
      audience: { role: "People who want to sell things they own", pain: "Fake listings and fear of fraud", budget: "Free listings; paid featured placement" },
      competitors: ["Craigslist", "Facebook Marketplace", "OLX"],
      usp: "Every seller is phone-verified, and on-site messaging keeps numbers private.",
    },
  },
  armut: {
    stack: ["Next.js 16 (App Router)", "NestJS", "PostgreSQL + pgvector", "Clerk", "Pusher", "Resend", "Inngest"],
    features: [
      "Email/Pass + Magic Link",
      "Social OAuth (Google/Github)",
      "RBAC + Permissions",
      "Advanced CRUD + Bulk Ops",
      "Ratings & Reviews",
      "Chat + Video Call",
      "Calendar & Scheduling",
      "Notifications Center",
      "Billing & Subscriptions",
      "Admin Panel + Impersonate",
      "SEO Pages & Sitemap",
    ],
    experts: ["cto", "pm", "design", "growth", "seo", "monet"],
    monetization: ["Commission %", "Hybrid / Credits"],
    payments: ["iyzico"],
    compliance: ["KVKK/GDPR", "3D Secure"],
    tr: {
      pitch: "Ev temizliğinden tadilata, iş isteyenle ustayı buluşturan bir hizmet pazaryeri.",
      description:
        "Müşteri birkaç soruya cevap vererek iş talebi açar; bölgedeki ustalar kredi harcayarak teklif verir. Müşteri teklifleri, puanları ve yorumları karşılaştırır, ustayla yazışır ve randevu alır. İş bitince puan verir. İlk sürümde 3 kategori ve tek şehir var; online ödeme yok. Hedef: bir talebe 2 saat içinde en az 3 teklif gelmesi.",
      audience: { role: "Ev işi için güvenilir usta arayan şehirli aileler", pain: "Güvenilir ustayı tanıdık tavsiyesiyle aramak", budget: "Ustalar için teklif başına 20-60 TL kredi" },
      competitors: ["Armut", "Thumbtack", "Bionluk"],
      usp: "Kimliği doğrulanmış ustalar ve iş sonrası ödenmeyen teklif ücretinin iadesi.",
    },
    en: {
      pitch: "A services marketplace that matches people who need a job done with local pros, from cleaning to renovation.",
      description:
        "The customer answers a few questions to post a request; nearby pros spend credits to send quotes. The customer compares quotes, ratings and reviews, messages the pro and books a time, then rates the job. The first release covers 3 categories in one city, with no online payment. Goal: at least 3 quotes within 2 hours of a request.",
      audience: { role: "City families looking for a reliable pro for home jobs", pain: "Finding a trustworthy pro only through word of mouth", budget: "Pros pay credits per quote" },
      competitors: ["Thumbtack", "Angi", "TaskRabbit"],
      usp: "ID-verified pros, and quote credits refunded when the customer never replies.",
    },
  },
};

/**
 * What applying a template changes: the type's recommendation, the template's own choices on top of it, and the idea
 * text in the given language. Turkey-only payment rails and paperwork are left out of English projects, as in the
 * type quick starts. Returns null for an unknown template.
 */
export function templatePatch(id: string, lang: "TR" | "EN" = "TR"): Partial<StudioState> | null {
  const ref = TEMPLATES.find((t) => t.id === id);
  const body = TEMPLATE_BODIES[id];
  if (!ref || !body) return null;
  const text = lang === "EN" ? body.en : body.tr;
  const own = localizePreset({ payments: body.payments, compliance: body.compliance }, lang);
  return {
    ...stackPatch(ref.type),
    ...presetPatch(ref.type, lang),
    ...(body.stack ? stackPatchFor(body.stack) : {}),
    ...(body.features ? { features: [...body.features] } : {}),
    // An expert the admin catalog has hidden is left out, as the type presets do.
    ...(body.experts ? { experts: body.experts.filter((e) => EXPERTS.some((x) => x.id === e)) } : {}),
    ...(body.monetization ? { monetization: [...body.monetization] } : {}),
    ...(body.payments ? { payments: own.payments ?? [] } : {}),
    ...(body.compliance ? { compliance: own.compliance ?? [] } : {}),
    projectType: ref.type,
    name: "",
    pitch: text.pitch,
    description: text.description,
    audience: { ...text.audience },
    competitors: [...text.competitors],
    usp: text.usp,
  };
}
