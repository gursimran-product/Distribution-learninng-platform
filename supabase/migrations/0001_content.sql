-- Content tables: courses, modules, resources. See ARCHITECTURE.md §4.1.

create type course_status as enum ('live', 'coming_soon');
create type resource_kind as enum ('video', 'search');
create type resource_priority as enum ('core', 'supporting');

create table courses (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  description text not null,
  status      course_status not null,
  sort_order  int  not null,
  created_at  timestamptz not null default now()
);

create table modules (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references courses(id) on delete cascade,
  seq         text not null,
  sort_order  int  not null,
  name        text not null,
  summary     text,
  is_free     boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (course_id, sort_order),
  unique (course_id, seq)
);

-- deleted_at supports the seed script's soft-delete-on-reseed behaviour
-- (ARCHITECTURE.md §6.2): resources removed from the content file are
-- marked deleted rather than dropped, so existing resource_progress rows
-- never orphan. Reads filter on deleted_at is null.
create table resources (
  id           uuid primary key default gen_random_uuid(),
  module_id    uuid not null references modules(id) on delete cascade,
  sort_order   int  not null,
  kind         resource_kind not null,
  title        text not null,
  topics       text[] not null default '{}',
  priority     resource_priority not null,
  youtube_id   text,
  search_query text,
  deleted_at   timestamptz,
  created_at   timestamptz not null default now(),
  unique (module_id, sort_order),
  constraint resource_kind_payload check (
    (kind = 'video'  and youtube_id  is not null and search_query is null) or
    (kind = 'search' and search_query is not null and youtube_id   is null)
  )
);

create index resources_module_id_idx on resources (module_id) where deleted_at is null;
