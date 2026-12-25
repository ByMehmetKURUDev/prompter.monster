/**
 * Home page idea box → Studio. Picks a project type from a free-text idea with plain keyword rules
 * (no AI, no network): the first rule with a match wins, so more specific rules come first.
 * The idea text itself is never sent to the server; it travels in the Studio URL (?idea=) and stays in the browser.
 */

export type IdeaKind = "web" | "mobile" | "agent" | "landing" | "video" | "social";

/** Tab on the idea box → the project type used when the text doesn't name a better one. */
export const KIND_TYPE: Record<IdeaKind, string> = {
  web: "saas-dash",
  mobile: "mobile",
  agent: "ai-agents",
  landing: "landing",
  // A promo video is for any product: the text picks the type, as on the web tab.
  video: "saas-dash",
  social: "saas-dash",
};

const RULES: [string, RegExp][] = [
  ["chrome-ext", /chrome (eklenti|uzant)|tarayıcı eklenti|browser extension|chrome extension/],
  ["wordpress", /wordpress|woocommerce|elementor/],
  ["automation", /\bn8n\b|zapier|make\.com|otomasyon akış|workflow automation/],
  ["ai-agents", /\bajan(lar|ı)?\b|\bagent(s|ic)?\b|asistan bot|chatbot|sohbet botu/],
  ["landing", /açılış sayfası|landing page|tanıtım sayfası|bekleme listesi|waitlist/],
  ["mobile", /mobil uygulama|mobile app|ios|android|react native|flutter/],
  ["crypto", /kripto|crypto|defi|blockchain|token|nft|cüzdan takip/],
  ["neobank", /neobank|dijital banka|banka(cılık)? uygulama|harcama takip|bütçe uygulama|fintech|budget app/],
  ["invoice", /fatura|e-fatura|e-arşiv|ön muhasebe|muhasebe|invoice|billing|tahsilat/],
  ["booking", /randevu|rezervasyon|appointment|booking|kuaför|berber|güzellik salonu|dövme|klinik takvim|schedul/],
  ["health", /sağlık|doktor|hasta|tele ?tıp|diyetisyen|psikolog|telemedicine|health|patient/],
  ["edtech", /eğitim|kurs|ders|öğrenci|öğretmen|okul|sınav|lms|course|e-?learning|tutor/],
  ["jobboard", /iş ilan|işe alım|kariyer|aday|cv|özgeçmiş|job board|recruit|hiring/],
  ["proptech", /emlak|gayrimenkul|kiralık|satılık|ev ilan|real estate|property|rental listing/],
  ["logistics", /kargo|lojistik|teslimat takip|filo|depo|shipment|logistics|fleet|warehouse/],
  ["ondemand", /yemek sipariş|kurye|hızlı market|taksi|uber|getir|on-?demand|delivery app/],
  ["marketplace", /pazaryeri|pazar yeri|çok satıcılı|marketplace|ilan sitesi|ikinci el/],
  ["d2c", /e-?ticaret|online mağaza|mağaza|abonelik kutu|ürün sat|shop|store|e-?commerce|toptan sipariş/],
  ["creator", /içerik üretici|creator|bülten|newsletter|podcast|dijital ürün|youtuber|influencer/],
  ["social", /sosyal ağ|topluluk|forum|community|social network/],
  ["crm", /\bcrm\b|\berp\b|müşteri takip|stok takip|envanter|inventory|satış takip|lead/],
  ["internal-tool", /iç araç|admin paneli|yönetim paneli|internal tool|back ?office/],
  ["ai-wrapper", /yapay zeka|yapay zekâ|\bai\b|gpt|llm|metin üret|görsel üret/],
];

/** Lower-cases with Turkish rules so "İ" → "i" and "I" → "ı". */
function norm(s: string): string {
  return s.toLocaleLowerCase("tr-TR");
}

/** Project type for an idea; tabs other than "web" win when the text has no stronger hint. */
export function detectType(idea: string, kindIn: IdeaKind = "web"): string {
  const kind: IdeaKind = kindIn === "video" || kindIn === "social" ? "web" : kindIn;
  const text = norm(idea);
  for (const [type, re] of RULES) {
    if (!re.test(text)) continue;
    // Choosing "Mobil" or "Ajan" is a decision about the build target; only the web tab lets the text pick freely.
    if (kind !== "web" && type !== KIND_TYPE[kind] && (type === "mobile" || type === "ai-agents" || type === "landing")) continue;
    if (kind === "mobile" || kind === "landing") return KIND_TYPE[kind];
    return type;
  }
  return KIND_TYPE[kind];
}

/** A short project name from the idea: the first clause, at most 6 words / 48 characters. */
export function nameFromIdea(idea: string): string {
  const first = idea.trim().split(/[.,;:!?\n]/)[0] ?? "";
  const words = first.split(/\s+/).filter(Boolean).slice(0, 6).join(" ");
  const cut = words.length > 48 ? `${words.slice(0, 47).trimEnd()}…` : words;
  return cut ? cut[0].toLocaleUpperCase("tr-TR") + cut.slice(1) : "";
}

export const IDEA_MAX = 600;

/** For the promo video tab: the product part of "X için 30 saniyelik tanıtım" / "a promo for X". */
export function productFromVideoIdea(idea: string): string {
  const s = idea.trim();
  const tr = s.match(/^(.{3,60}?)\s+için\b/i);
  if (tr) return nameFromIdea(tr[1]);
  const en = s.match(/\b(?:for|of)\s+(?:my\s+|our\s+)?(.{3,60}?)(?:[.,]|$)/i);
  if (en) return nameFromIdea(en[1]);
  return nameFromIdea(s);
}
