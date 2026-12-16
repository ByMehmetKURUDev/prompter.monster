"use client";

/**
 * "Kendi anahtarın" (bring your own key). The key, the provider and the model live only in this browser
 * (localStorage); requests go straight from the browser to the provider, never through our servers, and spend no
 * Prompter.Monster credits. Providers are limited to the ones that accept browser (CORS) requests.
 */

export type ByokProvider = "anthropic" | "openrouter" | "groq" | "mistral" | "custom";

export interface ByokConfig {
  provider: ByokProvider;
  apiKey: string;
  model: string;
  /** Only for "custom": an OpenAI-compatible base URL such as http://localhost:11434/v1 (Ollama). */
  baseUrl?: string;
}

export interface ProviderInfo {
  id: ByokProvider;
  label: string;
  /** OpenAI-compatible base URL (not used for Anthropic). */
  base: string;
  /** Suggested model id, shown as the placeholder; the user can type any model the provider offers. */
  model: string;
  keyUrl: string;
  keyRequired: boolean;
}

export const PROVIDERS: ProviderInfo[] = [
  { id: "anthropic", label: "Anthropic (Claude)", base: "https://api.anthropic.com/v1", model: "claude-sonnet-5", keyUrl: "https://platform.claude.com/settings/keys", keyRequired: true },
  { id: "openrouter", label: "OpenRouter", base: "https://openrouter.ai/api/v1", model: "openrouter/free", keyUrl: "https://openrouter.ai/settings/keys", keyRequired: true },
  { id: "groq", label: "Groq", base: "https://api.groq.com/openai/v1", model: "openai/gpt-oss-120b", keyUrl: "https://console.groq.com/keys", keyRequired: true },
  { id: "mistral", label: "Mistral", base: "https://api.mistral.ai/v1", model: "mistral-small-latest", keyUrl: "https://console.mistral.ai/api-keys", keyRequired: true },
  { id: "custom", label: "OpenAI uyumlu (Ollama, LM Studio…)", base: "http://localhost:11434/v1", model: "llama3.2", keyUrl: "https://ollama.com", keyRequired: false },
];

export const providerInfo = (id: ByokProvider): ProviderInfo => PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];

const STORAGE_KEY = "pm.byok.v1";
export const BYOK_EVENT = "pm:byok";

export function isByokConfig(v: unknown): v is ByokConfig {
  if (!v || typeof v !== "object") return false;
  const c = v as Partial<ByokConfig>;
  const p = PROVIDERS.find((x) => x.id === c.provider);
  if (!p || typeof c.model !== "string" || typeof c.apiKey !== "string") return false;
  if (p.keyRequired && !c.apiKey.trim()) return false;
  if (c.provider === "custom" && !/^https?:\/\/\S+$/i.test(c.baseUrl ?? "")) return false;
  return true;
}

export function loadByok(): ByokConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as unknown;
    return isByokConfig(v) ? v : null;
  } catch {
    return null;
  }
}

export function saveByok(c: ByokConfig | null): void {
  try {
    if (c) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(c));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage blocked: the key just isn't remembered */
  }
  window.dispatchEvent(new Event(BYOK_EVENT));
}

export class ByokError extends Error {
  constructor(
    public kind: "network" | "auth" | "http" | "empty",
    message: string,
  ) {
    super(message);
  }
}

/** Builds the provider request. Exported for tests. */
export function byokRequest(c: ByokConfig, system: string, user: string, maxTokens: number, stream: boolean): { url: string; init: RequestInit } {
  const model = c.model.trim() || providerInfo(c.provider).model;
  if (c.provider === "anthropic") {
    return {
      url: "https://api.anthropic.com/v1/messages",
      init: {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": c.apiKey.trim(),
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({ model, max_tokens: maxTokens, system, stream, messages: [{ role: "user", content: user }] }),
      },
    };
  }
  const base = (c.provider === "custom" ? (c.baseUrl ?? "") : providerInfo(c.provider).base).replace(/\/+$/, "");
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (c.apiKey.trim()) headers.authorization = `Bearer ${c.apiKey.trim()}`;
  return {
    url: `${base}/chat/completions`,
    init: {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        stream,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    },
  };
}

/** Text of one SSE `data:` payload (Anthropic or OpenAI-compatible), "" when it carries none. Exported for tests. */
export function sseText(provider: ByokProvider, data: string): string {
  if (!data || data === "[DONE]") return "";
  try {
    const j = JSON.parse(data) as Record<string, unknown>;
    if (provider === "anthropic") {
      const d = j.delta as { type?: string; text?: string } | undefined;
      return j.type === "content_block_delta" && d?.type === "text_delta" ? (d.text ?? "") : "";
    }
    const ch = (j.choices as { delta?: { content?: string } }[] | undefined)?.[0];
    return ch?.delta?.content ?? "";
  } catch {
    return "";
  }
}

async function readError(res: Response): Promise<string> {
  try {
    const j = (await res.json()) as { error?: { message?: string } | string; message?: string };
    if (typeof j.error === "string") return j.error;
    return j.error?.message || j.message || `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

/**
 * One completion with the user's own key. Streams when `onChunk` is given (it receives the accumulated text).
 * Throws ByokError: "network" covers CORS refusals, offline and a wrong base URL (the browser can't tell them apart).
 */
export async function byokComplete(c: ByokConfig, system: string, user: string, opts: { maxTokens?: number; onChunk?: (acc: string) => void; signal?: AbortSignal } = {}): Promise<string> {
  const stream = Boolean(opts.onChunk);
  const { url, init } = byokRequest(c, system, user, opts.maxTokens ?? 2000, stream);
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: opts.signal });
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw e;
    throw new ByokError("network", "network");
  }
  if (!res.ok) {
    const msg = await readError(res);
    throw new ByokError(res.status === 401 || res.status === 403 ? "auth" : "http", msg);
  }
  if (!stream || !res.body) {
    const j = (await res.json()) as Record<string, unknown>;
    const text =
      c.provider === "anthropic"
        ? ((j.content as { type: string; text?: string }[] | undefined) ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("")
        : ((j.choices as { message?: { content?: string } }[] | undefined)?.[0]?.message?.content ?? "");
    if (!text.trim()) throw new ByokError("empty", "empty");
    return text.trim();
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let acc = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith("data:")) continue;
      const t = sseText(c.provider, line.slice(5).trim());
      if (t) {
        acc += t;
        opts.onChunk?.(acc);
      }
    }
  }
  if (!acc.trim()) throw new ByokError("empty", "empty");
  return acc;
}

/** Short test call for the settings dialog. */
export async function byokTest(c: ByokConfig): Promise<string> {
  return byokComplete(c, "Reply with exactly: OK", "ping", { maxTokens: 16 });
}
