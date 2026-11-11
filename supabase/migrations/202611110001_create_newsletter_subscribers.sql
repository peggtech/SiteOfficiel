create table if not exists public.peggtech_newsletter_subscribers (
  email text primary key
    check (char_length(email) <= 254 and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  source text not null default 'site-principal',
  consented_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.peggtech_newsletter_subscribers enable row level security;
revoke all on table public.peggtech_newsletter_subscribers from anon, authenticated;
grant all on table public.peggtech_newsletter_subscribers to service_role;
