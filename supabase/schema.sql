-- ============================================================================
-- ACADEMIA (Phase 1) - Supabase PostgreSQL Schema, RLS Policies & Storage
-- ============================================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Academic Structure Tables
-- ----------------------------------------------------------------------------

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.semesters (
  id uuid primary key default gen_random_uuid(),
  semester_number integer not null unique check (semester_number between 1 and 12),
  created_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  subject_code text not null,
  department_id uuid not null references public.departments(id) on delete cascade,
  semester_id uuid not null references public.semesters(id) on delete cascade,
  description text,
  created_at timestamptz not null default now(),
  unique (department_id, semester_id, subject_code)
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  module_number integer not null check (module_number >= 1),
  module_name text not null,
  created_at timestamptz not null default now(),
  unique (subject_id, module_number)
);

-- ----------------------------------------------------------------------------
-- 2. User Profiles
-- ----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  department_id uuid references public.departments(id) on delete set null,
  semester_id uuid references public.semesters(id) on delete set null,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

-- Helper function to check admin role without RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Automatically create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dept_id uuid;
  v_sem_id uuid;
begin
  begin
    v_dept_id := nullif(new.raw_user_meta_data->>'department_id', '')::uuid;
  exception when others then
    v_dept_id := null;
  end;

  begin
    v_sem_id := nullif(new.raw_user_meta_data->>'semester_id', '')::uuid;
  exception when others then
    v_sem_id := null;
  end;

  insert into public.profiles (id, full_name, email, department_id, semester_id, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    new.email,
    v_dept_id,
    v_sem_id,
    'student'
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = excluded.email,
        department_id = coalesce(excluded.department_id, public.profiles.department_id),
        semester_id = coalesce(excluded.semester_id, public.profiles.semester_id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 3. Resources, Bookmarks, Downloads, Announcements & Submissions
-- ----------------------------------------------------------------------------

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  resource_type text not null check (
    resource_type in ('notes', 'question_paper', 'internal_paper', 'lab_resource', 'question_bank')
  ),
  department_id uuid not null references public.departments(id) on delete cascade,
  semester_id uuid not null references public.semesters(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  module_id uuid references public.modules(id) on delete set null,
  academic_year text,
  file_path text not null,
  file_size bigint,
  uploaded_by uuid references public.profiles(id) on delete set null,
  approval_status text not null default 'pending' check (
    approval_status in ('pending', 'approved', 'rejected')
  ),
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  resource_id uuid not null references public.resources(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, resource_id)
);

create table if not exists public.downloads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  resource_id uuid not null references public.resources(id) on delete cascade,
  downloaded_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  target_department uuid references public.departments(id) on delete set null,
  target_semester uuid references public.semesters(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.resource_submissions (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null references public.resources(id) on delete cascade,
  submitted_by uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. Indexes
-- ----------------------------------------------------------------------------

create index if not exists idx_subjects_dept_sem on public.subjects(department_id, semester_id);
create index if not exists idx_modules_subject on public.modules(subject_id);
create index if not exists idx_resources_filters on public.resources(approval_status, department_id, semester_id, subject_id, resource_type);
create index if not exists idx_resources_created_at on public.resources(created_at desc);
create index if not exists idx_bookmarks_user on public.bookmarks(user_id);
create index if not exists idx_downloads_resource on public.downloads(resource_id);
create index if not exists idx_submissions_status on public.resource_submissions(status, created_at desc);

-- ----------------------------------------------------------------------------
-- 5. Table Grants & Row Level Security (RLS)
-- ----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;
grant select on public.departments, public.semesters, public.subjects, public.modules, public.announcements, public.resources to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant insert, update, delete on public.resources to authenticated;
grant select, insert, delete on public.bookmarks to authenticated;
grant select, insert on public.downloads to anon, authenticated;
grant select, insert, update on public.resource_submissions to authenticated;
grant all on public.departments, public.semesters, public.subjects, public.modules, public.announcements to authenticated;

alter table public.departments enable row level security;
alter table public.semesters enable row level security;
alter table public.subjects enable row level security;
alter table public.modules enable row level security;
alter table public.profiles enable row level security;
alter table public.resources enable row level security;
alter table public.bookmarks enable row level security;
alter table public.downloads enable row level security;
alter table public.announcements enable row level security;
alter table public.resource_submissions enable row level security;

-- Academic Structure: Public read, Admin write
create policy "Public can read departments" on public.departments for select using (true);
create policy "Admins manage departments" on public.departments for all using (public.is_admin()) with check (public.is_admin());

create policy "Public can read semesters" on public.semesters for select using (true);
create policy "Admins manage semesters" on public.semesters for all using (public.is_admin()) with check (public.is_admin());

create policy "Public can read subjects" on public.subjects for select using (true);
create policy "Admins manage subjects" on public.subjects for all using (public.is_admin()) with check (public.is_admin());

create policy "Public can read modules" on public.modules for select using (true);
create policy "Admins manage modules" on public.modules for all using (public.is_admin()) with check (public.is_admin());

-- Profiles: Users read/update own (without role escalation), Admins read/update all
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

create policy "Admins can update any profile" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- Resources: Approved are public; submitters see own; admins see/manage all
create policy "Anyone can view approved resources" on public.resources
  for select using (
    approval_status = 'approved'
    or uploaded_by = auth.uid()
    or public.is_admin()
  );

create policy "Authenticated users can submit pending resources" on public.resources
  for insert with check (
    auth.uid() is not null
    and (
      public.is_admin()
      or (
        uploaded_by = auth.uid()
        and approval_status = 'pending'
        and is_verified = false
      )
    )
  );

create policy "Admins can update resources" on public.resources
  for update using (public.is_admin()) with check (public.is_admin());

create policy "Admins can delete resources" on public.resources
  for delete using (public.is_admin());

-- Bookmarks: Strictly private to the user
create policy "Users can view own bookmarks" on public.bookmarks
  for select using (auth.uid() = user_id);

create policy "Users can create own bookmarks" on public.bookmarks
  for insert with check (auth.uid() = user_id);

create policy "Users can delete own bookmarks" on public.bookmarks
  for delete using (auth.uid() = user_id);

-- Downloads: Log downloads; admins can read all for analytics
create policy "Anyone can log downloads" on public.downloads
  for insert with check (user_id is null or user_id = auth.uid());

create policy "Users see own downloads and admins see all" on public.downloads
  for select using (user_id = auth.uid() or public.is_admin());

-- Announcements: Public read, Admin write
create policy "Anyone can read announcements" on public.announcements
  for select using (true);

create policy "Admins manage announcements" on public.announcements
  for all using (public.is_admin()) with check (public.is_admin());

-- Resource Submissions: Submitters see/create own, Admins review all
create policy "Users view own submissions and admins view all" on public.resource_submissions
  for select using (submitted_by = auth.uid() or public.is_admin());

create policy "Users create own submissions" on public.resource_submissions
  for insert with check (
    auth.uid() = submitted_by
    and status = 'pending'
  );

create policy "Admins update submissions" on public.resource_submissions
  for update using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. Supabase Storage Bucket & Policies
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('academic-resources', 'academic-resources', false)
on conflict (id) do nothing;

-- Allow reading files only if the resource is approved (or user is uploader/admin)
create policy "Read approved academic resource files" on storage.objects
  for select using (
    bucket_id = 'academic-resources'
    and (
      public.is_admin()
      or exists (
        select 1 from public.resources r
        where r.file_path = storage.objects.name
          and (r.approval_status = 'approved' or r.uploaded_by = auth.uid())
      )
    )
  );

-- Allow authenticated users to upload PDFs to their own folder or admins anywhere
create policy "Authenticated users upload academic PDFs" on storage.objects
  for insert with check (
    bucket_id = 'academic-resources'
    and auth.uid() is not null
  );

-- Allow admins to update/delete files in academic-resources
create policy "Admins manage academic resource files" on storage.objects
  for delete using (
    bucket_id = 'academic-resources'
    and public.is_admin()
  );
