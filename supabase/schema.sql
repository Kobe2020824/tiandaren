create table if not exists public.sites (
  id text primary key,
  domain text not null,
  initials text not null,
  birthday text not null,
  content jsonb not null default '[]'::jsonb,
  html text not null default '',
  updated_at timestamptz not null default now()
);

create index if not exists sites_initials_idx on public.sites (initials);
create index if not exists sites_birthday_idx on public.sites (birthday);

alter table public.sites enable row level security;

-- The app writes through SUPABASE_SERVICE_ROLE_KEY from server-side API routes.
-- Public browser access should not read or write this table directly.
