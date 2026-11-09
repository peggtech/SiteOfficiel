create extension if not exists pgcrypto;

create table if not exists public.client_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text not null,
  email text not null,
  phone text,
  project_type text not null,
  budget text,
  timeline text,
  message text not null,
  status text not null default 'pending_email'
    check (status in ('pending_email', 'email_verified', 'activating', 'account_created', 'in_discussion', 'accepted', 'declined')),
  email_verified_at timestamptz,
  confirmation_token_hash text,
  confirmation_expires_at timestamptz,
  confirmation_attempts smallint not null default 0 check (confirmation_attempts between 0 and 5),
  signup_token_hash text unique,
  signup_token_expires_at timestamptz,
  user_id uuid unique references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists client_requests_email_idx on public.client_requests (lower(email));
create index if not exists client_requests_user_idx on public.client_requests (user_id);
alter table public.client_requests enable row level security;

drop policy if exists "Clients read their own requests" on public.client_requests;
create policy "Clients read their own requests"
  on public.client_requests for select to authenticated
  using (user_id = (select auth.uid()));

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  reference text unique not null,
  description text not null default '',
  status text not null default 'planning'
    check (status in ('planning', 'in_progress', 'review', 'completed', 'paused')),
  progress smallint not null default 0 check (progress between 0 and 100),
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.projects enable row level security;

create table if not exists public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'client' check (role in ('client', 'team')),
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);
create index if not exists project_members_user_idx on public.project_members (user_id, project_id);
alter table public.project_members enable row level security;

drop policy if exists "Members see their project membership" on public.project_members;
create policy "Members see their project membership"
  on public.project_members for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Members see their projects" on public.projects;
create policy "Members see their projects"
  on public.projects for select to authenticated
  using (
    exists (
      select 1 from public.project_members member
      where member.project_id = projects.id
        and member.user_id = (select auth.uid())
    )
  );

create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text not null default '',
  status text not null default 'upcoming' check (status in ('upcoming', 'in_progress', 'completed')),
  due_date date,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists project_milestones_project_idx on public.project_milestones (project_id, position);
alter table public.project_milestones enable row level security;

drop policy if exists "Members see project milestones" on public.project_milestones;
create policy "Members see project milestones"
  on public.project_milestones for select to authenticated
  using (
    exists (
      select 1 from public.project_members member
      where member.project_id = project_milestones.project_id
        and member.user_id = (select auth.uid())
    )
  );

create table if not exists public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists project_updates_project_idx on public.project_updates (project_id, created_at desc);
alter table public.project_updates enable row level security;

drop policy if exists "Members see project updates" on public.project_updates;
create policy "Members see project updates"
  on public.project_updates for select to authenticated
  using (
    exists (
      select 1 from public.project_members member
      where member.project_id = project_updates.project_id
        and member.user_id = (select auth.uid())
    )
  );

create table if not exists public.project_documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  storage_path text not null unique,
  category text not null default 'Document',
  uploaded_at timestamptz not null default now()
);
create index if not exists project_documents_project_idx on public.project_documents (project_id, uploaded_at desc);
alter table public.project_documents enable row level security;

drop policy if exists "Members see project documents" on public.project_documents;
create policy "Members see project documents"
  on public.project_documents for select to authenticated
  using (
    exists (
      select 1 from public.project_members member
      where member.project_id = project_documents.project_id
        and member.user_id = (select auth.uid())
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'client-documents',
  'client-documents',
  false,
  20971520,
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
)
on conflict (id) do update
set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Project members read their documents" on storage.objects;
create policy "Project members read their documents"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'client-documents'
    and exists (
      select 1
      from public.project_members member
      where member.project_id::text = (storage.foldername(name))[1]
        and member.user_id = (select auth.uid())
    )
  );

revoke all on public.client_requests, public.projects, public.project_members,
  public.project_milestones, public.project_updates, public.project_documents from anon;
grant select on public.client_requests, public.projects, public.project_members,
  public.project_milestones, public.project_updates, public.project_documents to authenticated;
grant all on public.client_requests, public.projects, public.project_members,
  public.project_milestones, public.project_updates, public.project_documents to service_role;
