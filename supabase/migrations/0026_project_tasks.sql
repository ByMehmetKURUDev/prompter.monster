-- Prompter.Monster — 0026: Proje görev durumları (Proje alanı → Plan ve Ajan hattı).
-- Planın görevleri motordan gelir (her seferinde aynı); burada yalnız her görevin durumu ve kısa notu saklanır.
-- Kullanıcı Studio'da işaretler, kendi ajanı MCP (update_task_status) ile bildirir. Kod ya da dosya içeriği
-- saklanmaz. Supabase SQL Editor'da çalıştırın (0025'ten sonra). Tekrar çalıştırılabilir (idempotent).
-- Geri almak için: drop table if exists public.project_tasks;

create table if not exists public.project_tasks (
  project_id  uuid not null references public.projects(id) on delete cascade,
  owner_id    uuid not null references public.profiles(id) on delete cascade,
  task_id     text not null check (char_length(task_id) between 1 and 80),
  status      text not null default 'todo' check (status in ('todo','doing','done','blocked')),
  note        text check (note is null or char_length(note) <= 500),
  updated_by  text not null default 'user' check (updated_by in ('user','agent')),
  updated_at  timestamptz not null default now(),
  primary key (project_id, task_id)
);
create index if not exists project_tasks_owner_idx on public.project_tasks(owner_id, updated_at desc);

alter table public.project_tasks enable row level security;

drop policy if exists "own project tasks" on public.project_tasks;
create policy "own project tasks" on public.project_tasks for all
  using (auth.uid() = owner_id)
  with check (
    auth.uid() = owner_id
    and exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  );
