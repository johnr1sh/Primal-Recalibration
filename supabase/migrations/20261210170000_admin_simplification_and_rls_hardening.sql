-- Keep the owner dashboard simple while enforcing admin-only editing.
create or replace function public.is_site_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1
    from public.site_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_site_admin() from public, anon;
grant execute on function public.is_site_admin() to authenticated;

alter table public.site_admins enable row level security;
alter table public.content_entries enable row level security;
alter table public.contact_enquiries enable row level security;

drop policy if exists "Admins can read own admin record" on public.site_admins;
create policy "Admins can read own admin record"
on public.site_admins for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Anyone can read published content" on public.content_entries;
create policy "Anyone can read published content"
on public.content_entries for select to anon, authenticated
using (published = true);

drop policy if exists "Admins can manage all content" on public.content_entries;
create policy "Admins can manage all content"
on public.content_entries for all to authenticated
using (public.is_site_admin())
with check (public.is_site_admin());

drop policy if exists "Visitors can submit enquiries" on public.contact_enquiries;
create policy "Visitors can submit enquiries"
on public.contact_enquiries for insert to anon, authenticated
with check (
  char_length(trim(name)) between 2 and 120
  and char_length(trim(email)) between 3 and 254
  and char_length(trim(message)) between 10 and 5000
);

drop policy if exists "Admins can read enquiries" on public.contact_enquiries;
create policy "Admins can read enquiries"
on public.contact_enquiries for select to authenticated
using (public.is_site_admin());

drop policy if exists "Admins can update enquiries" on public.contact_enquiries;
create policy "Admins can update enquiries"
on public.contact_enquiries for update to authenticated
using (public.is_site_admin())
with check (public.is_site_admin());

grant select on public.content_entries to anon, authenticated;
grant insert, update, delete on public.content_entries to authenticated;
grant insert on public.contact_enquiries to anon, authenticated;
grant select, update on public.contact_enquiries to authenticated;
grant select on public.site_admins to authenticated;

insert into storage.buckets (id, name, public)
values ('site-media', 'site-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view site media" on storage.objects;
create policy "Public can view site media"
on storage.objects for select
using (bucket_id = 'site-media');

drop policy if exists "Admins can upload site media" on storage.objects;
create policy "Admins can upload site media"
on storage.objects for insert to authenticated
with check (bucket_id = 'site-media' and public.is_site_admin());

drop policy if exists "Admins can update site media" on storage.objects;
create policy "Admins can update site media"
on storage.objects for update to authenticated
using (bucket_id = 'site-media' and public.is_site_admin())
with check (bucket_id = 'site-media' and public.is_site_admin());

drop policy if exists "Admins can delete site media" on storage.objects;
create policy "Admins can delete site media"
on storage.objects for delete to authenticated
using (bucket_id = 'site-media' and public.is_site_admin());
