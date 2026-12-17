create table if not exists public.admin_ai_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_request_id uuid not null,
  request_text text not null check (char_length(request_text) between 1 and 1500),
  title text not null default 'Administrative task' check (char_length(title) <= 180),
  status text not null default 'running'
    check (status in ('running','awaiting_approval','paused','completed','failed','cancelled')),
  result_text text,
  last_error text,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  continuation jsonb not null default '{}'::jsonb check (jsonb_typeof(continuation) = 'object'),
  step_count integer not null default 0 check (step_count >= 0),
  completed_step_count integer not null default 0 check (completed_step_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz,
  lease_expires_at timestamptz,
  unique(user_id, client_request_id)
);

create index if not exists admin_ai_tasks_user_created_idx
  on public.admin_ai_tasks(user_id, created_at desc);
create index if not exists admin_ai_tasks_user_status_idx
  on public.admin_ai_tasks(user_id, status, updated_at desc);

create table if not exists public.admin_ai_task_steps (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.admin_ai_tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  step_order integer not null check (step_order > 0),
  step_key text not null,
  tool_name text not null,
  label text not null,
  input jsonb not null default '{}'::jsonb check (jsonb_typeof(input) = 'object'),
  status text not null default 'planned'
    check (status in ('planned','running','awaiting_approval','completed','failed','skipped')),
  requires_approval boolean not null default false,
  output jsonb,
  error text,
  attempt_count integer not null default 0 check (attempt_count >= 0),
  idempotency_key text not null,
  started_at timestamptz,
  finished_at timestamptz,
  lease_expires_at timestamptz,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(task_id, step_key),
  unique(task_id, step_order),
  unique(task_id, idempotency_key)
);

create index if not exists admin_ai_task_steps_task_order_idx
  on public.admin_ai_task_steps(task_id, step_order);
create index if not exists admin_ai_task_steps_user_status_idx
  on public.admin_ai_task_steps(user_id, status, updated_at desc);

create table if not exists public.admin_ai_task_approvals (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.admin_ai_tasks(id) on delete cascade,
  step_id uuid not null references public.admin_ai_task_steps(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  action_summary text not null,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','expired')),
  requested_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  decided_by uuid references auth.users(id) on delete set null,
  decided_at timestamptz,
  decision_note text,
  unique(step_id)
);

create index if not exists admin_ai_task_approvals_user_status_idx
  on public.admin_ai_task_approvals(user_id, status, requested_at desc);

alter table public.admin_ai_tasks enable row level security;
alter table public.admin_ai_task_steps enable row level security;
alter table public.admin_ai_task_approvals enable row level security;

revoke all on table public.admin_ai_tasks from anon, authenticated;
revoke all on table public.admin_ai_task_steps from anon, authenticated;
revoke all on table public.admin_ai_task_approvals from anon, authenticated;

grant select, insert, update on table public.admin_ai_tasks to authenticated;
grant select, insert, update on table public.admin_ai_task_steps to authenticated;
grant select, insert, update on table public.admin_ai_task_approvals to authenticated;

drop policy if exists "Admins can manage their own Sage tasks" on public.admin_ai_tasks;
create policy "Admins can manage their own Sage tasks"
  on public.admin_ai_tasks for all to authenticated
  using (user_id = (select auth.uid()) and (select public.is_site_admin()))
  with check (user_id = (select auth.uid()) and (select public.is_site_admin()));

drop policy if exists "Admins can manage their own Sage task steps" on public.admin_ai_task_steps;
create policy "Admins can manage their own Sage task steps"
  on public.admin_ai_task_steps for all to authenticated
  using (user_id = (select auth.uid()) and (select public.is_site_admin()))
  with check (
    user_id = (select auth.uid())
    and (select public.is_site_admin())
    and exists (
      select 1 from public.admin_ai_tasks t
      where t.id = task_id and t.user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can manage their own Sage approvals" on public.admin_ai_task_approvals;
create policy "Admins can manage their own Sage approvals"
  on public.admin_ai_task_approvals for all to authenticated
  using (user_id = (select auth.uid()) and (select public.is_site_admin()))
  with check (
    user_id = (select auth.uid())
    and (select public.is_site_admin())
    and exists (
      select 1 from public.admin_ai_tasks t
      where t.id = task_id and t.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.admin_ai_task_steps s
      where s.id = step_id and s.task_id = task_id and s.user_id = (select auth.uid())
    )
  );

alter table public.content_entries
  add column if not exists admin_task_step_id uuid
  references public.admin_ai_task_steps(id) on delete set null;

create unique index if not exists content_entries_admin_task_step_unique
  on public.content_entries(admin_task_step_id)
  where admin_task_step_id is not null;
