-- Add OTP attempt tracking when migration 001 was already applied.
alter table public.client_requests
  add column if not exists confirmation_attempts smallint not null default 0;

alter table public.client_requests
  drop constraint if exists client_requests_confirmation_token_hash_key;

do $$ begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'client_requests_confirmation_attempts_check'
      and conrelid = 'public.client_requests'::regclass
  ) then
    alter table public.client_requests
      add constraint client_requests_confirmation_attempts_check
      check (confirmation_attempts between 0 and 5);
  end if;
end $$;
