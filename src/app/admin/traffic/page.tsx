import { getAdmin } from "@/lib/admin";
import { isMissingFunction } from "@/lib/share";
import { Bars, PageTitle, Panel, Stat, Table, fmtNum } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

type Row = { day: string; kind: "pv" | "entry" | "ev" | "lang"; key: string; n: number };

const DAYS = [7, 30, 90, 365];
const EVENT_LABELS: Record<string, string> = {
  generate: "Prompt üretti",
  quick_start: "Tip hızlı başlangıcı",
  template_open: "Şablon açtı",
  project_space: "Proje alanını açtı",
  byok_connect: "Kendi AI anahtarını bağladı",
  share: "Paylaşım bağlantısı",
  sign_up: "Kayıt",
  login: "Giriş",
  begin_checkout: "Ödemeye başladı",
  purchase: "Satın aldı",
  pro_interest: "Pro ilgisi",
  view_pricing: "Fiyat sayfası",
};

type Props = { searchParams: Promise<{ days?: string }> };

const sumBy = (rows: Row[], kind: Row["kind"]) => {
  const m = new Map<string, number>();
  for (const r of rows) if (r.kind === kind) m.set(r.key, (m.get(r.key) ?? 0) + r.n);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};

/** Admin → Trafik (0027): cookieless page views, visits by source and Studio events — daily totals only, no visitor data. */
export default async function AdminTraffic({ searchParams }: Props) {
  const { days = "30" } = await searchParams;
  const d = DAYS.includes(Number(days)) ? Number(days) : 30;
  const admin = (await getAdmin())!;
  const res = await admin.supabase.rpc("admin_site_stats", { p_days: d });
  const missing = isMissingFunction(res.error?.message);
  const err = missing ? null : (res.error?.message ?? null);
  const rows = ((res.data ?? []) as Row[]).map((r) => ({ ...r, day: String(r.day).slice(0, 10), n: Number(r.n) }));

  const dayList: string[] = [];
  const end = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Istanbul" }));
  for (let i = d - 1; i >= 0; i--) {
    const x = new Date(end);
    x.setDate(end.getDate() - i);
    dayList.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`);
  }
  const perDay = (kind: Row["kind"], key?: string) => dayList.map((day) => rows.filter((r) => r.day === day && r.kind === kind && (!key || r.key === key)).reduce((a, r) => a + r.n, 0));
  const pv = perDay("pv");
  const visits = perDay("entry");
  const gens = perDay("ev", "generate");
  const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const pages = sumBy(rows, "pv");
  const sources = sumBy(rows, "entry");
  const events = sumBy(rows, "ev");
  const langs = sumBy(rows, "lang");
  const studioVisits = pages.filter(([p]) => p === "/studio" || p === "/en/studio").reduce((a, [, n]) => a + n, 0);
  const pct = (n: number, base: number) => (base ? `%${Math.round((n / base) * 100)}` : "—");

  return (
    <>
      <PageTitle
        title="Trafik"
        subtitle="Çerezsiz ölçüm: ziyaretçinin cihazına hiçbir şey yazılmaz, IP ya da kimlik saklanmaz; yalnız gün bazında toplam sayılar. Botlar, 'Do Not Track' ve GPC açık olanlar sayılmaz. Ziyaret = siteye dışarıdan ilk giriş (yaklaşık)."
        actions={
          <form className="flex gap-2" action="/admin/traffic">
            <select name="days" defaultValue={String(d)} aria-label="Dönem" className="h-9 px-2 rounded-lg bg-ink-900 border border-ink-600 text-[13px]">
              {DAYS.map((n) => (
                <option key={n} value={n}>
                  Son {n} gün
                </option>
              ))}
            </select>
            <button className="h-9 px-3 rounded-lg bg-ink-800 border border-ink-600 text-[13px] hover:border-ink-400">Göster</button>
          </form>
        }
      />
      {missing && (
        <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[13px] text-amber-200">
          Migration 0027 henüz uygulanmamış (supabase/migrations/0027_site_stats.sql) — Supabase SQL Editor&apos;da çalıştırınca sayım başlar.
        </div>
      )}
      {err && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-[13px] text-red-300">{err}</div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Ziyaret" value={fmtNum(total(visits))} hint={`son ${d} gün`} />
        <Stat label="Sayfa görüntüleme" value={fmtNum(total(pv))} hint={total(visits) ? `ziyaret başına ${(total(pv) / total(visits)).toFixed(1)}` : undefined} />
        <Stat label="Studio açılışı" value={fmtNum(studioVisits)} hint={`ziyaretlerin ${pct(studioVisits, total(visits))}`} />
        <Stat label="Prompt üretimi" value={fmtNum(total(gens))} hint={`Studio açılışlarının ${pct(total(gens), studioVisits)}`} tone="lime" />
      </div>

      <div className="mt-6">
        <Panel title="Günlük: ziyaret (gri), sayfa görüntüleme (mor), üretim (yeşil)">
          <Bars series={[visits, pv, gens]} labels={dayList.map((x) => x.slice(5))} colors={["#71717a", "#8B5CF6", "#A3FF12"]} />
        </Panel>
      </div>

      <div className="mt-6 grid lg:grid-cols-2 gap-6">
        <Panel title="Nereden geldiler">
          {sources.length === 0 ? (
            <p className="text-[13px] text-zinc-500">Henüz veri yok.</p>
          ) : (
            <Table head={["Kaynak", "Ziyaret", "Pay"]}>
              {sources.slice(0, 25).map(([k, n]) => (
                <tr key={k}>
                  <td className="px-4 py-2">{k === "direct" ? "doğrudan / bilinmiyor" : k}</td>
                  <td className="px-4 py-2 tabular-nums">{fmtNum(n)}</td>
                  <td className="px-4 py-2 tabular-nums text-zinc-400">{pct(n, total(visits))}</td>
                </tr>
              ))}
            </Table>
          )}
          {langs.length > 0 && <p className="mt-3 text-[12px] text-zinc-500">Dil: {langs.map(([k, n]) => `${k.toUpperCase()} ${pct(n, total(visits))}`).join(" · ")}</p>}
        </Panel>
        <Panel title="Studio olayları">
          {events.length === 0 ? (
            <p className="text-[13px] text-zinc-500">Henüz veri yok.</p>
          ) : (
            <Table head={["Olay", "Sayı"]}>
              {events.map(([k, n]) => (
                <tr key={k}>
                  <td className="px-4 py-2">{EVENT_LABELS[k] ?? k}</td>
                  <td className="px-4 py-2 tabular-nums">{fmtNum(n)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Panel>
      </div>

      <div className="mt-6">
        <Panel title="En çok görüntülenen sayfalar">
          {pages.length === 0 ? (
            <p className="text-[13px] text-zinc-500">Henüz veri yok.</p>
          ) : (
            <Table head={["Sayfa", "Görüntüleme", "Pay"]}>
              {pages.slice(0, 40).map(([k, n]) => (
                <tr key={k}>
                  <td className="px-4 py-2 font-mono text-[12px]">{k}</td>
                  <td className="px-4 py-2 tabular-nums">{fmtNum(n)}</td>
                  <td className="px-4 py-2 tabular-nums text-zinc-400">{pct(n, total(pv))}</td>
                </tr>
              ))}
            </Table>
          )}
        </Panel>
      </div>
    </>
  );
}
