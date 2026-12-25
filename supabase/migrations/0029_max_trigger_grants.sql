-- 0029 — 0028'deki tetikleyici fonksiyonunu API'den çağrılamaz yap (Supabase güvenlik uyarısı).
-- Tetikleyici çalışmaya devam eder; yetki yalnızca doğrudan RPC çağrısını kapatır. Tekrar çalıştırılabilir.
revoke all on function public.teams_sync_max_after_insert() from public, anon, authenticated;
