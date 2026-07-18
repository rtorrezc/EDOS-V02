create table if not exists public.decisions (
 id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade, title text not null, context text,
 decision text not null, next_step text, source text not null default 'manual' check (source in ('manual','gps')),
 created_at timestamptz not null default now()
);
create table if not exists public.missions (
 id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade, title text not null, description text not null default '',
 completion_criteria text, status text not null default 'pending' check (status in ('pending','in_progress','done')),
 priority integer not null default 1, created_at timestamptz not null default now(), completed_at timestamptz
);
create table if not exists public.ai_usage (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 project_id uuid references public.projects(id) on delete set null, model text not null,
 input_tokens integer not null default 0, output_tokens integer not null default 0, total_tokens integer not null default 0,
 created_at timestamptz not null default now()
);
alter table public.decisions enable row level security;
alter table public.missions enable row level security;
alter table public.ai_usage enable row level security;
drop policy if exists "Users manage own decisions" on public.decisions;
create policy "Users manage own decisions" on public.decisions for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
drop policy if exists "Users manage own missions" on public.missions;
create policy "Users manage own missions" on public.missions for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
drop policy if exists "Users view own ai usage" on public.ai_usage;
create policy "Users view own ai usage" on public.ai_usage for select using (auth.uid()=user_id);
drop policy if exists "Users create own ai usage" on public.ai_usage;
create policy "Users create own ai usage" on public.ai_usage for insert with check (auth.uid()=user_id);
create index if not exists decisions_project_idx on public.decisions(project_id,created_at desc);
create index if not exists missions_project_idx on public.missions(project_id,priority);
create index if not exists ai_usage_user_idx on public.ai_usage(user_id,created_at desc);
