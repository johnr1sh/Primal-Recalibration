create table if not exists public.admin_ai_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'model')),
  content text not null check (char_length(content) between 1 and 6000),
  activity jsonb not null default '[]'::jsonb check (jsonb_typeof(activity) = 'array'),
  created_at timestamptz not null default now()
);

create index if not exists admin_ai_messages_user_created_idx
  on public.admin_ai_messages(user_id, created_at desc);

alter table public.admin_ai_messages enable row level security;
revoke all on table public.admin_ai_messages from anon, authenticated;
grant select, insert, delete on table public.admin_ai_messages to authenticated;

drop policy if exists "Admins can read their own Sage conversation" on public.admin_ai_messages;
create policy "Admins can read their own Sage conversation"
  on public.admin_ai_messages for select to authenticated
  using (user_id = (select auth.uid()) and (select public.is_site_admin()));

drop policy if exists "Admins can save their own Sage messages" on public.admin_ai_messages;
create policy "Admins can save their own Sage messages"
  on public.admin_ai_messages for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.is_site_admin()));

drop policy if exists "Admins can clear their own Sage conversation" on public.admin_ai_messages;
create policy "Admins can clear their own Sage conversation"
  on public.admin_ai_messages for delete to authenticated
  using (user_id = (select auth.uid()) and (select public.is_site_admin()));
