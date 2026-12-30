-- ============================================================================
-- Minimal stubs to test the CASAVERA migration on vanilla PostgreSQL.
-- Supabase provides all of this out of the box (auth.users, auth.uid(),
-- storage.buckets, anon/authenticated/service_role, default grants).
-- Usage (local Docker):
--   docker run -d --name casavera-pgtest -e POSTGRES_PASSWORD=postgres -p 54322:5432 postgres:16-alpine
--   docker cp supabase/tests/local_postgres_stub.sql casavera-pgtest:/tmp/stub.sql
--   docker cp supabase/migrations/0001_initial_schema.sql casavera-pgtest:/tmp/schema.sql
--   docker cp supabase/tests/smoke_test.sql casavera-pgtest:/tmp/smoke.sql
--   docker exec casavera-pgtest psql -U postgres -v ON_ERROR_STOP=1 -f /tmp/stub.sql
--   docker exec casavera-pgtest psql -U postgres -v ON_ERROR_STOP=1 -f /tmp/schema.sql
--   docker exec casavera-pgtest psql -U postgres -v ON_ERROR_STOP=0 -f /tmp/smoke.sql
-- ============================================================================

create schema if not exists auth;

create table if not exists auth.users (
  id                 uuid primary key default gen_random_uuid(),
  email              text unique,
  raw_user_meta_data jsonb not null default '{}'::jsonb,
  created_at         timestamptz not null default now()
);

-- Mirrors Supabase: auth.uid() reads the JWT subject claim.
create or replace function auth.uid() returns uuid
language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

create schema if not exists storage;

create table if not exists storage.buckets (
  id                text primary key,
  name              text not null,
  public            boolean not null default false,
  file_size_limit   bigint,
  allowed_mime_types text[]
);

-- Minimal storage.objects (migration 0002 attaches RLS policies to it).
create table if not exists storage.objects (
  id              uuid primary key default gen_random_uuid(),
  bucket_id       text,
  name            text,
  owner           uuid,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz,
  last_accessed_at timestamptz,
  metadata        jsonb,
  path_tokens     text[],
  version         text,
  owner_id        text
);

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then
    create role service_role nologin;
  end if;
end $$;

grant usage on schema public to anon, authenticated, service_role;
grant usage on schema storage to anon, authenticated, service_role;
grant all on all tables in schema storage to anon, authenticated, service_role;
grant execute on function auth.uid() to public;

-- Supabase-style default privileges for objects created by postgres.
grant all on all tables in schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
