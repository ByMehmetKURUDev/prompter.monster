-- 0028 — Monster Max satışı: abonelikte paket katmanı + Max aboneliği takımı otomatik aktifleştirir.
-- Supabase SQL Editor'da çalıştırın (0001–0027 uygulanmış olmalı). Tekrar çalıştırılabilir (idempotent). DROP yok.
--
-- Max = Pro'nun hepsi + 3 koltuklu takım (sahip + 2 üye, hepsine Pro). Takım altyapısı 0017'de var: takım 'active'
-- olunca her üyenin etkin planı Pro (effective_plan). Şimdiye kadar takımı yalnız admin aktifleştiriyordu.
-- Bu dosya:
--   1) subscriptions.tier ('pro' | 'max'), varsayılan 'pro' — eski satırlar Pro kalır.
--   2) teams.billing_ref: takımı ödeme aktifleştirdiyse 'lemonsqueezy'; NULL = admin yönetir (asla dokunulmaz).
--   3) sync_max_team(sahip): sahibin canlı bir Max aboneliği varsa takımını (yoksa oluşturup) 3 koltukla aktif yapar;
--      abonelik bitince yalnız ödemenin aktifleştirdiği takımı 'pending'e geri alır. Webhook çağırır.
--   4) Max sahibi takımı satın aldıktan SONRA kurarsa: teams insert tetikleyicisi aynı eşitlemeyi yapar.

alter table public.subscriptions add column if not exists tier text not null default 'pro';
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'subscriptions_tier_check') then
    alter table public.subscriptions add constraint subscriptions_tier_check check (tier in ('pro', 'max'));
  end if;
end $$;

alter table public.teams add column if not exists billing_ref text;

create or replace function public.sync_max_team(p_owner uuid)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_live boolean;
  v_team uuid;
  v_status text;
  v_billing text;
  v_name text;
begin
  if p_owner is null then return 'no_owner'; end if;
  v_live := exists (
    select 1 from public.subscriptions s
    where s.owner_id = p_owner and s.tier = 'max' and s.status in ('active', 'on_trial', 'past_due')
  );
  select t.id, t.status, t.billing_ref into v_team, v_status, v_billing from public.teams t where t.owner_id = p_owner
    order by t.created_at limit 1;

  if v_live then
    if v_team is null then
      -- Sahip başka bir takımın üyesiyse yeni takım kurulamaz (bir kişi tek takımda); sahibin kendi Pro'su yine geçerli.
      if exists (select 1 from public.team_members m where m.user_id = p_owner) then return 'owner_in_other_team'; end if;
      select left(coalesce(nullif(btrim(p.username), ''), 'Monster') || ' takımı', 60) into v_name from public.profiles p where p.id = p_owner;
      insert into public.teams (name, owner_id, seats, status, billing_ref, activated_at)
        values (coalesce(v_name, 'Monster takımı'), p_owner, 3, 'active', 'lemonsqueezy', now())
        returning id into v_team;
      insert into public.team_members (team_id, user_id, role) values (v_team, p_owner, 'owner')
        on conflict do nothing;
      return 'created';
    end if;
    -- Admin'in aktifleştirdiği (billing_ref NULL ve active) takıma dokunma.
    if v_status = 'active' and v_billing is null then return 'admin_managed'; end if;
    update public.teams
       set status = 'active', seats = 3, billing_ref = 'lemonsqueezy', activated_at = coalesce(activated_at, now()), updated_at = now()
     where id = v_team;
    return 'activated';
  end if;

  if v_team is not null and v_billing = 'lemonsqueezy' then
    update public.teams set status = 'pending', billing_ref = null, updated_at = now() where id = v_team;
    return 'deactivated';
  end if;
  return 'unchanged';
end $$;
revoke all on function public.sync_max_team(uuid) from public;
revoke all on function public.sync_max_team(uuid) from anon, authenticated;
grant execute on function public.sync_max_team(uuid) to service_role;

create or replace function public.teams_sync_max_after_insert()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.billing_ref is null and exists (
    select 1 from public.subscriptions s
    where s.owner_id = new.owner_id and s.tier = 'max' and s.status in ('active', 'on_trial', 'past_due')
  ) then
    update public.teams
       set status = 'active', seats = 3, billing_ref = 'lemonsqueezy', activated_at = now(), updated_at = now()
     where id = new.id;
  end if;
  return null;
end $$;

drop trigger if exists teams_sync_max on public.teams;
create trigger teams_sync_max after insert on public.teams
  for each row execute procedure public.teams_sync_max_after_insert();
