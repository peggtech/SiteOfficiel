-- Admin access is explicit and is never inferred from user-editable metadata.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;
grant all on public.admin_users to service_role;
grant select on public.admin_users to authenticated;
drop policy if exists "Admins read their own admin grant" on public.admin_users;
create policy "Admins read their own admin grant" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()));

-- Admin-only policies are additive to the client read policies already in place.
drop policy if exists "Admins manage client requests" on public.client_requests;
create policy "Admins manage client requests" on public.client_requests
  for all to authenticated using (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  );

drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects" on public.projects
  for all to authenticated using (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  );

drop policy if exists "Admins manage project members" on public.project_members;
create policy "Admins manage project members" on public.project_members
  for all to authenticated using (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  );

drop policy if exists "Admins manage project milestones" on public.project_milestones;
create policy "Admins manage project milestones" on public.project_milestones
  for all to authenticated using (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  );

drop policy if exists "Admins manage project updates" on public.project_updates;
create policy "Admins manage project updates" on public.project_updates
  for all to authenticated using (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  );

drop policy if exists "Admins manage project documents" on public.project_documents;
create policy "Admins manage project documents" on public.project_documents
  for all to authenticated using (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  );

drop policy if exists "Admins upload project documents" on storage.objects;
create policy "Admins upload project documents" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'client-documents'
    and exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  );

drop policy if exists "Admins update project documents" on storage.objects;
create policy "Admins update project documents" on storage.objects
  for update to authenticated using (
    bucket_id = 'client-documents'
    and exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  ) with check (
    bucket_id = 'client-documents'
    and exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  );

drop policy if exists "Admins delete project documents" on storage.objects;
create policy "Admins delete project documents" on storage.objects
  for delete to authenticated using (
    bucket_id = 'client-documents'
    and exists (select 1 from public.admin_users admin where admin.user_id = (select auth.uid()))
  );
