begin;

-- Additive CMS foundation. Do not run until its target names and policies have
-- been compared with the current Supabase project schema.
do $$
begin
  if exists (
    select 1 from pg_tables
    where schemaname = 'public'
      and tablename = any (
        array['site_news', 'site_programs', 'site_settings']
      )
  ) then
    raise exception 'CMS migration stopped because one or more target tables already exist; inspect the remote schema first';
  end if;
end;
$$;

-- News
create table if not exists public.site_news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null
    check (length(btrim(title)) between 3 and 180),
  category text not null default 'Berita'
    check (length(btrim(category)) between 2 and 80),
  excerpt text not null default ''
    check (length(excerpt) <= 500),
  body text not null default '',
  image_url text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'draft') = (published_at is null))
);

-- Programs
create table if not exists public.site_programs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null
    check (length(btrim(title)) between 3 and 180),
  summary text not null default ''
    check (length(summary) <= 500),
  body text not null default '',
  image_url text,
  sort_order integer not null default 0,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'draft') = (published_at is null))
);

-- Public site settings
create table if not exists public.site_settings (
  key text primary key
    check (key in ('profile', 'contact', 'zakat')),
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists site_news_publication_idx
  on public.site_news (status, published_at desc);

create index if not exists site_programs_publication_order_idx
  on public.site_programs (status, sort_order, published_at desc);

-- Enable RLS
alter table public.site_news enable row level security;
alter table public.site_programs enable row level security;
alter table public.site_settings enable row level security;

-- Table privileges
revoke all on public.site_news, public.site_programs, public.site_settings
  from public, anon, authenticated;

grant select on public.site_news, public.site_programs
  to anon, authenticated;

grant insert, update, delete
  on public.site_news, public.site_programs, public.site_settings
  to authenticated;

grant select on public.site_settings
  to anon, authenticated;

-- RLS policies
do $$
begin
  -- NEWS: public can only read published news.
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_news'
      and policyname = 'site_news_public_published_read'
  ) then
    create policy site_news_public_published_read
      on public.site_news
      for select
      to anon, authenticated
      using (status = 'published');
  end if;

  -- NEWS: Admin can manage all news, including drafts and archived content.
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_news'
      and policyname = 'site_news_admin_manage'
  ) then
    create policy site_news_admin_manage
      on public.site_news
      for all
      to authenticated
      using ((select public.is_admin()))
      with check ((select public.is_admin()));
  end if;

  -- PROGRAMS: public can only read published programs.
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_programs'
      and policyname = 'site_programs_public_published_read'
  ) then
    create policy site_programs_public_published_read
      on public.site_programs
      for select
      to anon, authenticated
      using (status = 'published');
  end if;

  -- PROGRAMS: Admin can manage all programs.
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_programs'
      and policyname = 'site_programs_admin_manage'
  ) then
    create policy site_programs_admin_manage
      on public.site_programs
      for all
      to authenticated
      using ((select public.is_admin()))
      with check ((select public.is_admin()));
  end if;

  -- SETTINGS: public can read the approved public setting keys.
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_settings'
      and policyname = 'site_settings_public_safe_read'
  ) then
    create policy site_settings_public_safe_read
      on public.site_settings
      for select
      to anon, authenticated
      using (key in ('profile', 'contact', 'zakat'));
  end if;

  -- SETTINGS: Admin can manage site settings.
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_settings'
      and policyname = 'site_settings_admin_manage'
  ) then
    create policy site_settings_admin_manage
      on public.site_settings
      for all
      to authenticated
      using ((select public.is_admin()))
      with check ((select public.is_admin()));
  end if;
end;
$$;

commit;