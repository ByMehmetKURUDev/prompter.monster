/**
 * Architecture view (Faz C): the selected stack as layers (client → server → data, with identity, AI and outside
 * services beside them) and the same picture as a Mermaid flowchart for docs and agents. Deterministic.
 */
import { PAYMENTS } from "./data";
import { familyOf, stackLines, type StackLine, type StackRole } from "./prompt-kb";
import type { StudioState } from "./types";

export type LayerId = "client" | "server" | "data" | "identity" | "ai" | "services" | "delivery";

export interface ArchLayer {
  id: LayerId;
  title: string;
  items: { name: string; note: string }[];
}

const LAYER_OF: Record<StackRole, LayerId> = {
  extension: "client",
  frontend: "client",
  mobileapp: "client",
  backend: "server",
  jobs: "server",
  automation: "server",
  db: "data",
  cache: "data",
  vector: "data",
  search: "data",
  storage: "data",
  analytics: "data",
  auth: "identity",
  model: "ai",
  agent: "ai",
  ai: "ai",
  aisearch: "ai",
  media: "ai",
  realtime: "services",
  email: "services",
  mobile: "delivery",
  infra: "delivery",
};

const TITLES: Record<LayerId, [string, string]> = {
  client: ["İstemci", "Client"],
  server: ["Sunucu ve API", "Server and API"],
  data: ["Veri", "Data"],
  identity: ["Kimlik", "Identity"],
  ai: ["AI", "AI"],
  services: ["Dış servisler", "External services"],
  delivery: ["Barındırma ve dağıtım", "Hosting and delivery"],
};

export const LAYER_ORDER: LayerId[] = ["client", "server", "data", "identity", "ai", "services", "delivery"];

export function architectureOf(s: StudioState): ArchLayer[] {
  const tr = s.lang === "TR";
  const by = new Map<LayerId, ArchLayer["items"]>();
  const add = (id: LayerId, name: string, note: string) => by.set(id, [...(by.get(id) ?? []), { name, note }]);
  for (const l of stackLines(s) as StackLine[]) add(LAYER_OF[l.role] ?? "services", l.name, l.note);
  for (const p of s.payments) {
    const pay = PAYMENTS.find((x) => x.id === p);
    if (pay) add("services", pay.name, tr ? `Ödeme · komisyon ${pay.fee}` : `Payments · fee ${pay.fee}`);
  }
  if (s.compliance.includes("E-Fatura")) add("services", tr ? "e-Fatura entegratörü" : "e-Invoice integrator", tr ? "Ödeme onayından sonra fatura kesimi" : "Issues the invoice after payment");
  // A product with its own data but no server picked: say so instead of drawing a hole.
  const fam = familyOf(s);
  if (!by.has("server") && fam !== "content" && fam !== "automation" && by.has("data")) {
    add("server", tr ? "(seçilmedi)" : "(not picked)", tr ? "Veritabanına doğrudan istemciden erişiliyorsa yetkiyi RLS ile zorla." : "If the client talks to the database directly, enforce access with RLS.");
  }
  return LAYER_ORDER.filter((id) => by.has(id)).map((id) => ({ id, title: TITLES[id][tr ? 0 : 1], items: by.get(id)! }));
}

const mid = (id: LayerId) => id.toUpperCase();
const esc = (s: string) => s.replace(/["\[\]{}()<>|#;]/g, " ").replace(/\s+/g, " ").trim();

/** Mermaid flowchart of the layers. Arrows follow the request path: client → server → data / AI / services. */
export function architectureMermaid(s: StudioState): string {
  const layers = architectureOf(s);
  const ids = new Set(layers.map((l) => l.id));
  const out = ["flowchart LR"];
  for (const l of layers) {
    out.push(`  subgraph ${mid(l.id)}["${esc(l.title)}"]`);
    l.items.forEach((it, i) => out.push(`    ${l.id}${i}["${esc(it.name)}"]`));
    out.push("  end");
  }
  const edge = (a: LayerId, b: LayerId, label?: string) => {
    if (ids.has(a) && ids.has(b)) out.push(label ? `  ${mid(a)} -->|${esc(label)}| ${mid(b)}` : `  ${mid(a)} --> ${mid(b)}`);
  };
  const tr = s.lang === "TR";
  const front: LayerId = ids.has("server") ? "server" : "client";
  edge("client", "server", tr ? "istek" : "request");
  edge("client", "identity", tr ? "giriş" : "sign-in");
  edge(front, "data");
  edge(front, "ai");
  edge(front, "services");
  edge("delivery", "client", tr ? "yayın" : "deploy");
  return out.join("\n");
}
