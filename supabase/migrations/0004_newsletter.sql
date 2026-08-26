-- Newsletter: double opt-in, owned list. See ARCHITECTURE.md §4.3.

create extension if not exists citext;

create table newsletter_subscribers (
  id            uuid primary key default gen_random_uuid(),
  email         citext not null unique,
  status        text not null default 'pending',
  source        text not null,
  confirm_token uuid not null default gen_random_uuid(),
  confirmed_at  timestamptz,
  created_at    timestamptz not null default now()
);

alter table newsletter_subscribers enable row level security;

-- Insert-only for anon and authenticated; no read path from the client.
create policy newsletter_anon_insert on newsletter_subscribers
  for insert to anon, authenticated with check (true);
