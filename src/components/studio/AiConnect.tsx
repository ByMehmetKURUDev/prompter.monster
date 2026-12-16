"use client";

import { Bot, Check, KeyRound, Loader2, ShieldCheck, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { PROVIDERS, byokTest, ByokError, loadByok, providerInfo, saveByok, type ByokConfig, type ByokProvider } from "@/lib/byok";
import { lhref } from "@/lib/i18n";

/**
 * "AI bağlantısı": the three ways the AI buttons can work (toolset model, 16 Dec 2026).
 *  1. Your own key: stays in this browser, calls go straight to the provider, no credits.
 *  2. Your own agent: Claude Code / Cursor / ChatGPT use our MCP server or API and do the AI work themselves.
 *  3. Our AI: credits; open only when the site has its provider key.
 */
const COPY = {
  tr: {
    title: "AI bağlantısı",
    intro: "Prompt üretimi her zaman ücretsiz ve AI'sız çalışır. Güçlendir, stack önerisi ve iyileştir için üç yol var:",
    ownTitle: "1. Kendi anahtarın",
    ownBody: "Anahtar yalnızca bu tarayıcıda saklanır. İstekler tarayıcından doğrudan sağlayıcıya gider; sunucumuza uğramaz, kredi düşmez. Ücreti sağlayıcın keser.",
    provider: "Sağlayıcı",
    key: "API anahtarı",
    keyOptional: "API anahtarı (gerekmiyorsa boş bırak)",
    getKey: "Anahtar al",
    model: "Model",
    baseUrl: "Adres (OpenAI uyumlu)",
    customNote: "Ollama için tarayıcı erişimine izin ver: OLLAMA_ORIGINS ayarına bu sitenin adresini ekle.",
    openaiNote: "OpenAI ve Gemini modellerini OpenRouter üzerinden kullanabilirsin.",
    test: "Bağlantıyı dene",
    testing: "Deneniyor…",
    testOk: "Bağlantı çalışıyor.",
    save: "Kaydet ve aç",
    remove: "Anahtarı bu tarayıcıdan sil",
    saved: "Kendi anahtarın bağlı",
    netErr: "Tarayıcıdan sağlayıcıya ulaşılamadı (adres, bağlantı ya da tarayıcı erişimi).",
    authErr: "Sağlayıcı anahtarı kabul etmedi.",
    agentTitle: "2. Kendi ajanın",
    agentBody: "Claude Code, Cursor ya da ChatGPT'yi MCP sunucumuza bağla: ajanın projenin planını ve görev promptlarını buradan alır, işi kendi AI'ıyla yapar. Bize maliyeti yok, sana kredi düşmez.",
    agentCta: "Kurulum rehberi",
    oursTitle: "3. Bizim AI'mız",
    oursOn: "Açık. Her çağrı planındaki AI kredisinden düşer.",
    oursOff: "Yakında. Açıldığında küçük bir deneme kotası ve kredili kullanım olacak.",
    close: "Kapat",
  },
  en: {
    title: "AI connection",
    intro: "Prompt generation is always free and works without AI. Enhance, stack suggestions and Refine can work three ways:",
    ownTitle: "1. Your own key",
    ownBody: "The key is stored only in this browser. Requests go straight from your browser to the provider; they never touch our servers and spend no credits. Your provider bills you.",
    provider: "Provider",
    key: "API key",
    keyOptional: "API key (leave empty if not needed)",
    getKey: "Get a key",
    model: "Model",
    baseUrl: "Address (OpenAI-compatible)",
    customNote: "For Ollama, allow browser access: add this site's address to OLLAMA_ORIGINS.",
    openaiNote: "You can use OpenAI and Gemini models through OpenRouter.",
    test: "Test the connection",
    testing: "Testing…",
    testOk: "The connection works.",
    save: "Save and turn on",
    remove: "Remove the key from this browser",
    saved: "Your own key is connected",
    netErr: "Couldn't reach the provider from the browser (address, connection or browser access).",
    authErr: "The provider rejected the key.",
    agentTitle: "2. Your own agent",
    agentBody: "Connect Claude Code, Cursor or ChatGPT to our MCP server: your agent takes the project plan and task prompts from here and does the work with its own AI. No cost to us, no credits for you.",
    agentCta: "Setup guide",
    oursTitle: "3. Our AI",
    oursOn: "On. Every call uses AI credits from your plan.",
    oursOff: "Coming soon, with a small free trial and credit-based use.",
    close: "Close",
  },
};

export default function AiConnect({ locale, serverAi, onClose, onChange }: { locale: "tr" | "en"; serverAi: boolean; onClose: () => void; onChange: (on: boolean) => void }) {
  const c = COPY[locale];
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const existing = loadByok();
  const [provider, setProvider] = useState<ByokProvider>(existing?.provider ?? "anthropic");
  const [apiKey, setApiKey] = useState(existing?.apiKey ?? "");
  const [model, setModel] = useState(existing?.model ?? "");
  const [baseUrl, setBaseUrl] = useState(existing?.baseUrl ?? providerInfo("custom").base);
  const [status, setStatus] = useState<{ kind: "idle" | "testing" | "ok" | "err"; msg?: string }>({ kind: "idle" });
  const info = providerInfo(provider);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLElement>("select, input, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [onClose]);

  const config = (): ByokConfig => ({ provider, apiKey: apiKey.trim(), model: model.trim() || info.model, ...(provider === "custom" ? { baseUrl: baseUrl.trim() } : {}) });
  const ready = (!info.keyRequired || apiKey.trim().length > 8) && (provider !== "custom" || /^https?:\/\/\S+$/i.test(baseUrl.trim()));

  const test = async () => {
    setStatus({ kind: "testing" });
    try {
      await byokTest(config());
      setStatus({ kind: "ok", msg: c.testOk });
    } catch (e) {
      const msg = e instanceof ByokError ? (e.kind === "network" ? c.netErr : e.kind === "auth" ? `${c.authErr} ${e.message}` : e.message) : String(e);
      setStatus({ kind: "err", msg });
    }
  };

  const save = () => {
    saveByok(config());
    onChange(true);
    onClose();
  };
  const remove = () => {
    saveByok(null);
    setApiKey("");
    onChange(false);
    setStatus({ kind: "idle" });
  };

  const input = "w-full h-10 px-3 rounded-lg bg-ink-950 border border-ink-600 text-[13px] text-zinc-100 focus:border-lime outline-none";
  return (
    <div className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm grid place-items-center p-3" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} data-pm="ai-connect" className="w-full max-w-[560px] max-h-[92vh] overflow-y-auto rounded-2xl bg-ink-900 border border-ink-600 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-600">
          <h2 id={titleId} className="text-[16px] font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-lime" aria-hidden /> {c.title}
          </h2>
          <button type="button" onClick={onClose} aria-label={c.close} className="w-8 h-8 rounded-lg bg-ink-800 border border-ink-600 grid place-items-center">
            <X className="w-4 h-4" aria-hidden />
          </button>
        </div>
        <div className="px-5 py-4 space-y-5 text-[13px]">
          <p className="text-zinc-400">{c.intro}</p>

          <section className="rounded-xl border border-ink-600 bg-ink-800/60 p-4 space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-lime" aria-hidden /> {c.ownTitle}
              {existing && (
                <span className="ml-auto text-[11px] text-lime flex items-center gap-1">
                  <Check className="w-3 h-3" aria-hidden /> {c.saved}
                </span>
              )}
            </h3>
            <p className="text-[12px] text-zinc-400 flex gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-zinc-500" aria-hidden /> {c.ownBody}
            </p>
            <label className="block">
              <span className="text-[11px] text-zinc-500">{c.provider}</span>
              <select
                className={input}
                value={provider}
                onChange={(e) => {
                  setProvider(e.target.value as ByokProvider);
                  setModel("");
                  setStatus({ kind: "idle" });
                }}
              >
                {PROVIDERS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id === "custom" && locale === "en" ? "OpenAI-compatible (Ollama, LM Studio…)" : p.label}
                  </option>
                ))}
              </select>
            </label>
            {provider === "custom" && (
              <label className="block">
                <span className="text-[11px] text-zinc-500">{c.baseUrl}</span>
                <input className={input} value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="http://localhost:11434/v1" spellCheck={false} />
                <span className="text-[11px] text-zinc-500">{c.customNote}</span>
              </label>
            )}
            <label className="block">
              <span className="text-[11px] text-zinc-500 flex justify-between gap-2">
                <span>{info.keyRequired ? c.key : c.keyOptional}</span>
                {info.keyRequired && (
                  <a href={info.keyUrl} target="_blank" rel="noopener noreferrer" className="text-lime hover:underline">
                    {c.getKey} ↗
                  </a>
                )}
              </span>
              <input className={input} type="password" autoComplete="off" spellCheck={false} value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-…" />
            </label>
            <label className="block">
              <span className="text-[11px] text-zinc-500">{c.model}</span>
              <input className={input} value={model} onChange={(e) => setModel(e.target.value)} placeholder={info.model} spellCheck={false} />
            </label>
            {provider === "openrouter" && <p className="text-[11px] text-zinc-500">{c.openaiNote}</p>}
            {status.kind !== "idle" && (
              <p role="status" className={status.kind === "err" ? "text-[12px] text-rose-400" : status.kind === "ok" ? "text-[12px] text-lime" : "text-[12px] text-zinc-400"}>
                {status.kind === "testing" ? c.testing : status.msg}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" disabled={!ready || status.kind === "testing"} onClick={test} className="h-9 px-3 rounded-lg bg-ink-800 border border-ink-600 text-[12px] font-semibold disabled:opacity-50 flex items-center gap-1.5">
                {status.kind === "testing" && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden />} {c.test}
              </button>
              <button type="button" disabled={!ready} onClick={save} className="h-9 px-3 rounded-lg bg-lime text-black text-[12px] font-bold disabled:opacity-50">
                {c.save}
              </button>
              {existing && (
                <button type="button" onClick={remove} className="h-9 px-3 rounded-lg text-[12px] text-zinc-400 hover:text-white">
                  {c.remove}
                </button>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-ink-600 p-4 space-y-2">
            <h3 className="font-semibold flex items-center gap-2">
              <Bot className="w-4 h-4 text-violet" aria-hidden /> {c.agentTitle}
            </h3>
            <p className="text-[12px] text-zinc-400">{c.agentBody}</p>
            <Link href={`${lhref("/developers", locale)}#agent`} className="inline-block text-[12px] font-semibold text-lime hover:underline">
              {c.agentCta} →
            </Link>
          </section>

          <section className="rounded-xl border border-ink-600 p-4 space-y-1">
            <h3 className="font-semibold">{c.oursTitle}</h3>
            <p className="text-[12px] text-zinc-400">{serverAi ? c.oursOn : c.oursOff}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
