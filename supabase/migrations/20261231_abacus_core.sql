-- Abacus homeschool schema. Adds only abacus_* objects.
-- Safe for the shared dnomo-supabase project: does not drop, rename, or alter
-- non-Abacus tables (including existing profiles, classes, skills, questions).
-- Apply this file in the Supabase SQL editor. Do not run it from CI against prod
-- without an explicit owner request.

create extension if not exists pgcrypto;

create table if not exists public.abacus_parents (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  family_code text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.abacus_children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.abacus_parents (id) on delete cascade,
  display_name text not null,
  grade_level int not null check (grade_level between 0 and 9),
  pin_hash text not null,
  pin_salt text not null,
  created_at timestamptz not null default now()
);

create index if not exists abacus_children_parent_idx on public.abacus_children (parent_id);

create table if not exists public.abacus_pin_attempts (
  id bigserial primary key,
  child_id uuid not null references public.abacus_children (id) on delete cascade,
  attempted_at timestamptz not null default now(),
  success boolean not null
);

create index if not exists abacus_pin_attempts_child_time_idx
  on public.abacus_pin_attempts (child_id, attempted_at desc);

create table if not exists public.abacus_child_sessions (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.abacus_children (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.abacus_authored_questions (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.abacus_parents (id) on delete cascade,
  child_id uuid references public.abacus_children (id) on delete set null,
  grade_level int check (grade_level between 0 and 9),
  skill_id text,
  prompt text not null,
  item_type text not null check (item_type in ('mc', 'input')),
  options jsonb,
  answer_key text not null,
  accepted_answers jsonb not null default '[]'::jsonb,
  solution_steps jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.abacus_assignments (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.abacus_parents (id) on delete cascade,
  child_id uuid not null references public.abacus_children (id) on delete cascade,
  title text not null,
  kind text not null check (kind in ('homework', 'test')),
  due_at timestamptz,
  mastery_target int not null default 80,
  items jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists abacus_assignments_child_idx on public.abacus_assignments (child_id);

create table if not exists public.abacus_attempts (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.abacus_assignments (id) on delete cascade,
  child_id uuid not null references public.abacus_children (id) on delete cascade,
  status text not null check (status in ('in_progress', 'submitted')),
  score_pct numeric,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  unique (assignment_id, child_id)
);

create table if not exists public.abacus_attempt_responses (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.abacus_attempts (id) on delete cascade,
  item_index int not null,
  response text,
  is_correct boolean,
  unique (attempt_id, item_index)
);

create table if not exists public.abacus_practice_events (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.abacus_children (id) on delete cascade,
  skill_id text not null,
  seed bigint not null,
  correct boolean not null,
  created_at timestamptz not null default now()
);

create table if not exists public.abacus_skill_mastery (
  child_id uuid not null references public.abacus_children (id) on delete cascade,
  skill_id text not null,
  attempts int not null default 0,
  correct int not null default 0,
  target_pct int not null default 80,
  updated_at timestamptz not null default now(),
  primary key (child_id, skill_id)
);

alter table public.abacus_parents enable row level security;
alter table public.abacus_children enable row level security;
alter table public.abacus_pin_attempts enable row level security;
alter table public.abacus_child_sessions enable row level security;
alter table public.abacus_authored_questions enable row level security;
alter table public.abacus_assignments enable row level security;
alter table public.abacus_attempts enable row level security;
alter table public.abacus_attempt_responses enable row level security;
alter table public.abacus_practice_events enable row level security;
alter table public.abacus_skill_mastery enable row level security;

-- Parents manage their own family rows. PIN hashes are readable by the parent
-- who owns the child; the browser never needs them because PIN checks run in API
-- routes with the service role. Children have no Supabase auth user.

create policy abacus_parents_own on public.abacus_parents
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy abacus_children_parent on public.abacus_children
  for all using (parent_id = auth.uid()) with check (parent_id = auth.uid());

create policy abacus_authored_parent on public.abacus_authored_questions
  for all using (parent_id = auth.uid()) with check (parent_id = auth.uid());

create policy abacus_assignments_parent on public.abacus_assignments
  for all using (parent_id = auth.uid()) with check (parent_id = auth.uid());

create policy abacus_attempts_parent_read on public.abacus_attempts
  for select using (
    exists (
      select 1 from public.abacus_assignments a
      where a.id = assignment_id and a.parent_id = auth.uid()
    )
  );

create policy abacus_responses_parent_read on public.abacus_attempt_responses
  for select using (
    exists (
      select 1
      from public.abacus_attempts t
      join public.abacus_assignments a on a.id = t.assignment_id
      where t.id = attempt_id and a.parent_id = auth.uid()
    )
  );

create policy abacus_practice_parent_read on public.abacus_practice_events
  for select using (
    exists (
      select 1 from public.abacus_children c
      where c.id = child_id and c.parent_id = auth.uid()
    )
  );

create policy abacus_mastery_parent_all on public.abacus_skill_mastery
  for all using (
    exists (
      select 1 from public.abacus_children c
      where c.id = child_id and c.parent_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.abacus_children c
      where c.id = child_id and c.parent_id = auth.uid()
    )
  );

-- PIN attempts and child sessions are service-role only (no policies for anon/auth).
-- Shared project default: new tables do not inherit anon/authenticated grants.
-- Grant only what the parent browser client needs. PIN hashes stay off the client.

revoke all on table public.abacus_parents from anon, authenticated;
revoke all on table public.abacus_children from anon, authenticated;
revoke all on table public.abacus_pin_attempts from anon, authenticated;
revoke all on table public.abacus_child_sessions from anon, authenticated;
revoke all on table public.abacus_authored_questions from anon, authenticated;
revoke all on table public.abacus_assignments from anon, authenticated;
revoke all on table public.abacus_attempts from anon, authenticated;
revoke all on table public.abacus_attempt_responses from anon, authenticated;
revoke all on table public.abacus_practice_events from anon, authenticated;
revoke all on table public.abacus_skill_mastery from anon, authenticated;

grant select, insert, update on table public.abacus_parents to authenticated;
grant select (id, parent_id, display_name, grade_level, created_at) on table public.abacus_children to authenticated;
grant select, insert, update, delete on table public.abacus_authored_questions to authenticated;
grant select, insert, update, delete on table public.abacus_assignments to authenticated;
grant select on table public.abacus_attempts to authenticated;
grant select on table public.abacus_attempt_responses to authenticated;
grant select on table public.abacus_practice_events to authenticated;
grant select on table public.abacus_skill_mastery to authenticated;

-- No signup trigger writes a role from user metadata. Parent rows are created
-- only for auth.uid() after a verified session.
