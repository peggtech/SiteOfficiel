create table if not exists public.client_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.client_requests(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_role text not null check (sender_role in ('client', 'admin')),
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);

create index if not exists client_messages_request_created_idx
  on public.client_messages (request_id, created_at);

alter table public.client_messages enable row level security;
revoke all on public.client_messages from anon;
grant select, insert on public.client_messages to authenticated;
grant all on public.client_messages to service_role;

drop policy if exists "Clients and admins read project conversations" on public.client_messages;
create policy "Clients and admins read project conversations"
  on public.client_messages for select to authenticated
  using (
    exists (
      select 1 from public.client_requests request
      where request.id = client_messages.request_id
        and request.user_id = (select auth.uid())
        and request.status in ('in_discussion', 'accepted')
    )
    or exists (
      select 1 from public.admin_users admin
      where admin.user_id = (select auth.uid())
    )
  );

drop policy if exists "Clients and admins send authorized messages" on public.client_messages;
create policy "Clients and admins send authorized messages"
  on public.client_messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and (
      (
        sender_role = 'client'
        and exists (
          select 1 from public.client_requests request
          where request.id = client_messages.request_id
            and request.user_id = (select auth.uid())
            and request.status in ('in_discussion', 'accepted')
        )
      )
      or (
        sender_role = 'admin'
        and exists (
          select 1 from public.admin_users admin
          where admin.user_id = (select auth.uid())
        )
      )
    )
  );
