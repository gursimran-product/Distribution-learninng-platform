-- Identity and progress: profiles, resource_progress, module_progress_v.
-- See ARCHITECTURE.md §4.2.

create type progress_status as enum ('in_progress', 'completed');

create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  email        text not null,
  plan         text not null default 'free',
  created_at   timestamptz not null default now()
);

create table resource_progress (
  user_id      uuid not null references profiles(id) on delete cascade,
  resource_id  uuid not null references resources(id) on delete cascade,
  status       progress_status not null default 'in_progress',
  started_at   timestamptz not null default now(),
  completed_at timestamptz,
  primary key (user_id, resource_id)
);
create index on resource_progress (user_id);

-- Creates the profiles row the moment a user signs up. display_name and
-- email come from auth metadata set by the signup Server Action (Phase 5);
-- both fall back to the auth email so the trigger never fails on a bare
-- OAuth signup with no name supplied yet.
create function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Derived, never stored — module completion is computed per request for
-- the current user. security_invoker means RLS on the underlying tables
-- (not the view owner's privileges) governs what a caller can see.
create view module_progress_v with (security_invoker = true) as
select
  m.id as module_id,
  auth.uid() as user_id,
  count(r.id) filter (where r.deleted_at is null) as total_resources,
  count(rp.resource_id) filter (
    where rp.status = 'completed' and r.deleted_at is null
  ) as completed_resources
from modules m
left join resources r on r.module_id = m.id
left join resource_progress rp
       on rp.resource_id = r.id and rp.user_id = auth.uid()
group by m.id;
