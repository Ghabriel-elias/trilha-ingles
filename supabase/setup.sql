-- Trilha de Inglês: one row per person (progress + notes).
-- Run once in Supabase → SQL Editor. Intentionally open (no real auth): data is only study progress.
create table if not exists public.progress (
  id text primary key,
  name text not null,
  pass_hash text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

drop policy if exists "read progress" on public.progress;
drop policy if exists "create progress" on public.progress;
drop policy if exists "update progress" on public.progress;
create policy "read progress" on public.progress for select to anon using (true);
create policy "create progress" on public.progress for insert to anon with check (true);
create policy "update progress" on public.progress for update to anon using (true) with check (true);

-- Projects created without "Grant API access to new tables automatically" need this.
grant select, insert, update on public.progress to anon;
