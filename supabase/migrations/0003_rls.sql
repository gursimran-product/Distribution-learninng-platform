-- Row level security. This is the gate. See ARCHITECTURE.md §5.2.

alter table courses           enable row level security;
alter table modules           enable row level security;
alter table resources         enable row level security;
alter table profiles          enable row level security;
alter table resource_progress enable row level security;

-- Catalog is public.
create policy courses_public_read on courses
  for select using (true);

create policy modules_public_read on modules
  for select using (true);

-- THE GATE. Free module resources are public; everything else needs a
-- session. Soft-deleted resources are never selectable by anyone.
create policy resources_gated_read on resources
  for select using (
    deleted_at is null
    and exists (
      select 1 from modules m
      where m.id = resources.module_id
        and (m.is_free = true or auth.uid() is not null)
    )
  );

-- Users see and edit only themselves.
create policy profiles_self_read   on profiles for select using (auth.uid() = id);
create policy profiles_self_update on profiles for update using (auth.uid() = id);

create policy progress_self_all on resource_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
