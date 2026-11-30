-- ============================================================
-- LHU IT Journey — Supabase PostgreSQL Schema, RLS & Grants
-- Safe to run multiple times (Idempotent) in Supabase SQL Editor!
-- ============================================================

-- 1. Single-owner profile & KPIs
create table if not exists public.journey_profile (
  id text primary key default 'owner',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. 4-Year Roadmap items
create table if not exists public.roadmap_items (
  id text primary key,
  year smallint not null check (year between 1 and 4),
  semester smallint not null check (semester in (1, 2)),
  category text not null,
  title text not null,
  description text not null default '',
  is_core boolean not null default false,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  created_at timestamptz not null default now()
);

-- 3. Memories / Diary with media attachments
create table if not exists public.memories (
  id text primary key,
  title text not null,
  content text not null,
  lesson_learned text,
  date date not null,
  mood text not null,
  tags text[] not null default '{}',
  year smallint not null check (year between 1 and 4),
  semester smallint not null check (semester in (1, 2)),
  roadmap_item_id text references public.roadmap_items(id) on delete set null,
  is_public boolean not null default true,
  media jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 4. Project Showcase
create table if not exists public.projects (
  id text primary key,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  status text not null default 'building',
  tech_stack text[] not null default '{}',
  year smallint not null check (year between 1 and 4),
  repo_url text,
  live_url text,
  cover_image text,
  highlights text[] not null default '{}',
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Semester Self-Reflections
create table if not exists public.semester_reflections (
  id text primary key,
  year smallint not null check (year between 1 and 4),
  semester smallint not null check (semester in (1, 2)),
  gpa_achieved numeric(3,2),
  dsa_count integer not null default 0,
  english_progress text not null default '',
  chinese_progress text not null default '',
  club_contribution text not null default '',
  wins text not null default '',
  mistakes_and_fixes text not null default '',
  next_semester_focus text not null default '',
  self_score smallint not null default 7 check (self_score between 1 and 10),
  is_public boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (year, semester)
);

-- 6. Course scores for the 68-course LHU curriculum
create table if not exists public.course_scores (
  code text primary key,
  score10 numeric(4,2) check (score10 is null or (score10 >= 0 and score10 <= 10)),
  updated_at timestamptz not null default now()
);

-- Grant schema & table-level permissions to Supabase API roles (fixes 42501 permission denied)
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
alter default privileges in schema public grant select on tables to anon, authenticated;
alter default privileges in schema public grant insert, update, delete on tables to authenticated;

-- Enable Row Level Security
alter table public.journey_profile enable row level security;
alter table public.roadmap_items enable row level security;
alter table public.memories enable row level security;
alter table public.projects enable row level security;
alter table public.semester_reflections enable row level security;
alter table public.course_scores enable row level security;

-- Recreate RLS policies cleanly
drop policy if exists "Public read profile" on public.journey_profile;
drop policy if exists "Auth write profile" on public.journey_profile;
create policy "Public read profile" on public.journey_profile for select using (true);
create policy "Auth write profile" on public.journey_profile for all using (auth.role() = 'authenticated');

drop policy if exists "Public read roadmap" on public.roadmap_items;
drop policy if exists "Auth write roadmap" on public.roadmap_items;
create policy "Public read roadmap" on public.roadmap_items for select using (true);
create policy "Auth write roadmap" on public.roadmap_items for all using (auth.role() = 'authenticated');

drop policy if exists "Public read public memories" on public.memories;
drop policy if exists "Auth write memories" on public.memories;
create policy "Public read public memories" on public.memories for select using (is_public = true or auth.role() = 'authenticated');
create policy "Auth write memories" on public.memories for all using (auth.role() = 'authenticated');

drop policy if exists "Public read public projects" on public.projects;
drop policy if exists "Auth write projects" on public.projects;
create policy "Public read public projects" on public.projects for select using (is_public = true or auth.role() = 'authenticated');
create policy "Auth write projects" on public.projects for all using (auth.role() = 'authenticated');

drop policy if exists "Public read public reflections" on public.semester_reflections;
drop policy if exists "Auth write reflections" on public.semester_reflections;
create policy "Public read public reflections" on public.semester_reflections for select using (is_public = true or auth.role() = 'authenticated');
create policy "Auth write reflections" on public.semester_reflections for all using (auth.role() = 'authenticated');

drop policy if exists "Public read course scores" on public.course_scores;
drop policy if exists "Auth write course scores" on public.course_scores;
create policy "Public read course scores" on public.course_scores for select using (true);
create policy "Auth write course scores" on public.course_scores for all using (auth.role() = 'authenticated');

-- Storage bucket for photos & short videos
insert into storage.buckets (id, name, public)
values ('memories', 'memories', true)
on conflict (id) do nothing;

drop policy if exists "Public read memory media" on storage.objects;
drop policy if exists "Auth upload memory media" on storage.objects;
drop policy if exists "Auth delete memory media" on storage.objects;

create policy "Public read memory media"
  on storage.objects for select
  using (bucket_id = 'memories');

create policy "Auth upload memory media"
  on storage.objects for insert
  with check (bucket_id = 'memories' and auth.role() = 'authenticated');

create policy "Auth delete memory media"
  on storage.objects for delete
  using (bucket_id = 'memories' and auth.role() = 'authenticated');
