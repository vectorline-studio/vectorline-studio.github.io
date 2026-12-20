-- =========================================================================
-- VectorLine Studio — Complete Supabase PostgreSQL Schema, RLS & Storage
-- Run this entire script inside Supabase Dashboard → SQL Editor → New Query
-- =========================================================================

-- Enable UUID helper
create extension if not exists "pgcrypto";

-- -------------------------------------------------------------------------
-- 1. TABLE: studio_settings (Single-row JSONB store for VectorLine Studio)
-- -------------------------------------------------------------------------
create table if not exists public.studio_settings (
  id text primary key default 'main',
  brand_name jsonb not null default '{"fa":"استودیو وکتورلاین","en":"VectorLine Studio"}'::jsonb,
  brand_subtitle jsonb not null default '{"fa":"استودیوی مهندسی و خلاقیت","en":"Engineering & Creative Studio"}'::jsonb,
  tagline jsonb not null default '{"fa":"از طراحی مدار و کد تا روایت بصری برند شما","en":"From Circuit & Code to Your Brand Visual Story"}'::jsonb,
  hero_title_html jsonb not null default '{"fa":"از طراحی <span class=''grad-text''>مدار و کد</span> تا روایت بصری برند شما","en":"From <span class=''grad-text''>Circuit &amp; Code</span> to Your Brand’s Visual Story"}'::jsonb,
  hero_lead jsonb not null default '{}'::jsonb,
  show_testimonials boolean not null default false,
  team_capacity jsonb not null default '{}'::jsonb,
  contact jsonb not null default '{}'::jsonb,
  brand_assets jsonb not null default '{}'::jsonb,
  typing_roles jsonb not null default '{"fa":[],"en":[]}'::jsonb,
  about jsonb not null default '{}'::jsonb,
  metrics jsonb not null default '[]'::jsonb,
  departments jsonb not null default '[]'::jsonb,
  teams jsonb not null default '[]'::jsonb,
  workflow jsonb not null default '[]'::jsonb,
  packages jsonb not null default '[]'::jsonb,
  testimonials jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  quote_departments jsonb not null default '[]'::jsonb,
  quote_services jsonb not null default '[]'::jsonb,
  quote_timelines jsonb not null default '[]'::jsonb,
  quote_consult_slots jsonb not null default '[]'::jsonb,
  ui jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- -------------------------------------------------------------------------
-- 2. TABLE: members (Personal Profiles & Standalone Resumes)
-- -------------------------------------------------------------------------
create table if not exists public.members (
  slug text primary key check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  user_id uuid unique references auth.users(id) on delete set null,
  email text,
  role_type text not null default 'member' check (role_type in ('super_admin', 'member')),
  is_public boolean not null default false,
  show_on_studio_team boolean not null default false,
  name jsonb not null default '{"fa":"","en":""}'::jsonb,
  monogram jsonb not null default '{"fa":"","en":""}'::jsonb,
  headline jsonb not null default '{"fa":"","en":""}'::jsonb,
  studio_role jsonb not null default '{"fa":"","en":""}'::jsonb,
  university_badge jsonb not null default '{"fa":"","en":""}'::jsonb,
  availability jsonb not null default '{"fa":"","en":""}'::jsonb,
  location jsonb not null default '{"fa":"","en":""}'::jsonb,
  location_short jsonb not null default '{"fa":"","en":""}'::jsonb,
  avatar_url text not null default '',
  fallback_avatar text not null default 'assets/img/placeholders/avatar.svg',
  hero_visual text not null default '',
  fallback_hero_visual text not null default 'assets/img/placeholders/hero-visual.svg',
  bio jsonb not null default '{"fa":"","en":""}'::jsonb,
  t_shaped_card jsonb,
  facts jsonb not null default '[]'::jsonb,
  contact jsonb not null default '{}'::jsonb,
  timeline jsonb not null default '[]'::jsonb,
  certifications jsonb not null default '[]'::jsonb,
  skills jsonb not null default '[]'::jsonb,
  personal_projects jsonb not null default '[]'::jsonb,
  sort_order integer not null default 10,
  updated_at timestamptz not null default now()
);

-- -------------------------------------------------------------------------
-- 3. TABLE: studio_projects (Portfolio Case Studies)
-- -------------------------------------------------------------------------
create table if not exists public.studio_projects (
  id text primary key check (id ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category text not null default 'web' check (category in ('web', 'hardware', 'media')),
  featured boolean not null default false,
  year jsonb not null default '{"fa":"","en":""}'::jsonb,
  cover_image text not null default '',
  fallback_image text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  videos jsonb not null default '[]'::jsonb,
  audio jsonb,
  code_or_schematic jsonb,
  live_url text not null default '',
  drive_url text not null default '',
  live_label jsonb not null default '{"fa":"","en":""}'::jsonb,
  service_key text not null default 'web',
  title jsonb not null default '{"fa":"","en":""}'::jsonb,
  summary jsonb not null default '{"fa":"","en":""}'::jsonb,
  problem jsonb not null default '{"fa":"","en":""}'::jsonb,
  solution jsonb not null default '{"fa":"","en":""}'::jsonb,
  deliverables jsonb not null default '{"fa":[],"en":[]}'::jsonb,
  role jsonb not null default '{"fa":"","en":""}'::jsonb,
  team jsonb not null default '{"fa":"","en":""}'::jsonb,
  tools jsonb not null default '[]'::jsonb,
  owner_member_slug text references public.members(slug) on delete set null on update cascade,
  sort_order integer not null default 10,
  updated_at timestamptz not null default now()
);

-- Helpful Indexes
create index if not exists idx_studio_projects_sort on public.studio_projects (sort_order asc, updated_at desc);
create index if not exists idx_studio_projects_owner on public.studio_projects (owner_member_slug);
create index if not exists idx_members_sort on public.members (sort_order asc, slug asc);
create index if not exists idx_members_user_id on public.members (user_id);

-- Auto-update timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_studio_settings_updated on public.studio_settings;
create trigger trg_studio_settings_updated before update on public.studio_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_members_updated on public.members;
create trigger trg_members_updated before update on public.members
  for each row execute function public.set_updated_at();

drop trigger if exists trg_studio_projects_updated on public.studio_projects;
create trigger trg_studio_projects_updated before update on public.studio_projects
  for each row execute function public.set_updated_at();

-- -------------------------------------------------------------------------
-- 4. HELPER FUNCTIONS FOR STRICT ROW-LEVEL SECURITY (RLS)
-- -------------------------------------------------------------------------
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.members
    where user_id = auth.uid()
      and role_type = 'super_admin'
  );
$$;

create or replace function public.current_member_slug()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select slug
  from public.members
  where user_id = auth.uid()
  limit 1;
$$;

-- Enable RLS on all tables
alter table public.studio_settings enable row level security;
alter table public.members enable row level security;
alter table public.studio_projects enable row level security;

-- Prevent non-super-admins from escalating their own role_type or user_id
create or replace function public.guard_member_self_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_super_admin() then
    new.role_type := old.role_type;
    new.user_id := old.user_id;
    new.slug := old.slug;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_member_self_update on public.members;
create trigger trg_guard_member_self_update before update on public.members
  for each row execute function public.guard_member_self_update();

-- -------------------------------------------------------------------------
-- 5. RLS POLICIES
-- -------------------------------------------------------------------------

-- studio_settings: public read, super_admin write
drop policy if exists "studio_settings_public_read" on public.studio_settings;
create policy "studio_settings_public_read" on public.studio_settings
  for select using (true);

drop policy if exists "studio_settings_admin_all" on public.studio_settings;
create policy "studio_settings_admin_all" on public.studio_settings
  for all to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- members: public read for public profiles, own row read for authenticated user,
-- super_admin full CRUD, member UPDATE ONLY their own row
drop policy if exists "members_public_read" on public.members;
create policy "members_public_read" on public.members
  for select using (
    is_public = true
    or auth.uid() = user_id
    or public.is_super_admin()
  );

drop policy if exists "members_super_admin_insert" on public.members;
create policy "members_super_admin_insert" on public.members
  for insert to authenticated
  with check (public.is_super_admin());

drop policy if exists "members_super_admin_delete" on public.members;
create policy "members_super_admin_delete" on public.members
  for delete to authenticated
  using (public.is_super_admin());

drop policy if exists "members_update_own_or_admin" on public.members;
create policy "members_update_own_or_admin" on public.members
  for update to authenticated
  using (auth.uid() = user_id or public.is_super_admin())
  with check (auth.uid() = user_id or public.is_super_admin());

-- studio_projects: public read, super_admin full CRUD,
-- member can INSERT/UPDATE/DELETE only projects tagged with their own slug
drop policy if exists "projects_public_read" on public.studio_projects;
create policy "projects_public_read" on public.studio_projects
  for select using (true);

drop policy if exists "projects_admin_or_owner_insert" on public.studio_projects;
create policy "projects_admin_or_owner_insert" on public.studio_projects
  for insert to authenticated
  with check (
    public.is_super_admin()
    or (owner_member_slug is not null and owner_member_slug = public.current_member_slug())
  );

drop policy if exists "projects_admin_or_owner_update" on public.studio_projects;
create policy "projects_admin_or_owner_update" on public.studio_projects
  for update to authenticated
  using (
    public.is_super_admin()
    or (owner_member_slug is not null and owner_member_slug = public.current_member_slug())
  )
  with check (
    public.is_super_admin()
    or (owner_member_slug is not null and owner_member_slug = public.current_member_slug())
  );

drop policy if exists "projects_admin_or_owner_delete" on public.studio_projects;
create policy "projects_admin_or_owner_delete" on public.studio_projects
  for delete to authenticated
  using (
    public.is_super_admin()
    or (owner_member_slug is not null and owner_member_slug = public.current_member_slug())
  );

-- -------------------------------------------------------------------------
-- 6. STORAGE BUCKET: studio-media (Public read, Authenticated upload)
-- -------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('studio-media', 'studio-media', true)
on conflict (id) do nothing;

drop policy if exists "studio_media_public_read" on storage.objects;
create policy "studio_media_public_read" on storage.objects
  for select using (bucket_id = 'studio-media');

drop policy if exists "studio_media_auth_upload" on storage.objects;
create policy "studio_media_auth_upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'studio-media'
    and (
      public.is_super_admin()
      or (storage.foldername(name))[1] = 'members'
         and (storage.foldername(name))[2] = public.current_member_slug()
      or (storage.foldername(name))[1] = 'projects'
    )
  );

