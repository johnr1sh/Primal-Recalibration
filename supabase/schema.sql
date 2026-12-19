create extension if not exists pgcrypto;

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_site_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists(select 1 from public.site_admins where user_id = auth.uid());
$$;
revoke all on function public.is_site_admin() from public, anon;
grant execute on function public.is_site_admin() to authenticated;

create table if not exists public.content_entries (
  id uuid primary key default gen_random_uuid(),
  entry_type text not null check(entry_type in ('event','special','article')),
  title text not null,
  slug text not null,
  summary text,
  body text,
  image_url text,
  location text,
  starts_at timestamptz,
  ends_at timestamptz,
  cta_label text,
  cta_url text,
  seo_title text,
  seo_description text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(entry_type, slug)
);
create index if not exists content_entries_listing_idx
  on public.content_entries(entry_type, published, starts_at, published_at);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists content_entries_updated_at on public.content_entries;
create trigger content_entries_updated_at before update on public.content_entries
for each row execute function public.set_updated_at();

alter table public.site_admins enable row level security;
alter table public.content_entries enable row level security;

drop policy if exists "Admins can read own admin record" on public.site_admins;
create policy "Admins can read own admin record" on public.site_admins
for select to authenticated using(user_id = auth.uid());

drop policy if exists "Anyone can read published content" on public.content_entries;
create policy "Anyone can read published content" on public.content_entries
for select using(published = true);

drop policy if exists "Admins can manage all content" on public.content_entries;
create policy "Admins can manage all content" on public.content_entries
for all to authenticated using(public.is_site_admin())
with check(public.is_site_admin());

create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check(char_length(name) between 2 and 120),
  email text not null check(char_length(email) <= 254),
  phone text,
  message text not null check(char_length(message) between 10 and 5000),
  status text not null default 'new' check(status in ('new','in_progress','closed')),
  created_at timestamptz not null default now()
);
alter table public.contact_enquiries enable row level security;

drop policy if exists "Visitors can submit enquiries" on public.contact_enquiries;
create policy "Visitors can submit enquiries" on public.contact_enquiries
for insert to anon, authenticated with check(true);

drop policy if exists "Admins can read enquiries" on public.contact_enquiries;
create policy "Admins can read enquiries" on public.contact_enquiries
for select to authenticated using(public.is_site_admin());

drop policy if exists "Admins can update enquiries" on public.contact_enquiries;
create policy "Admins can update enquiries" on public.contact_enquiries
for update to authenticated using(public.is_site_admin())
with check(public.is_site_admin());

insert into storage.buckets(id,name,public)
values('site-media','site-media',true)
on conflict(id) do update set public = true;

drop policy if exists "Public can view site media" on storage.objects;
create policy "Public can view site media" on storage.objects
for select using(bucket_id = 'site-media');

drop policy if exists "Admins can upload site media" on storage.objects;
create policy "Admins can upload site media" on storage.objects
for insert to authenticated with check(bucket_id = 'site-media' and public.is_site_admin());

drop policy if exists "Admins can update site media" on storage.objects;
create policy "Admins can update site media" on storage.objects
for update to authenticated using(bucket_id = 'site-media' and public.is_site_admin())
with check(bucket_id = 'site-media' and public.is_site_admin());

drop policy if exists "Admins can delete site media" on storage.objects;
create policy "Admins can delete site media" on storage.objects
for delete to authenticated using(bucket_id = 'site-media' and public.is_site_admin());

-- First create the owner account in Supabase Auth, then run this with its UUID:
-- insert into public.site_admins(user_id) values('OWNER_AUTH_USER_UUID')
-- on conflict(user_id) do nothing;
