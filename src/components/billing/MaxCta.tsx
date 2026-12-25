"use client";

import { Crown, ExternalLink, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { MeResponse } from "@/lib/db";
import { lhref } from "@/lib/i18n";
import { track } from "@/lib/track";
import { useLocale } from "@/components/site/LocaleProvider";
import { Spinner, cx } from "@/components/studio/ui";

type Plan = "monthly" | "yearly";

const COPY = {
  tr: {
    loginBuy: "Giriş yap ve Max'a geç",
    monthly: "Max'a geç — $59/ay",
    yearly: "Yıllık — $590 (2 ay bedava)",
    fromPro: "Pro'dan Max'a geç (aboneliği yönet)",
    after: "Ödemeden sonra takımın 3 koltukla açılır; Hesabım → Takım'dan 2 kişiyi davet edersin.",
    failed: "Ödeme sayfası açılamadı.",
  },
  en: {
    loginBuy: "Sign in and go Max",
    monthly: "Go Max — $59/mo",
    yearly: "Yearly — $590 (2 months free)",
    fromPro: "Switch from Pro to Max (manage subscription)",
    after: "After payment your team opens with 3 seats; invite 2 people from Account → Team.",
    failed: "Could not open the checkout.",
  },
} as const;

/**
 * Monster Max call-to-action. While checkout is closed it renders `fallback` (the "hear when Max opens" mail link);
 * once open it starts a Max checkout (monthly / yearly). The server turns a live Max subscription into an active
 * 3-seat team (migration 0028).
 */
export function MaxCta({ next = "/pricing", fallback }: { next?: string; fallback: React.ReactNode }) {
  const locale = useLocale();
  const c = COPY[locale];
  const [me, setMe] = useState<MeResponse | null | undefined>(undefined);
  const [busy, setBusy] = useState<Plan | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setMe(j as MeResponse | null))
      .catch(() => setMe(null));
  }, []);

  const canBuy = Boolean(me?.billing) && me?.checkout !== false;
  if (me === undefined || !canBuy) return <>{fallback}</>;

  const base = "h-11 w-full px-5 rounded-xl text-[13px] font-bold flex items-center justify-center gap-2 transition";

  if (!me?.user) {
    return (
      <Link href={`${lhref("/login", locale)}?next=${encodeURIComponent(next)}`} className={cx(base, "bg-violet-400 text-black hover:bg-violet-300")}>
        <Crown className="w-4 h-4" aria-hidden /> {c.loginBuy}
      </Link>
    );
  }

  if (me.plan === "pro") {
    return (
      <a href="/api/billing/portal" className={cx(base, "bg-ink-950 border border-violet/50 text-violet-200 hover:bg-ink-900")}>
        <Users className="w-4 h-4" aria-hidden /> {c.fromPro}
      </a>
    );
  }

  const checkout = async (plan: Plan) => {
    setBusy(plan);
    setErr(null);
    try {
      const r = await fetch("/api/billing/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan, tier: "max" }) });
      const j = (await r.json().catch(() => ({}))) as { url?: string; error?: string; code?: string | null };
      if (!r.ok || !j.url) throw new Error(j.error || c.failed);
      track("begin_checkout", { plan, tier: "max", value: plan === "yearly" ? 590 : 59, currency: "USD", coupon: j.code ?? undefined });
      window.location.assign(j.url);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(null);
    }
  };

  return (
    <div className="space-y-2" data-pm="max-buy">
      <button type="button" disabled={busy !== null} onClick={() => void checkout("monthly")} className={cx(base, "bg-violet-400 text-black hover:bg-violet-300 disabled:opacity-60")}>
        {busy === "monthly" ? <Spinner className="w-4 h-4" /> : <Crown className="w-4 h-4" aria-hidden />} {c.monthly}
      </button>
      <button type="button" disabled={busy !== null} onClick={() => void checkout("yearly")} className={cx(base, "bg-ink-950 border border-violet/50 text-violet-200 hover:bg-ink-900 disabled:opacity-60")}>
        {busy === "yearly" ? <Spinner className="w-4 h-4" /> : <ExternalLink className="w-4 h-4" aria-hidden />} {c.yearly}
      </button>
      <p className="text-[11px] text-zinc-500 text-center">{c.after}</p>
      {err && <p className="text-[12px] text-red-300">{err}</p>}
    </div>
  );
}
