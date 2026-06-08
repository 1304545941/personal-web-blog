create extension if not exists "pgcrypto";

create table if not exists public.blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  summary text not null check (char_length(summary) between 2 and 500),
  content text not null,
  tags text[] not null default '{}',
  cover_image text,
  visible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.files (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  storage_path text not null unique,
  category text not null,
  mime_type text,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  visible boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  key text primary key,
  site_title text not null,
  bio text not null,
  social_links jsonb not null default '{}',
  theme jsonb not null default '{}'
);

create index if not exists blogs_visible_created_idx on public.blogs (visible, created_at desc);
create index if not exists files_visible_created_idx on public.files (visible, created_at desc);

alter table public.blogs enable row level security;
alter table public.files enable row level security;
alter table public.settings enable row level security;

drop policy if exists "Public reads visible blogs" on public.blogs;
create policy "Public reads visible blogs" on public.blogs for select using (visible = true);

drop policy if exists "Public reads visible file metadata" on public.files;
create policy "Public reads visible file metadata" on public.files for select using (visible = true);

drop policy if exists "Public reads site settings" on public.settings;
create policy "Public reads site settings" on public.settings for select using (key = 'site');

insert into public.settings (key, site_title, bio)
values ('site', 'Northstar Notes', '记录技术、设计与清晰思考。这里是我的长期数字工作台。')
on conflict (key) do nothing;

insert into storage.buckets (id, name, public, file_size_limit)
values ('site-files', 'site-files', false, 26214400)
on conflict (id) do update set public = false, file_size_limit = 26214400;

-- No client Storage policies are created. Uploads, deletes, and signed URLs
-- run through authorized server routes using the service role.