drop policy if exists "studio_media_auth_update" on storage.objects;
create policy "studio_media_auth_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'studio-media'
    and (
      public.is_super_admin()
      or (storage.foldername(name))[1] = 'members'
         and (storage.foldername(name))[2] = public.current_member_slug()
    )
  );

drop policy if exists "studio_media_auth_delete" on storage.objects;
create policy "studio_media_auth_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'studio-media'
    and (
      public.is_super_admin()
      or (storage.foldername(name))[1] = 'members'
         and (storage.foldername(name))[2] = public.current_member_slug()
    )
  );

-- -------------------------------------------------------------------------
-- 7. POST-SETUP: Promote your Founder Account to super_admin
-- -------------------------------------------------------------------------
-- After creating your Auth user in Supabase → Authentication → Users,
-- run the following (replace EMAIL and UUID with your actual account values):
--
-- insert into public.members (slug, user_id, email, role_type, is_public, show_on_studio_team, name, sort_order)
-- values (
--   'sajjadi',
--   'YOUR-AUTH-USER-UUID-HERE',
--   'your-email@example.com',
--   'super_admin',
--   true,
--   true,
--   '{"fa":"سید مهدی سجادی","en":"Seyyed Mahdi Sajjadi"}'::jsonb,
--   1
-- )
-- on conflict (slug) do update
--   set user_id = excluded.user_id,
--       email = excluded.email,
--       role_type = 'super_admin',
--       is_public = true,
--       show_on_studio_team = true;
--
-- Then open vl-control-room.html, sign in, and click "Seed / Push JSON to Supabase"
-- inside the Backup & Sync tab to populate studio_settings, studio_projects, and members!
