/**
 * Programmatic SEO content: one landing page per project type (/prompt/[slug]).
 * Text is Turkish (first launch market); ids match PROJECT_CATEGORIES in data.ts.
 * Experts / features / payments per type live in type-presets.ts (shared with Studio).
 */

import type { Locale } from "./i18n";
import { COPY_EN } from "./seo-types-en";
import { TYPE_PRESETS, localizePreset, type TypePreset } from "./type-presets";

export interface TypePageCopy {
  id: string;
  slug: string;
  /** Short product name used in titles. */
  name: string;
  /** <title> / H1 */
  title: string;
  /** Shorter <title> when `title` does not fit in search results (the H1 keeps `title`). */
  metaTitle?: string;
  /** Meta description (≤160 chars). */
  description: string;
  /** Two short paragraphs. */
  intro: [string, string];
  /** Who typically builds this. */
  audience: string;
  /** The target user of the example product (not of the page): goes into the sample prompt. */
  sampleAudience?: string;
  /** Example one-line pitch used for the sample prompt. */
  samplePitch: string;
  /** Example description used for the sample prompt. */
  sampleDescription: string;
  faq: { q: string; a: string }[];
  keywords: string[];
}

export type TypePage = TypePageCopy & TypePreset;

const COPY: TypePageCopy[] = [
  {
    id: "saas-dash",
    slug: "saas-dashboard",
    name: "SaaS Dashboard",
    title: "SaaS Dashboard için master build prompt",
    description: "Çok kiracılı SaaS dashboard'unu Claude Code, Cursor veya v0'a tek seferde yaptıran build prompt: auth, RBAC, faturalandırma, analitik ve ⌘K arama dahil.",
    intro: [
      "SaaS dashboard, çoğu B2B ürünün omurgasıdır: ekipler, roller, abonelik ve kullanım verisi tek ekranda birleşir. AI kodlama araçlarına \"bana bir dashboard yap\" demek yetmez; multi-tenancy, RBAC, faturalandırma ve audit log gibi kararlar önceden verilmemişse araç her seferinde farklı bir mimari uydurur.",
      "Prompter.Monster bu kararları senin yerine sorar, 18 uzman personanın bakış açısıyla birleştirir ve Claude Code, Cursor, v0, Lovable veya Bolt'a doğrudan yapıştırılacak bir master build prompt üretir.",
    ],
    audience: "B2B SaaS kuran indie hacker'lar, ajanslar ve ürün ekipleri",
    sampleAudience: "5–50 kişilik ürün ve yazılım ekipleri",
    samplePitch: "Küçük ekipler için Linear hızında, çok kiracılı bir SaaS yönetim paneli",
    sampleDescription: "Takımlar projelerini, üyelerini ve aboneliklerini tek panelden yönetir. Rol tabanlı yetki, ⌘K arama, gerçek zamanlı bildirimler ve kullanım bazlı faturalandırma. İlk hedef 100 ödeyen takım.",
    faq: [
      { q: "Multi-tenancy için hangi yaklaşım öneriliyor?", a: "Kurallar bölümü çok kiracılı yapıyı baştan sabitler: her kayıt bir kuruma (tenant) bağlıdır, her sorgu kurum filtresiyle çalışır ve veritabanı satır düzeyi güvenliği destekliyorsa kural orada da zorlanır. Multi-tenancy, roller ve takım daveti kapsamda kabul kriterleriyle gelir." },
      { q: "Faturalandırma promptun içinde mi?", a: "Evet. Seçtiğin sağlayıcının (Stripe, Iyzico, Paddle…) ödeme akışı kurallara yazılır: imzası doğrulanan webhook, aynı olayın tek kez işlenmesi ve abonelik durumunun güncellenmesi. Abonelik bir durum makinesi olarak tanımlanır, müşteri portalı kuralı eklenir ve yol haritasında kimlik doğrulama ile ödeme için ayrı bir adım yer alır." },
    ],
    keywords: ["saas dashboard prompt", "saas admin panel build prompt", "cursor saas dashboard", "claude code saas"],
  },
  {
    id: "ai-wrapper",
    slug: "ai-saas-wrapper",
    name: "AI SaaS Wrapper",
    title: "AI SaaS Wrapper için master build prompt",
    description: "LLM tabanlı bir SaaS (chat, RAG, ajan) için kredili kota, streaming ve maliyet kontrolü içeren build prompt. Claude, GPT, Gemini, Groq ve vektör DB dahil.",
    intro: [
      "AI wrapper ürünlerde fark, modelde değil çevresindeki üründe: kota ve kredi sistemi, streaming arayüz, RAG kalitesi, maliyet başına marj ve kötüye kullanım koruması. Bunları prompt'a yazmazsan AI kodlama aracı sadece bir chat kutusu üretir.",
      "Bu sayfadaki öneriler AI Engineer ve Monetization Strategist uzmanlarını öne çıkarır: model yönlendirme tablosu, RAG tasarımı, değerlendirme (eval) seti, istek başına maliyet hesabı ve kredi tabanlı paketler tek metinde.",
    ],
    audience: "AI ürünü çıkarmak isteyen kurucular ve vibe-coder'lar",
    sampleAudience: "Belgeleriyle çalışan 5–50 kişilik KOBİ ekipleri (hukuk, muhasebe, danışmanlık)",
    samplePitch: "Belgelerini yükle, Türkçe soru sor: KOBİ'ler için RAG tabanlı bilgi asistanı",
    sampleDescription: "Kullanıcı PDF ve Word yükler; sistem parçalara böler, vektör DB'ye yazar ve Claude ile kaynak göstererek yanıtlar. Kredi bazlı kota, takım paylaşımı, streaming yanıt ve yanıt kalitesi puanlama.",
    faq: [
      { q: "Hangi modelle başlamalıyım?", a: "Önerilen stack kalite için Claude Sonnet 5, hız ve maliyet için Groq üzerindeki açık modeller ve ikisini tek arayüzde toplayan Vercel AI SDK ile gelir; stack adımında değiştirebilirsin. Kurallar bölümü model çağrılarını sağlayıcıdan bağımsız tek bir katmanın arkasına alır: yedek model ve zaman aşımı davranışı tanımlıdır, model değiştirmek tek dosyalık iştir." },
      { q: "RAG için vektör veritabanı şart mı?", a: "Ayrı bir vektör veritabanı şart değil. Önerilen stack PostgreSQL + pgvector ile gelir; kullanıcı, kredi ve vektör verisi tek veritabanında durur. Veri büyüdüğünde stack adımında Qdrant ya da Pinecone'u seçebilirsin; AI Engineer brifi RAG tasarımını (parçalama, gömme, arama) ister." },
    ],
    keywords: ["ai saas prompt", "rag uygulaması build prompt", "chatgpt wrapper saas", "claude api saas"],
  },
  {
    id: "plg",
    slug: "plg-product",
    name: "PLG Product",
    title: "Product-Led Growth (PLG) ürünü için master build prompt",
    description: "Kayıtsız deneme, self-serve onboarding, referral ve kullanım bazlı yükseltme akışlarıyla büyüyen bir PLG ürününün build prompt'u.",
    intro: [
      "PLG ürünlerde satış ekibi yoktur; ürünün kendisi satar. Bu yüzden onboarding turu, 'aha' anına giden en kısa yol, referral kredileri ve kullanım limitine takılınca çıkan yükseltme ekranı ilk günden tasarlanmalıdır.",
      "Growth Architect aktivasyon hunisini, 'aha' anının tanımını ve haftalık deney listesini; Product Manager PRD'yi ve ilk sürümün kapsamını; Data Engineer olay sözlüğünü ve panoları teslim eder. Kurallar bölümü ölçümü ve yükseltme istemini baştan tanımlar.",
    ],
    audience: "Self-serve büyüme modeli kuran SaaS ekipleri",
    sampleAudience: "Tekrarlayan işlerini otomatikleştirmek isteyen küçük ekiplerin yöneticileri",
    samplePitch: "Ekipler için ücretsiz başlayıp kullanımla büyüyen görev otomasyonu aracı",
    sampleDescription: "Kayıtsız ilk otomasyon, e-posta ile kaydet, 3 dakikalık onboarding, kullanım limitinde yükseltme, davet eden herkese kredi. Aktivasyon ve genişleme metrikleri ürünün içinde ölçülür.",
    faq: [
      { q: "PLG için hangi metrikler prompt'a giriyor?", a: "Aktivasyon oranı, ilk değere ulaşma süresi (TTV), haftalık aktif takım ve genişleme geliri. Kurallar bölümü bunlar için olay şemasını ve panoyu baştan ister; Data Engineer brifi olay sözlüğünü ve metrik tanımlarını teslim eder." },
      { q: "Freemium mu, ücretsiz deneme mi?", a: "Bu tipin önerisi freemium ve kullanım bazlı yükseltmedir; gelir modeli proje bölümüne yazılır. Kurallar bölümü yükseltme isteminin, kullanıcı ücretsiz sınıra gerçekten dayandığı anda gösterilmesini ve sınırların sunucuda zorlanmasını ister. Paketleri ayrıntılı tasarlatmak için Monetization Strategist uzmanını ekleyebilirsin." },
    ],
    keywords: ["plg saas prompt", "product led growth build prompt", "self-serve saas onboarding"],
  },
  {
    id: "chrome-ext",
    slug: "chrome-extension",
    name: "Chrome Extension + App",
    title: "Chrome Eklentisi + Web App için master build prompt",
    description: "Manifest V3 Chrome eklentisi ve eşlik eden web uygulamasını (hesap, senkron, faturalandırma) birlikte kurduran build prompt.",
    intro: [
      "Eklenti ürünleri iki parçadır: tarayıcıdaki Manifest V3 eklentisi ve hesap/faturalandırma/senkron işlerini taşıyan web uygulaması. Aralarındaki kimlik doğrulama, mesajlaşma ve sürüm uyumu en çok hata yapılan yerdir.",
      "Bu prompt, service worker/content script sınırlarını, Chrome Web Store izin gerekçelerini ve web app ile paylaşılan oturum modelini açıkça tarif eder.",
    ],
    audience: "Tarayıcı içi verimlilik ve AI araçları yapan geliştiriciler",
    sampleAudience: "Gün boyu çok makale ve rapor okuyan bilgi çalışanları ve öğrenciler",
    samplePitch: "Her web sayfasını tek tıkla özetleyen ve notlara kaydeden Chrome eklentisi",
    sampleDescription: "Content script sayfa metnini alır, service worker API'ye gönderir, web app'te notlar senkronize edilir. Ücretsiz 10 özet/gün, Pro sınırsız. Chrome Web Store inceleme kurallarına uygun izin seti.",
    faq: [
      { q: "Manifest V3 kısıtları prompt'ta var mı?", a: "Evet, kurallar bölümünde: uzaktan yüklenen kod yok; arka plan mantığı her an durdurulabilen bir service worker'da çalışır ve durumunu chrome.storage'da tutar; her host izninin gerekçesi yazılır; ağ isteklerini değiştirmek gerekiyorsa declarativeNetRequest kullanılır." },
      { q: "Eklenti ile web app oturumu nasıl paylaşılır?", a: "Kurallar bölümü akışı tanımlar: eklenti, web uygulamasından aldığı kısa ömürlü token'ı chrome.storage'da tutar ve süresi dolunca yeniler; uzun ömürlü gizli anahtar eklentiye konmaz." },
    ],
    keywords: ["chrome extension build prompt", "manifest v3 eklenti prompt", "chrome eklentisi saas"],
  },
  {
    id: "headless",
    slug: "headless-e-ticaret",
    name: "Headless E-Ticaret",
    title: "Headless E-Ticaret sitesi için master build prompt",
    description: "Next.js + headless commerce mimarisiyle hızlı, SEO'lu bir e-ticaret vitrini: ürün kataloğu, sepet, Iyzico/PayTR ödeme ve arama. Build prompt hazır.",
    intro: [
      "Headless e-ticarette vitrin ve arka uç ayrılır: katalog, stok ve sipariş bir API'den gelir; vitrin Next.js ile saniyeler değil milisaniyeler içinde açılır. Türkiye'de Iyzico, PayTR ve e-fatura entegrasyonu işin kritik parçasıdır.",
      "Prompt; ödeme ve sipariş durum makinesini, fiyat ve stok kurallarını, aramayı (önerilen stack'te Algolia) ve SEO gereklerini (yapılandırılmış veri, canonical adres, site haritası) tek metinde birleştirir.",
    ],
    audience: "Markalar, ajanslar ve Shopify'dan headless'a geçen ekipler",
    sampleAudience: "Mobilden alışveriş yapan 18–35 yaş moda tüketicileri",
    samplePitch: "Türkiye için hızlı, SEO odaklı headless moda vitrini",
    sampleDescription: "Katalog ve stok headless API'den; vitrin Next.js ISR ile. Varyantlı ürünler, kampanya kuralları, Iyzico 3D Secure, e-fatura webhook'u, Algolia arama ve LCP < 1.5 s hedefi.",
    faq: [
      { q: "Ödeme sağlayıcısı olarak kimi seçmeliyim?", a: "Türkiye'deki satışlar için Iyzico ya da PayTR, yurt dışı için Stripe; bu tipin önerileri üçünü de seçili getirir. Kurallar bölümü sağlayıcıları tek bir arayüzün arkasına alır; sipariş, ödeme ve iade durumları sağlayıcıdan bağımsız bir durum makinesinde tutulur." },
      { q: "SEO için neler prompt'ta?", a: "Kurallar bölümü her ürün sayfasında Product yapılandırılmış verisi (JSON-LD), canonical adres ve boyutu optimize edilmiş görseller ister. SEO/AEO Strategist brifi adres haritasını, şablon başına meta ve yapılandırılmış veri örneğini, site haritası ve robots kurallarını teslim eder." },
    ],
    keywords: ["headless e-ticaret prompt", "next.js e-ticaret build prompt", "iyzico entegrasyon prompt"],
  },
  {
    id: "marketplace",
    slug: "multi-vendor-marketplace",
    name: "Multi-Vendor Marketplace",
    title: "Çok satıcılı pazar yeri (marketplace) için master build prompt",
    metaTitle: "Çok satıcılı pazar yeri için master build prompt",
    description: "Satıcı onboarding'i, komisyon, split ödeme, sipariş yönetimi ve arama içeren çok satıcılı pazar yerinin build prompt'u.",
    intro: [
      "Pazar yerinde üç taraf vardır: alıcı, satıcı ve platform. Satıcı onboarding'i, komisyon ve bölünmüş ödemeler, ihtilaf yönetimi ve arama kalitesi, ürünün başarısını belirleyen karmaşık parçalardır.",
      "Bu prompt satıcıyı, alıcıyı ve platform yöneticisini ayrı roller olarak ele alır; ödeme bölüştürmeyi, satıcı kabul adımlarını ve KVKK yükümlülüklerini kurallara yazar.",
    ],
    audience: "Niş pazar yeri kuran girişimciler",
    sampleAudience: "El yapımı ürün arayan alıcılar ve ürününü çevrimiçi satmak isteyen yerel zanaatkârlar",
    samplePitch: "Yerel zanaatkârlar için komisyon modelli el yapımı ürün pazar yeri",
    sampleDescription: "Satıcı başvurusu ve onayı, mağaza sayfası, sipariş ve kargo takibi, alıcı-satıcı mesajlaşma, %8 komisyonla split ödeme, değerlendirme sistemi ve ihtilaf akışı.",
    faq: [
      { q: "Split ödeme nasıl çözülüyor?", a: "Kurallar bölümü ödeme bölüştürmeyi sağlayıcının pazaryeri ürünüyle yaptırır (önerilerde Stripe Connect ve Iyzico Pazaryeri); tahsilat, komisyon kesintisi ve satıcıya aktarım bir durum makinesi olarak tanımlanır." },
      { q: "Satıcı onboarding'i ne kadar detaylı?", a: "Kurallar bölümü adımları sayar: başvuru, belge doğrulama, mağaza kurulumu ve ilk ürün; doğrulanmamış satıcı satış yapamaz. Product Manager brifi bu akışın kullanıcı hikâyelerini ve kabul kriterlerini yazar." },
    ],
    keywords: ["marketplace build prompt", "pazar yeri yazılımı prompt", "multi vendor saas"],
  },
  {
    id: "d2c",
    slug: "d2c-abonelik-kutusu",
    name: "D2C Subscription Box",
    title: "D2C abonelik kutusu için master build prompt",
    description: "Aylık kutu aboneliği, tercih anketi, teslimat takvimi ve churn azaltma akışlarıyla D2C abonelik e-ticaretinin build prompt'u.",
    intro: [
      "Abonelik kutusu işinde teknik zorluk katalog değil, yinelenen ödeme ve lojistik takvimidir: dönem atlama, adres değişikliği, kutu kişiselleştirme ve iptal önleme akışları gelirin büyük kısmını belirler.",
      "Prompt, abonelik yaşam döngüsünü (deneme, aktif, duraklatılmış, iptal) ve her geçişte tetiklenecek bildirimleri kurallara yazar; teslimat takvimi için kesim tarihi kuralını ekler.",
    ],
    audience: "D2C markalar ve kutu abonelik girişimleri",
    sampleAudience: "Evde nitelikli kahve demleyen ve yeni çekirdekler keşfetmek isteyen kahve tutkunları",
    samplePitch: "Kahve tutkunları için aylık kişiselleştirilmiş kavurma kutusu aboneliği",
    sampleDescription: "Damak anketi ile kişiselleştirme, aylık yenileme, dönem atlama, kargo takibi, kutu değerlendirmesi ve arkadaş davetiyle ücretsiz kutu. İptal öncesi indirim teklifi akışı.",
    faq: [
      { q: "Yinelenen ödeme Türkiye'de nasıl çalışır?", a: "Bu tipin önerileri Iyzico ve Stripe'ı seçili getirir. Kurallar bölümü yinelenen ödemeyi sağlayıcının abonelik ürünü ve kart saklama (tokenizasyon) özelliğiyle yaptırır: kart verisi sunucuda tutulmaz, başarısız ödeme artan aralıklarla yeniden denenir." },
      { q: "Churn azaltma akışı prompt'ta var mı?", a: "Evet. Kurallar bölümü iptalden önce duraklatma ve atlama seçeneğini, iptal nedeninin sorulup kaydedilmesini ister; Monetization Strategist brifi iptal ve geri kazanım akışını teslim eder." },
    ],
    keywords: ["abonelik kutusu yazılımı", "d2c subscription build prompt", "aylık kutu e-ticaret"],
  },
  {
    id: "b2b",
    slug: "b2b-toptan-portal",
    name: "B2B Wholesale Portal",
    title: "B2B toptan satış portalı için master build prompt",
    description: "Bayi hesapları, müşteriye özel fiyat listeleri, cari hesap, sipariş onayı ve ERP entegrasyonu içeren B2B portalın build prompt'u.",
    intro: [
      "B2B portalda her müşteri farklı fiyat, ödeme vadesi ve onay zinciri görür. Cari hesap, teklif-sipariş dönüşümü ve ERP senkronu B2C e-ticaretten tamamen farklı bir veri modeli gerektirir.",
      "Prompt; müşteri grupları ve fiyat listelerini, rol bazlı sipariş onayını, vadeli ödeme ve kredi limitini, ERP senkronunu tek mimaride toplar.",
    ],
    audience: "Toptancılar, distribütörler ve üreticiler",
    sampleAudience: "Toptan sipariş veren bayiler ve onları yöneten satış temsilcileri",
    samplePitch: "Bayiler için müşteriye özel fiyatlı, cari hesaplı toptan sipariş portalı",
    sampleDescription: "Bayi onayı, fiyat listesi grupları, minimum sipariş, vade ve kredi limiti kontrolü, sipariş onay zinciri, e-fatura ve ERP (Logo/Netsis) senkronu, satış temsilcisi paneli.",
    faq: [
      { q: "ERP entegrasyonu nasıl ele alınıyor?", a: "Kurallar bölümü, ERP ya da muhasebe sistemi varsa onu tek doğruluk kaynağı kabul eder: ürün, stok ve cari bilgisi oradan senkronlanır; gelen olay iki kez gelse de tek kez işlenir. Webhook özelliği imzalı gönderim ve yeniden deneme kriteriyle kapsamda gelir." },
      { q: "Müşteriye özel fiyat modeli karmaşık mı?", a: "Kurallar bölümü modeli baştan sabitler: fiyat listesi + müşteri grubu + miktar kademesi; müşteri yalnız kendi fiyatını ve kredi limitini görür. Staff Engineer / CTO brifi veri modelini (tablo, alan, ilişki, indeks) teslim eder." },
    ],
    keywords: ["b2b portal yazılımı", "toptan satış portalı prompt", "b2b e-ticaret build prompt"],
  },
  {
    id: "neobank",
    slug: "neobank-dashboard",
    name: "Neobank Dashboard",
    title: "Neobank / fintech dashboard için master build prompt",
    description: "Hesap, kart, transfer ve harcama analitiği içeren neobank arayüzünün güvenlik ve uyum kısıtlarıyla yazılmış build prompt'u.",
    intro: [
      "Fintech ürünlerde en pahalı hata güvenliktir: KYC, 2FA, işlem limitleri, denetim izi ve PCI kapsamı ilk sürümde düşünülmezse sonradan yeniden yazılır.",
      "Prompt, Security & Compliance ve Data Engineer uzmanlarını öne çıkarır: işlem defteri (ledger), idempotency anahtarları, hassas işlemlerde yeniden kimlik doğrulama, denetim kaydı ve seçili uyumluluk gerekleri kurallara yazılır.",
    ],
    audience: "Fintech girişimleri ve banka inovasyon ekipleri",
    sampleAudience: "Düzensiz geliri olan serbest çalışanlar",
    samplePitch: "Freelancer'lar için gelir-gider ve vergi takibi yapan neobank paneli",
    sampleDescription: "Açık bankacılık ile hesap bağlama, harcama kategorileme, fatura ve vergi tahmini, kart limitleri, 2FA/passkey, işlem denetim izi ve anomali uyarıları.",
    faq: [
      { q: "Ledger modeli neden önemli?", a: "Bakiye tek bir sayı olarak tutulursa mutabakat ve denetim yapılamaz. Kurallar bölümü bunu zorunlu kılar: her para hareketi çift kayıtlı, değiştirilemeyen bir işlem defterine (ledger) yazılır ve bakiye bu kayıtlardan türetilir." },
      { q: "PCI kapsamını nasıl küçültürüm?", a: "Kart verisini kendi sunucuna hiç değdirmeyerek. Bu tipin önerilerinde PCI DSS seçilidir ve kurallar bölümüne şu yazılır: kart verisi sunucuya hiç değmez; ödeme sağlayıcının barındırdığı alanlar ya da ödeme sayfası kullanılır." },
    ],
    keywords: ["fintech dashboard prompt", "neobank build prompt", "finans uygulaması yazılımı"],
  },
  {
    id: "crypto",
    slug: "crypto-defi-tracker",
    name: "Crypto/DeFi Tracker",
    title: "Kripto / DeFi portföy takip uygulaması için master build prompt",
    metaTitle: "Kripto / DeFi portföy takibi için master build prompt",
    description: "Cüzdan bağlama, çoklu zincir portföy, fiyat uyarıları ve DeFi pozisyon takibi içeren uygulamanın build prompt'u.",
    intro: [
      "Kripto takip uygulamalarında zorluk veri tarafındadır: çoklu zincir, on-chain veri sağlayıcıları, fiyat kaynakları ve oran limitleri. Gerçek zamanlı güncelleme ve önbellekleme stratejisi olmadan ürün ya yavaş ya da pahalı olur.",
      "Prompt; veri sağlayıcı katmanını, sağlayıcı kesintisinde gösterilecek değeri, hesaplarda kayan nokta kullanılmamasını ve cüzdan bağlantısının yalnız okuma için olmasını kurallara yazar; bildirimler ve grafikler kabul kriterleriyle kapsamda gelir.",
    ],
    audience: "Web3 geliştiricileri ve yatırım araçları yapan ekipler",
    sampleAudience: "Birden çok zincirde cüzdanı olan bireysel kripto yatırımcıları",
    samplePitch: "Çoklu zincir cüzdanları tek panelde izleyen, uyarı gönderen portföy aracı",
    sampleDescription: "Cüzdan adresi ekleme, Ethereum/Solana/BSC bakiyeleri, DeFi pozisyonları, fiyat ve likidasyon uyarıları, PnL grafikleri, vergi raporu dışa aktarma. Sağlayıcı oran limitlerine dayanıklı önbellek.",
    faq: [
      { q: "Hangi veri sağlayıcıları öneriliyor?", a: "Kurallar bölümü fiyat ve zincir verisini sağlayıcıdan bağımsız bir katmandan geçirir; örnek olarak fiyat için CoinGecko, zincir verisi için Alchemy ya da Helius verilir. Sağlayıcı kesildiğinde son bilinen değer zaman damgasıyla gösterilir." },
      { q: "Yatırım tavsiyesi riski?", a: "Kurallar bölümü ürünün bilgi amaçlı olduğunu sabitler: yatırım tavsiyesi sayılabilecek ifade kullanılmaz ve ilgili ekranlarda yasal uyarı gösterilir." },
    ],
    keywords: ["kripto portföy uygulaması prompt", "defi tracker build prompt", "web3 dashboard"],
  },
  {
    id: "invoice",
    slug: "fatura-abonelik-saas",
    name: "Invoice & Billing SaaS",
    title: "Fatura ve abonelik yönetimi SaaS'ı için master build prompt",
    description: "Fatura oluşturma, e-fatura, tahsilat takibi, yinelenen faturalar ve müşteri portalı içeren faturalandırma SaaS'ının build prompt'u.",
    intro: [
      "Faturalandırma ürünlerinde doğruluk her şeydir: KDV hesaplamaları, para birimi yuvarlama, e-fatura/e-arşiv entegrasyonu ve tahsilat mutabakatı. Küçük bir hata muhasebe kaosu demektir.",
      "Prompt; vergi ve yuvarlama kurallarını, kesilen faturanın değiştirilemezliğini, sıralı fatura numaralarını ve e-fatura entegratör akışını kurallara yazar; ödeme, bildirim ve denetim kaydı özellikleri kabul kriterleriyle kapsamda gelir.",
    ],
    audience: "Serbest çalışanlar ve KOBİ'ler için araç yapan girişimler",
    sampleAudience: "Fatura kesen serbest çalışanlar ve 2–20 kişilik ajanslar",
    samplePitch: "Freelancer ve ajanslar için e-fatura destekli, tahsilat takipli faturalama aracı",
    sampleDescription: "Müşteri kartları, teklif → fatura dönüşümü, yinelenen faturalar, e-fatura/e-arşiv gönderimi, online ödeme linki, gecikme hatırlatmaları ve gelir raporları.",
    faq: [
      { q: "E-fatura entegrasyonu prompt'ta nasıl geçiyor?", a: "Bu tipin önerilerinde E-Fatura seçilidir ve kurallar bölümüne şu yazılır: Türkiye'deki satışlarda fatura bir özel entegratör API'si üzerinden kesilir; gönderim, durum sorgulama ve hata durumunda yeniden deneme ayrı adımlardır; fatura durumu siparişle birlikte saklanır." },
      { q: "Para ve yuvarlama kuralları?", a: "Kurallar bölümünde zorunludur: tutarlar en küçük para biriminde (kuruş) tamsayı olarak saklanır, vergi satır bazında hesaplanır ve yuvarlama kuralı tek bir yerde tanımlanır. Kesilen fatura değiştirilmez; düzeltme iptal ya da iade faturasıyla yapılır." },
    ],
    keywords: ["fatura yazılımı prompt", "invoice saas build prompt", "e-fatura entegrasyon saas"],
  },
  {
    id: "social",
    slug: "sosyal-ag",
    name: "Social Network",
    title: "Sosyal ağ / topluluk uygulaması için master build prompt",
    description: "Akış, takip, gerçek zamanlı bildirim, moderasyon ve içerik önerisi içeren sosyal ağ uygulamasının build prompt'u.",
    intro: [
      "Sosyal ürünlerde zorluk ilk 100 kullanıcıyı tutmaktır: akış sıralaması, bildirim ritmi, moderasyon ve içerik kalitesi. Teknik tarafta fan-out, önbellek ve gerçek zamanlı güncellemeler ölçek sorunlarını erken çıkarır.",
      "Prompt; akış sıralamasının başlangıç kuralını, moderasyon araçlarını ve engelleme kurallarını tanımlar; Growth Architect brifi davet ve paylaşım döngüsünü ekler.",
    ],
    audience: "Niş topluluk ve sosyal uygulama kuran ekipler",
    sampleAudience: "Aynı şehirde düzenli koşan amatör koşucular ve koşu grupları",
    samplePitch: "Yerel koşucular için rota paylaşımı ve etkinlik tabanlı sosyal ağ",
    sampleDescription: "Profil, takip, rota gönderileri (GPX + fotoğraf), yorum ve beğeni, etkinlik oluşturma, gerçek zamanlı bildirim, moderasyon paneli ve raporlama. Davetle büyüme döngüsü.",
    faq: [
      { q: "Akış sıralaması nasıl tanımlanıyor?", a: "Kurallar bölümü başlangıcı basit tutar: kronolojik ve takip ağırlıklı bir skor. Etkileşime dayalı sıralamaya geçmek için gereken veri baştan toplanır." },
      { q: "Moderasyon prompt'ta var mı?", a: "Evet, kurallar bölümünde: içerik bildirme, otomatik filtre, moderatör kuyruğu ve kademeli yaptırım (uyarı, kısıtlama, askıya alma). Engellenen kullanıcının içeriği hiçbir listede görünmez." },
    ],
    keywords: ["sosyal ağ uygulaması prompt", "topluluk platformu build prompt", "social app saas"],
  },
  {
    id: "creator",
    slug: "creator-economy",
    name: "Creator Economy",
    title: "Creator economy platformu için master build prompt",
    description: "İçerik üreticileri için abonelik, dijital ürün satışı, üyelik katmanları ve ödeme dağıtımı içeren platformun build prompt'u.",
    intro: [
      "Üretici platformlarında iki müşteri vardır: üretici ve hayran. Üyelik katmanları, ödeme dağıtımı, içerik erişim kontrolü ve keşif akışı aynı anda çalışmalıdır.",
      "Prompt, Substack ve Gumroad benzeri modelleri tek üründe birleştirir: katmanlı abonelik, ücretli içerik erişimi, platform komisyonu ve üretici ödemeleri.",
    ],
    audience: "Üretici araçları ve üyelik platformu kuranlar",
    sampleAudience: "Bağımsız podcast ve bülten üreticileri ile onları destekleyen dinleyici ve okurlar",
    samplePitch: "Türkçe podcast ve bülten üreticileri için üyelik ve dijital ürün platformu",
    sampleDescription: "Üretici sayfası, ücretsiz/ücretli katmanlar, bölüm ve yazı erişim kontrolü, dijital ürün satışı (PDF, ders), %10 komisyon, aylık ödeme dağıtımı, üretici analitiği.",
    faq: [
      { q: "Ödeme dağıtımı nasıl çözülüyor?", a: "Kurallar bölümü üretici ödemelerini sağlayıcının pazaryeri ürünüyle yaptırır (önerilerde Stripe Connect ve Iyzico Pazaryeri): platform komisyonu düşülür, aktarım ve aylık mutabakat kaydedilir." },
      { q: "İçerik erişim kontrolü?", a: "Kurallar bölümünde: erişim katman bazlıdır ve sunucuda zorlanır; ücretli medya imzalı ve süreli adreslerle sunulur, önizleme kuralı içerik başına tanımlanır." },
    ],
    keywords: ["creator platform prompt", "üyelik platformu build prompt", "substack clone"],
  },
  {
    id: "jobboard",
    slug: "job-board-ats",
    name: "Job Board ATS",
    title: "İş ilanı sitesi + ATS için master build prompt",
    description: "İlan yayınlama, başvuru yönetimi, aday takibi (ATS), işveren paketleri ve SEO'lu ilan sayfaları içeren ürünün build prompt'u.",
    intro: [
      "İş ilanı ürünlerinde iki taraf dengelenir: işverenler ilan ve aday yönetimi ister, adaylar hızlı başvuru ve görünürlük. Programmatic SEO ilan sayfaları organik trafiğin motorudur.",
      "Prompt; başvuru hattını (Kanban görünümü), işveren paketlerini ve faturalandırmayı, ilan sayfalarının yapılandırılmış verisini (JobPosting) ve süresi dolan ilanların kaldırılmasını tanımlar.",
    ],
    audience: "Niş iş ilanı siteleri ve İK araçları yapanlar",
    sampleAudience: "Uzaktan iş arayan yazılımcılar ve uzaktan ekip kuran şirketler",
    samplePitch: "Uzaktan çalışan yazılımcılar için Türkçe iş ilanı sitesi ve mini ATS",
    sampleDescription: "İşveren kaydı, ilan paketi satın alma, ilan yayınlama, aday başvurusu ve CV yükleme, Kanban aday takibi, e-posta bildirimleri, JobPosting şemalı SEO sayfaları.",
    faq: [
      { q: "SEO ilan sayfaları prompt'ta nasıl?", a: "Kurallar bölümü her ilan sayfasında canonical adres ve JobPosting yapılandırılmış verisi ister; süresi dolan ilan listelerden ve site haritasından çıkar. SEO/AEO Strategist brifi adres haritasını ve programatik sayfa listesini teslim eder." },
      { q: "Aday verisi ve KVKK?", a: "Kurallar bölümünde zorunludur: aday verisinin saklama süresi tanımlıdır, aday verisini sildirebilir ve başvuru anında aydınlatma metni gösterilir." },
    ],
    keywords: ["iş ilanı sitesi prompt", "ats yazılımı build prompt", "job board saas"],
  },
  {
    id: "edtech",
    slug: "edtech-lms",
    name: "EdTech LMS",
    title: "EdTech LMS / online kurs platformu için master build prompt",
    description: "Kurs oluşturma, video dersler, quiz, ilerleme takibi, sertifika ve abonelik içeren LMS'in build prompt'u.",
    intro: [
      "Online eğitim ürünlerinde içerik yönetimi kadar öğrenme deneyimi önemlidir: ilerleme takibi, quiz ve geri bildirim, sertifika ve topluluk. Video barındırma ve koruma da maliyet kalemidir.",
      "Prompt; video teslimini (imzalı ve süreli oynatma adresi), ilerleme ve tamamlama kriterini, sertifika üretimini, öğrenci ile eğitmenin erişim sınırlarını kurallara yazar.",
    ],
    audience: "Eğitim girişimleri, eğitmenler ve kurumsal akademiler",
    sampleAudience: "Kariyerine yeni başlayan ya da alan değiştiren yazılımcılar",
    samplePitch: "Yazılımcılar için proje tabanlı Türkçe kurs platformu",
    sampleDescription: "Eğitmen kurs oluşturur, video ders ve quiz ekler; öğrenci ilerleme kaydı, sertifika, soru-cevap, aylık abonelik veya tek kurs satın alma; eğitmen gelir paylaşımı ve analitik.",
    faq: [
      { q: "Video barındırma için ne öneriliyor?", a: "Kurallar bölümü ders videolarını bir video servisinde barındırır (ör. Cloudflare Stream, Mux) ve imzalı, süreli oynatma adresiyle sunar; dosya doğrudan indirilemez." },
      { q: "Sertifika üretimi?", a: "Kurallar bölümünde: ilerleme sunucuda tutulur, tamamlama kriteri kurs başına tanımlıdır ve sertifika bu kriter sağlanınca doğrulama bağlantılı bir PDF olarak üretilir." },
    ],
    keywords: ["lms yazılımı prompt", "online kurs platformu build prompt", "edtech saas"],
  },
  {
    id: "health",
    slug: "telemedicine",
    name: "HealthTech Telemedicine",
    title: "Telemedicine / online sağlık platformu için master build prompt",
    metaTitle: "Telemedicine / online sağlık için master build prompt",
    description: "Randevu, görüntülü görüşme, hasta kayıtları, e-reçete ve ödeme içeren telemedicine ürününün gizlilik kısıtlarıyla yazılmış build prompt'u.",
    intro: [
      "Sağlık ürünlerinde veri gizliliği ve erişim kontrolü tasarımın merkezindedir. Randevu, görüntülü görüşme kalitesi ve klinik kayıtların doğruluğu kullanıcı güvenini belirler.",
      "Prompt, hasta-hekim rollerini, randevu ve görüşme akışını, kayıt şifrelemesini, erişim denetim izini ve KVKK özel nitelikli veri yükümlülüklerini tanımlar.",
    ],
    audience: "Sağlık girişimleri, klinik zincirleri ve dijital sağlık ekipleri",
    sampleAudience: "Çevrimiçi danışan gören diyetisyen ve psikologlar ile danışanları",
    samplePitch: "Diyetisyen ve psikologlar için randevulu görüntülü danışmanlık platformu",
    sampleDescription: "Uzman profili ve takvimi, randevu ve ödeme, görüntülü görüşme (WebRTC), seans notları ve dosya paylaşımı, hatırlatmalar, özel nitelikli veri için şifreleme ve erişim kaydı.",
    faq: [
      { q: "Özel nitelikli sağlık verisi nasıl korunuyor?", a: "Kurallar bölümünde zorunludur: sağlık verisi uygulama katmanında şifrelenir, erişim en az yetki ilkesiyle verilir, her erişim denetim kaydına yazılır ve saklama süreleri tanımlıdır." },
      { q: "Görüntülü görüşme için ne öneriliyor?", a: "Kurallar bölümü görüşmeyi hazır bir WebRTC sağlayıcısıyla kurdurur (ör. Daily, LiveKit); odaya yalnız randevunun tarafları, randevu saatinde girebilir." },
    ],
    keywords: ["telemedicine yazılımı prompt", "online sağlık platformu build prompt", "healthtech saas"],
  },
  {
    id: "proptech",
    slug: "proptech-emlak",
    name: "PropTech Real Estate",
    title: "PropTech / emlak platformu için master build prompt",
    description: "İlan listeleme, harita araması, sanal tur, danışman CRM'i ve kiralama akışı içeren emlak platformunun build prompt'u.",
    intro: [
      "Emlak platformlarında keşif deneyimi belirleyicidir: harita üzerinde filtreleme, kaydedilen aramalar, fiyat uyarıları ve yüksek kaliteli medya. Danışman tarafında ise ilan yönetimi ve lead takibi gerekir.",
      "Prompt; coğrafi aramayı (PostGIS), programatik ilan ve mahalle sayfalarını, yayından kalkan ilanların aramadan düşmesini ve iletişim bilgisinin korunmasını kurallara yazar.",
    ],
    audience: "Emlak girişimleri ve danışmanlık ağları",
    sampleAudience: "Üniversite şehirlerinde kiralık oda ya da ev arayan öğrenciler",
    samplePitch: "Öğrenciler için doğrulanmış kiralık oda ve ev ilanları platformu",
    sampleDescription: "Harita tabanlı arama ve filtreler, ilan doğrulama, fotoğraf/sanal tur, kaydedilen aramalar ve fiyat uyarıları, ev sahibi-kiracı mesajlaşma, danışman paketleri ve mahalle SEO sayfaları.",
    faq: [
      { q: "Harita araması nasıl kuruluyor?", a: "Kurallar bölümü harita aramasını konum indeksiyle çalıştırır (Postgres'te PostGIS): sınırlayıcı kutu ve yarıçap sorguları, yakınlaştırma düzeyine göre kümeleme." },
      { q: "Mahalle sayfaları SEO'ya nasıl katkı sağlar?", a: "Her mahalle için aranan bir sayfa organik trafik getirir. Kurallar bölümü ilan, mahalle ve şehir sayfalarını programatik ürettirir; her birinde benzersiz içerik, canonical adres ve yapılandırılmış veri vardır. SEO/AEO Strategist brifi programatik sayfa listesini teslim eder." },
    ],
    keywords: ["emlak platformu prompt", "proptech build prompt", "kiralık ilan sitesi yazılımı"],
  },
  {
    id: "logistics",
    slug: "lojistik-takip",
    name: "Logistics Tracking",
    title: "Lojistik ve kargo takip platformu için master build prompt",
    description: "Gönderi oluşturma, kurye/araç takibi, rota optimizasyonu, teslimat kanıtı ve müşteri bildirimleri içeren lojistik ürününün build prompt'u.",
    intro: [
      "Lojistik yazılımlarında gerçek zamanlı konum, durum geçişleri ve istisna yönetimi (adres bulunamadı, hasar) ürünün kalbidir. Saha uygulaması ile operasyon paneli aynı veriyi paylaşmalıdır.",
      "Prompt; gönderi durum geçmişini, canlı konum akışını, rota optimizasyonunu ve teslimat kanıtını (imza ya da fotoğraf) kurallara yazar; önerilen stack saha için mobil uygulamayı, operasyon için web panelini birlikte getirir.",
    ],
    audience: "Kargo, kurye ve saha operasyonu ekipleri",
    sampleAudience: "Şehir içi kurye firmalarının operasyon yöneticileri ve kuryeleri",
    samplePitch: "Şehir içi kurye ağları için canlı takip ve teslimat kanıtı platformu",
    sampleDescription: "Gönderi oluşturma ve etiket, kurye atama, canlı konum, rota önerisi, teslimat fotoğrafı/imza, müşteri takip linki ve SMS bildirimleri, istisna yönetimi ve operasyon raporları.",
    faq: [
      { q: "Canlı konum için mimari ne?", a: "Kurallar bölümünde: mobil istemci konumu aralıklarla gönderir (pil ve veri tüketimi bütçesiyle), sunucu zaman serisi olarak saklar ve operasyon paneline gerçek zamanlı yayınlar." },
      { q: "Rota optimizasyonu dahil mi?", a: "Evet. Kurallar bölümü başlangıçta harici bir API kullandırır (ör. Mapbox Optimization); çözücü tek bir arayüzün arkasında durur, ileride kendi çözücünle değiştirilebilir." },
    ],
    keywords: ["kargo takip yazılımı prompt", "lojistik platformu build prompt", "kurye takip saas"],
  },
  {
    id: "ondemand",
    slug: "on-demand-uber-benzeri",
    name: "On-Demand Uber-like",
    title: "On-demand (Uber benzeri) hizmet uygulaması için master build prompt",
    metaTitle: "Uber benzeri hizmet uygulaması için master build prompt",
    description: "Müşteri, hizmet veren ve operatör rolleriyle eşleştirme, canlı takip, ödeme ve puanlama içeren on-demand uygulamanın build prompt'u.",
    intro: [
      "On-demand uygulamalarda üç uygulama vardır: müşteri, hizmet veren ve operasyon paneli. Eşleştirme algoritması, gerçek zamanlı konum ve ödeme/komisyon akışı ürünün en zor parçalarıdır.",
      "Prompt; talep durum makinesini, eşleştirme skorunu, fiyatın talep anında sabitlenmesini, iptal kurallarını ve hizmet verene ödemeyi kurallara yazar; önerilen stack mobil uygulama ile web operasyon panelini birlikte getirir.",
    ],
    audience: "Yerel hizmet pazar yerleri kuran girişimler",
    sampleAudience: "Evde bakım ya da temizlik hizmeti arayan aileler ve bu hizmeti veren kişiler",
    samplePitch: "Evde bakım ve temizlik hizmetleri için on-demand eşleştirme uygulaması",
    sampleDescription: "Müşteri talep açar, yakın hizmet verenlerle eşleşir, canlı takip ve mesajlaşma, kartla ödeme ve komisyon, çift taraflı puanlama, operasyon paneli ve anlaşmazlık akışı.",
    faq: [
      { q: "Eşleştirme algoritması nasıl başlıyor?", a: "Kurallar bölümü basit başlar: mesafe, müsaitlik ve puan ağırlıklı bir skor. İleride öğrenen modele geçebilmek için her eşleşmenin girdisi ve sonucu kaydedilir." },
      { q: "Mobil uygulama mı, web mi?", a: "İkisi birlikte. Önerilen stack, müşteri ve hizmet veren için React Native + Expo mobil uygulamasını, operasyon ekibi için Next.js web panelini getirir; kurallar bölümü iki istemcinin aynı API'yi ve aynı şema tiplerini kullanmasını ister." },
    ],
    keywords: ["uber benzeri uygulama prompt", "on-demand hizmet uygulaması build prompt", "eşleştirme platformu"],
  },
  {
    id: "booking",
    slug: "booking-rezervasyon-saas",
    name: "Booking SaaS",
    title: "Randevu ve rezervasyon SaaS'ı için master build prompt",
    description: "Takvim, müsaitlik kuralları, online rezervasyon sayfası, hatırlatmalar ve ödeme/ön ödeme içeren booking SaaS'ının build prompt'u.",
    intro: [
      "Randevu ürünlerinde karmaşıklık takvimdedir: saat dilimleri, tampon süreler, kaynak/oda çakışmaları, iptal politikaları ve Google Takvim senkronu. Yanlış çözülürse çifte rezervasyon kaçınılmazdır.",
      "Prompt; çakışma kısıtını, saat dilimi kurallarını, iptal ve erteleme koşullarını ve hatırlatmaları kurallara yazar; takvim ve ödeme özellikleri kabul kriterleriyle kapsamda gelir.",
    ],
    audience: "Kuaför, klinik, stüdyo ve danışmanlık işletmeleri için araç yapanlar",
    sampleAudience: "Güzellik salonu sahipleri, çalışanları ve randevu alan müşterileri",
    samplePitch: "Güzellik salonları için çalışan bazlı takvim ve online randevu sayfası",
    sampleDescription: "Hizmet ve çalışan tanımı, müsaitlik kuralları, herkese açık randevu sayfası, SMS/e-posta hatırlatma, ön ödeme ve iptal politikası, Google Takvim senkronu, işletme raporları.",
    faq: [
      { q: "Çifte rezervasyon nasıl engelleniyor?", a: "Kurallar bölümünde zorunludur: çifte rezervasyon veritabanı seviyesinde engellenir (Postgres'te exclusion constraint, diğerlerinde benzersiz kısıt ve iyimser kilitleme); yalnız arayüz kontrolüne güvenilmez." },
      { q: "Saat dilimi yönetimi?", a: "Kurallar bölümünde: tüm zamanlar UTC saklanır; işletmenin ve müşterinin saat dilimi ayrı tutulur ve gösterimde ona çevrilir." },
    ],
    keywords: ["randevu sistemi prompt", "booking saas build prompt", "online rezervasyon yazılımı"],
  },
  {
    id: "crm",
    slug: "crm-erp",
    name: "CRM/ERP",
    title: "CRM / hafif ERP için master build prompt",
    description: "Müşteri kartları, satış hattı, teklif-sipariş-fatura akışı, görevler ve raporlar içeren CRM/ERP ürününün build prompt'u.",
    intro: [
      "CRM/ERP ürünlerinde veri modeli ve yetki matrisi işin yarısıdır: müşteri, fırsat, teklif, sipariş, fatura ve stok birbirine bağlıdır; her rol farklı görür ve düzenler.",
      "Prompt; satış hattını (Kanban görünümü), özelleştirilebilir alanları, toplu işlemleri, raporları ve adımlı veri içe aktarmayı tanımlar; kayıt sahipliği ve değişiklik geçmişi kurallara yazılır.",
    ],
    audience: "KOBİ'ler için dikey CRM/ERP kuran ekipler",
    sampleAudience: "Yapı malzemesi bayilerinin satış ve muhasebe ekipleri",
    samplePitch: "Yapı malzemesi bayileri için teklif-sipariş-fatura odaklı hafif CRM/ERP",
    sampleDescription: "Müşteri ve firma kartları, fırsat Kanban'ı, teklif oluşturma ve sipariş dönüşümü, stok ve fiyat listeleri, e-fatura, görev ve hatırlatmalar, satış raporları, Excel içe/dışa aktarma.",
    faq: [
      { q: "Özelleştirilebilir alanlar nasıl modelleniyor?", a: "Kurallar bölümünde: özelleştirilebilir alanlar esnek bir şemayla tutulur (Postgres'te JSONB) ve doğrulama kuralları tanımlıdır; raporlanan alanlar indekslenir." },
      { q: "Mevcut Excel verisi nasıl taşınır?", a: "Kurallar bölümü içe aktarmayı adımlı kurdurur: dosya yükleme, sütun eşleme, ön izleme ve hatalı satır raporu; içe aktarma geri alınabilir." },
    ],
    keywords: ["crm yazılımı prompt", "erp build prompt", "kobi crm saas"],
  },
  {
    id: "nocode",
    slug: "no-code-builder",
    name: "No-Code Builder",
    title: "No-code / site & form oluşturucu için master build prompt",
    description: "Sürükle-bırak editör, şablonlar, yayınlama, özel alan adı ve abonelik içeren no-code oluşturucunun build prompt'u.",
    intro: [
      "No-code ürünlerde editör deneyimi ürünün kendisidir: blok modeli, geri alma, gerçek zamanlı önizleme ve yayınlama hattı. Özel alan adı ve SSL otomasyonu da altyapı tarafında ciddi iştir.",
      "Prompt; sürümlenen blok şemasını, yayınlamayı (statik çıktı ve CDN), özel alan adı akışını ve kullanıcı içeriğinin ayrı kökende çalışmasını kurallara yazar; Monetization Strategist brifi paketleri ve sınırlarını tasarlar.",
    ],
    audience: "Site, form veya uygulama oluşturucu yapan ürün ekipleri",
    sampleAudience: "Teknik bilgisi olmayan küçük işletme sahipleri",
    samplePitch: "Küçük işletmeler için 10 dakikada Türkçe web sitesi kuran no-code oluşturucu",
    sampleDescription: "Şablon seçimi, blok tabanlı editör, gerçek zamanlı önizleme, formlar ve gönderi bildirimleri, tek tıkla yayın, özel alan adı ve otomatik SSL, plan limitleri ve site analitiği.",
    faq: [
      { q: "Yayınlama mimarisi nasıl?", a: "Kurallar bölümünde: yayınlanan site statik çıktı olarak CDN'den sunulur; her yayın bir sürümdür, önceki sürüme tek adımda dönülür ve önbellek temizlenir." },
      { q: "Özel alan adı ve SSL?", a: "Kurallar bölümünde: özel alan adı CNAME doğrulamasıyla bağlanır ve sertifika otomatik alınır (ör. Cloudflare for SaaS). DevOps / SRE brifi CI/CD yapılandırmasını ve ortam tablosunu teslim eder." },
    ],
    keywords: ["no-code builder prompt", "site oluşturucu saas build prompt", "website builder yazılımı"],
  },
  {
    id: "ai-agents",
    slug: "otonom-ai-ajan-sistemi",
    name: "Otonom AI Ajan Sistemi",
    title: "Otonom AI ajan sistemi için master build prompt",
    description: "Çoklu ajan, hafıza, MCP araçları, zamanlayıcı ve insan onayı içeren otonom AI ajan sistemini Claude Code veya Cursor'a kurduran build prompt.",
    intro: [
      "Tek bir chatbot değil, birlikte çalışan bir ekip: araştıran, yazan, kontrol eden ve raporlayan ajanlar. Böyle bir sistemi AI kodlama aracına 'ajan yap' diyerek kuramazsın; roller, hafıza, araç izinleri, zamanlayıcılar ve maliyet sınırları baştan tanımlanmalı.",
      "Prompt, AI Ajan Mimarı ve Otomasyon Mühendisi personalarını öne alır: orkestratör / alt ajan düzeni, CLAUDE.md ve .claude/agents dosyaları, MCP sunucuları, onay gerektiren adımlar, bir 'bekçi' ajan ve token bütçesi tek belgede.",
    ],
    audience: "Ajan tabanlı ürün veya şirket içi otomasyon kuran kurucular, ajanslar ve geliştiriciler",
    sampleAudience: "Rakip takibi, içerik ve raporlamaya zaman ayıramayan 3–10 kişilik ajanslar",
    samplePitch: "Küçük bir ajansın rakip takibi, içerik ve raporlamasını yürüten 5 ajanlı otonom ekip",
    sampleDescription: "Araştırmacı ajan her sabah rakip sitelerini ve haberleri tarar, yazar ajan blog ve sosyal medya taslakları çıkarır, editör ajan kaliteyi kontrol eder, raporlayıcı ajan haftalık özeti Slack'e yollar. Bekçi ajan maliyeti ve hataları izler; yayın öncesi her içerik insan onayından geçer.",
    faq: [
      { q: "Tek ajan mı, çoklu ajan mı?", a: "Kurallar bölümü sırayı belirler: önce tek ajanla kur, sorumluluklar gerçekten ayrıştığında alt ajanlara böl. Her ajanın rolü, araçları ve teslim çıktısı kendi ajan dosyasında tanımlanır." },
      { q: "Maliyet kontrolden nasıl çıkmaz?", a: "Kurallar bölümünde: görev başına token bütçesi ve döngü sınırı vardır, bütçe aşılınca ajan durur; pahalı ya da geri alınamayan adım insan onayı bekler. AI Agent Architect brifi diğerlerini denetleyen bir bekçi ajanı ve maliyet bütçesini tasarıma ekler." },
    ],
    keywords: ["ai ajan sistemi prompt", "çoklu ajan claude code", "otonom ajan build prompt", "mcp ajan kurulumu"],
  },
  {
    id: "automation",
    slug: "n8n-otomasyon-akisi",
    name: "Otomasyon Akışı (n8n)",
    title: "n8n / Make otomasyon akışı için master build prompt",
    description: "Webhook, zamanlayıcı, entegrasyon ve hata yönetimiyle n8n veya Make otomasyon akışını ve etrafındaki küçük uygulamayı kurduran build prompt.",
    intro: [
      "Otomasyonlar genelde küçük başlar ve sessizce bozulur: bir API değişir, bir webhook iki kez gelir, bir adım yarıda kalır. Sağlam bir akış; tetikleyiciyi, idempotency'yi, yeniden deneme kurallarını ve hata bildirimini baştan tasarlar.",
      "Prompt, Otomasyon Mühendisi personasıyla akışları adım adım tanımlar: tetikleyici → dönüşüm → hedef, gizli anahtarlar, dead-letter kuyruğu, izleme ve akışları yönetmek için küçük bir panel.",
    ],
    audience: "Tekrarlayan işleri otomatikleştirmek isteyen KOBİ'ler, ajanslar ve operasyon ekipleri",
    sampleAudience: "Siparişleri elle işleyen küçük e-ticaret işletmelerinin operasyon ekipleri",
    samplePitch: "E-ticaret siparişlerini muhasebe, kargo ve müşteri e-postasına bağlayan n8n otomasyonu",
    sampleDescription: "Yeni sipariş webhook'u gelir; fatura muhasebe yazılımına işlenir, kargo etiketi oluşturulur, müşteriye takip e-postası gider ve stok Google Sheets'te güncellenir. Hatalı adımlar yeniden denenir, çözülemeyenler Slack'e düşer; küçük bir panelde akış geçmişi görünür.",
    faq: [
      { q: "n8n mi Make mi?", a: "Veriyi kendi sunucunda tutmak istiyorsan n8n (self-hosted), hızlı başlangıç için Make. Önerilen stack n8n ile gelir; kurallar bölümü akış tanımlarını araçtan bağımsız yazdırır (tetikleyici, adımlar, çıktı, hata davranışı), böylece aynı tanım iki araçta da kurulabilir." },
      { q: "Aynı webhook iki kez gelirse?", a: "Kurallar bölümünde zorunludur: her olay bir idempotency anahtarı taşır ve işlenen olaylar kaydedilir; ikinci kez gelen olay atlanır ve loglanır." },
    ],
    keywords: ["n8n otomasyon prompt", "make.com akış kurulumu", "webhook otomasyon build prompt", "iş akışı otomasyonu"],
  },
  {
    id: "wordpress",
    slug: "wordpress-elementor-sitesi",
    name: "WordPress / Elementor Sitesi",
    title: "WordPress / Elementor sitesi için master build prompt",
    description: "Kurumsal WordPress ve Elementor sitesini tema, sayfa yapısı, SEO, formlar, hız ve güvenlikle Claude Code'a kurduran build prompt.",
    intro: [
      "WordPress hâlâ işletme sitelerinin en yaygın temeli; ama iyi bir site eklenti yığınından fazlasıdır. Sayfa hiyerarşisi, tasarım sistemi, form ve teklif akışları, hız optimizasyonu, yedekleme ve güvenlik baştan planlanmalıdır.",
      "Prompt, Design Director, SEO/AEO ve Conversion Copywriter personalarıyla sayfa haritasını, Elementor şablonlarını, şema işaretlemeyi, iletişim ve teklif formlarını, önbellek / CDN ayarlarını ve bakım planını tek belgede toplar.",
    ],
    audience: "Ajanslar, serbest çalışanlar ve kendi sitesini yenileyen işletmeler",
    sampleAudience: "Diş kliniği arayan ve çevrimiçi randevu almak isteyen hastalar",
    samplePitch: "Bir diş kliniği için randevu formlu, çok dilli ve hızlı WordPress sitesi",
    sampleDescription: "Hizmet sayfaları, doktor profilleri, önce/sonra galerisi, online randevu ve WhatsApp butonu, blog, Google yorumları, Türkçe / İngilizce / Arapça dil seçenekleri, yerel SEO ve 90+ PageSpeed puanı.",
    faq: [
      { q: "Claude Code WordPress sitesi kurabilir mi?", a: "Evet. Kurallar bölümü kurulumu tekrarlanabilir kılar: child theme yapısı, gerekli eklentiler ve ayarlar WP-CLI komutlarıyla yazılır. Teknoloji kararları WordPress + Elementor, WordPress (PHP 8) ve MySQL / MariaDB ile gelir." },
      { q: "Hız ve güvenlik nasıl ele alınıyor?", a: "İkisi de kurallar bölümünde: hız için sayfa önbelleği, görsel optimizasyonu, CDN ve en az sayıda eklenti; bakım planında otomatik yedek, güncelleme takvimi, güvenlik duvarı (WAF) ve giriş koruması. Bitti tanımı Core Web Vitals'ın yeşil olmasını ister." },
    ],
    keywords: ["wordpress sitesi prompt", "elementor site claude code", "kurumsal wordpress build prompt", "wordpress seo kurulumu"],
  },
  {
    id: "landing",
    slug: "acilis-sayfasi-portfolyo",
    name: "Açılış Sayfası / Portfolyo",
    title: "Açılış sayfası veya portfolyo için master build prompt",
    description: "Dönüşüm odaklı açılış sayfasını ya da kişisel portfolyoyu metin, tasarım, animasyon, SEO ve form akışıyla kurduran build prompt.",
    intro: [
      "Tek sayfalık bir site tek bir işe odaklanır: ziyaretçiyi harekete geçirmek. Bunu başarmak için başlık, kanıt, itiraz karşılama ve CTA sırası; hız ve ölçüm kurulumu kod kadar önemlidir.",
      "Prompt, Conversion Copywriter, Design Director, Motion & 3D Tasarımcı ve Performans Pazarlamacısı personalarını birleştirir: bölüm bölüm metin, etkileşim ve animasyon bütçesi, form ve e-posta akışı, GA4 / Pixel olayları.",
    ],
    audience: "Ürün lansmanı yapan kurucular, serbest çalışanlar ve kişisel marka kuranlar",
    sampleAudience: "Tasarımcı arayan startup kurucuları ve ürün yöneticileri",
    samplePitch: "Bir UI tasarımcısının iş aldıran, animasyonlu kişisel portfolyo sitesi",
    sampleDescription: "Hero'da kısa değer önerisi ve öne çıkan işler, vaka çalışmaları, müşteri yorumları, hizmet ve fiyat bölümü, iletişim formu ve takvim bağlantısı. Kaydırmaya bağlı yumuşak animasyonlar, 95+ Lighthouse, İngilizce ve Türkçe.",
    faq: [
      { q: "Hangi teknolojiyle kurulmalı?", a: "Önerilen stack hız için Astro (statik üretim), form için küçük bir sunucu fonksiyonu (Hono + Cloudflare Workers) ve e-posta için Resend ile gelir. Kurallar bölümü sayfaların statik üretilmesini ister." },
      { q: "Animasyonlar hızı düşürmez mi?", a: "Kurallar bölümü sınırı koyar: ekranın ilk bölümü animasyon beklemeden görünür, animasyonlar LCP'yi geciktirmez ve prefers-reduced-motion ayarına uyar. Motion & 3D Designer brifi her animasyonun amacını, süresini ve tetikleyicisini bir tabloda, performans bütçesiyle birlikte teslim eder." },
    ],
    keywords: ["landing page prompt", "açılış sayfası build prompt", "portfolyo sitesi claude code", "dönüşüm odaklı landing page"],
  },
  {
    id: "mobile",
    slug: "mobil-uygulama-ios-android",
    name: "Mobil Uygulama (iOS/Android)",
    title: "Mobil uygulama (iOS / Android) için master build prompt",
    description: "Expo / React Native ile iOS ve Android uygulamasını push bildirim, çevrimdışı mod, uygulama içi satın alma ve mağaza optimizasyonuyla kurduran build prompt.",
    intro: [
      "Mobil uygulamada web'den farklı dertler vardır: mağaza incelemesi, uygulama içi satın alma kuralları, push bildirim izni, çevrimdışı çalışma ve sürüm güncellemeleri. Bunları prompt'a yazmazsan araç sadece bir web görünümü üretir.",
      "Prompt, Mobil & ASO Uzmanı ile Staff Engineer'ı öne alır: Expo mimarisi, navigasyon, senkronizasyon, RevenueCat ile abonelik, EAS build ve mağaza sayfası (başlık, anahtar kelime, ekran görüntüsü senaryosu) tek belgede.",
    ],
    audience: "Mobil uygulama çıkarmak isteyen kurucular ve web ekipleri",
    sampleAudience: "Yeni alışkanlık kazanmak isteyen yoğun çalışanlar ve öğrenciler",
    samplePitch: "Günlük 5 dakikalık alışkanlık takibi yapan, abonelikli mobil uygulama",
    sampleDescription: "Kullanıcı alışkanlıklarını ekler, günlük hatırlatma bildirimi alır, çevrimdışıyken de işaretler; seriler, istatistikler ve arkadaşlarla paylaşım. Premium abonelikle sınırsız alışkanlık ve temalar. iOS ve Android, Türkçe ve İngilizce.",
    faq: [
      { q: "Uygulama içi satın alma nasıl kuruluyor?", a: "Kurallar bölümünde: uygulama içinde tüketilen dijital içerik ve abonelikler mağaza faturalamasıyla satılır (StoreKit / Google Play Billing; ör. RevenueCat üzerinden); abonelik yetkisi sunucuda tutulur; deneme süresi, yenileme ve iade durumları mağazanın sunucu bildirimleriyle güncellenir." },
      { q: "ASO neden prompt'ta?", a: "Mağazada bulunmayan uygulama indirilmez. Mobile & ASO Specialist brifi başlığı, alt başlığı, anahtar kelimeleri ve ekran görüntüsü senaryosunu lansmandan önce hazırlatır." },
    ],
    keywords: ["mobil uygulama prompt", "react native expo build prompt", "ios android uygulama claude code", "aso uygulama mağazası optimizasyonu"],
  },
  {
    id: "internal-tool",
    slug: "sirket-ici-arac-admin-paneli",
    name: "Şirket İçi Araç / Admin Paneli",
    title: "Şirket içi araç / admin paneli için master build prompt",
    description: "Rol bazlı yetki, toplu işlemler, denetim kaydı ve raporlama içeren şirket içi aracı veya admin panelini kurduran build prompt.",
    intro: [
      "Excel dosyaları ve e-posta zincirleriyle yürüyen süreçler, doğru bir iç araçla saatler kazandırır. Ama iç araçların da kuralları vardır: kim neyi görebilir, kim onaylar, her değişiklik kayıt altında mı?",
      "Prompt; SSO ile girişi, rol bazlı yetkiyi, toplu düzenlemeyi, denetim kaydını ve raporları Staff Engineer, Design Director ve Security & Compliance uzmanlarıyla tanımlar.",
    ],
    audience: "Operasyon, finans veya destek ekipleri için araç yapan geliştiriciler",
    sampleAudience: "İade taleplerini işleyen destek ekibi ve onay veren yöneticiler",
    samplePitch: "Destek ekibinin iade taleplerini onaylayıp takip ettiği şirket içi panel",
    sampleDescription: "Talepler sipariş sisteminden otomatik gelir; ekip arama, filtre ve toplu işlemlerle ilerler. Belirli tutarın üstü yönetici onayı ister, her karar denetim kaydına düşer; haftalık iade raporu ve Slack bildirimleri.",
    faq: [
      { q: "Retool gibi hazır araçlar yerine neden kod?", a: "Kendi veritabanın ve kurallarınla tam esneklik, kullanıcı başına ücret yok. Kurallar bölümü yine de hızlı kurulum için tablo, form ve filtre bileşenlerini yeniden kullanılabilir tasarlatır; yeni bir ekran eklemek çoğunlukla yapılandırma işi olur." },
      { q: "Yetkiler nasıl modelleniyor?", a: "Kurallar bölümünde: yetkiler rol ve izin tablosuyla modellenir ve sunucuda zorlanır, kullanıcı yalnız yetkili olduğu satırları görür; her yazma işlemi kim, ne zaman, eski ve yeni değer bilgisiyle denetim kaydına yazılır." },
    ],
    keywords: ["admin paneli prompt", "şirket içi araç build prompt", "internal tool claude code", "retool alternatifi"],
  },
];

