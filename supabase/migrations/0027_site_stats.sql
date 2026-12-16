-- Prompter.Monster — 0027: Çerezsiz site ölçümü (Yönetim → Trafik).
-- Ziyaretçiye hiçbir şey yazılmaz (çerez, localStorage yok); IP ya da kimlik saklanmaz. Yalnız gün bazında toplam sayılar:
--   kind 'pv'    → sayfa görüntüleme, key = sayfa yolu (kimlik içeren yollar /u/*, /p/* olarak toplanır)
--   kind 'entry' → siteye dışarıdan giriş (ziyaret yaklaşığı), key = gelinen site ya da 'direct'
--   kind 'ev'    → Studio olayları (generate, template_open, project_space, byok_connect, ...)
--   kind 'lang'  → tr / en
-- Supabase SQL Editor'da çalıştırın (0026'dan sonra). Tekrar çalıştırılabilir (idempotent).
-- Geri almak için: drop function if exists public.bump_site_stat(text, text); drop function if exists public.admin_site_stats(integer); drop table if exists public.site_stats;

create table if not exists public.site_stats (
  day   date not null default (now() at time zone 'Europe/Istanbul')::date,
  kind  text not null check (kind in ('pv','entry','ev','lang')),
  key   text not null check (char_length(key) between 1 and 120),
  n     integer not null default 0,
  primary key (day, kind, key)
);
alter table public.site_stats enable row level security;
drop policy if exists "admin site stats" on public.site_stats;
create policy "admin site stats" on public.site_stats for select using (public.is_admin());

-- Yalnız sunucu (service role) çağırır: /api/m.
create or replace function public.bump_site_stat(p_kind text, p_key text)
returns void language sql security definer set search_path = public as $$
  insert into public.site_stats (day, kind, key, n)
  values ((now() at time zone 'Europe/Istanbul')::date, p_kind, left(p_key, 120), 1)
  on conflict (day, kind, key) do update set n = site_stats.n + 1;
$$;
revoke all on function public.bump_site_stat(text, text) from public, anon, authenticated;
grant execute on function public.bump_site_stat(text, text) to service_role;

create or replace function public.admin_site_stats(p_days integer default 30)
returns table (day date, kind text, key text, n integer)
language sql stable security definer set search_path = public as $$
  select s.day, s.kind, s.key, s.n from public.site_stats s
  where public.is_admin()
    and s.day >= (now() at time zone 'Europe/Istanbul')::date - (greatest(least(coalesce(p_days, 30), 3650), 1) - 1)
  order by s.day;
$$;
revoke all on function public.admin_site_stats(integer) from public, anon;
grant execute on function public.admin_site_stats(integer) to authenticated;
