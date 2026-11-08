create table if not exists public.peggtech_appointments (
  id uuid primary key default gen_random_uuid(),
  full_name text not null
    check (char_length(btrim(full_name)) between 2 and 160),
  email text not null
    check (char_length(email) <= 254 and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  phone text
    check (phone is null or char_length(phone) <= 40),
  preferred_at timestamptz not null,
  timezone text not null default 'Africa/Brazzaville',
  message text
    check (message is null or char_length(message) <= 2000),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  source text not null default 'site-assistant',
  consented_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists peggtech_appointments_created_at_idx
  on public.peggtech_appointments (created_at desc);

create index if not exists peggtech_appointments_preferred_at_idx
  on public.peggtech_appointments (preferred_at);

alter table public.peggtech_appointments enable row level security;
revoke all on table public.peggtech_appointments from anon, authenticated;
grant all on table public.peggtech_appointments to service_role;