export const TYPE_PAGES: TypePage[] = COPY.map((p) => {
  const preset = TYPE_PRESETS[p.id];
  if (!preset) throw new Error(`Missing TYPE_PRESETS entry for ${p.id}`);
  return { ...p, ...preset };
});

export const TYPE_PAGE_BY_SLUG = new Map(TYPE_PAGES.map((p) => [p.slug, p]));
export const TYPE_PAGE_BY_ID = new Map(TYPE_PAGES.map((p) => [p.id, p]));

/* English pages (/en/prompt/[slug]) — same ids/slugs, English copy, same presets. */
export const TYPE_PAGES_EN: TypePage[] = COPY_EN.map((p) => ({ ...p, ...localizePreset(TYPE_PRESETS[p.id] ?? ({} as TypePreset), "EN") }));
const BY_SLUG_EN = new Map(TYPE_PAGES_EN.map((p) => [p.slug, p]));

export function typePages(locale: Locale = "tr"): TypePage[] {
  return locale === "en" ? TYPE_PAGES_EN : TYPE_PAGES;
}

export function typePageBySlug(slug: string, locale: Locale = "tr"): TypePage | undefined {
  return locale === "en" ? BY_SLUG_EN.get(slug) : TYPE_PAGE_BY_SLUG.get(slug);
}
