-- Structured project intake. Draft projects remain hidden from client accounts.
alter table public.projects
  add column if not exists project_brief jsonb not null default '{}'::jsonb;

alter table public.projects
  drop constraint if exists projects_status_check;

alter table public.projects
  add constraint projects_status_check
  check (status in ('draft', 'planning', 'in_progress', 'review', 'completed', 'paused'));

drop policy if exists "Members see their projects" on public.projects;
create policy "Members see their projects"
  on public.projects for select to authenticated
  using (
    status <> 'draft'
    and exists (
      select 1 from public.project_members member
      where member.project_id = projects.id
        and member.user_id = (select auth.uid())
    )
  );
