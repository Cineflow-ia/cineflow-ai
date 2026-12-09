create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Nouveau projet',
  mode text not null check (mode in ('film', 'prompt')),
  status text not null default 'draft' check (status in ('draft', 'uploaded', 'analyzing', 'queued', 'processing', 'completed', 'failed')),
  source_type text check (source_type in ('upload', 'direct_url', 'social_link')),
  source_url text,
  source_blob_path text,
  instructions text,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_created_idx on public.projects(user_id, created_at desc);

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('source_video', 'character_reference', 'rendered_video', 'thumbnail', 'audio')),
  storage_provider text not null check (storage_provider in ('vercel_blob', 'supabase_storage')),
  storage_path text not null,
  mime_type text,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  duration_seconds numeric,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(storage_provider, storage_path)
);

create index if not exists assets_project_idx on public.assets(project_id, created_at);

alter table public.projects enable row level security;
alter table public.assets enable row level security;

create policy "Users can read their own projects"
  on public.projects for select to authenticated
  using (auth.uid() = user_id);

create policy "Users can create their own projects"
  on public.projects for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own projects"
  on public.projects for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own projects"
  on public.projects for delete to authenticated
  using (auth.uid() = user_id);

create policy "Users can read their own assets"
  on public.assets for select to authenticated
  using (auth.uid() = user_id);

create policy "Users can create assets for their own projects"
  on public.assets for insert to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.projects
      where projects.id = assets.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can update their own assets"
  on public.assets for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own assets"
  on public.assets for delete to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.assets to authenticated;
