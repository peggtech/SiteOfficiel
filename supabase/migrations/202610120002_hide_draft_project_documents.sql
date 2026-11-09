-- Project documents are visible to clients only after their project is published.
drop policy if exists "Members see project documents" on public.project_documents;
create policy "Members see project documents"
  on public.project_documents for select to authenticated
  using (
    exists (
      select 1
      from public.project_members member
      join public.projects project on project.id = project_documents.project_id
      where member.project_id = project_documents.project_id
        and member.user_id = (select auth.uid())
        and project.status <> 'draft'
    )
  );
