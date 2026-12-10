-- Remove the mutable search path warning and make content access policies unambiguous.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

grant select on public.site_admins to anon, authenticated;
grant execute on function public.is_site_admin() to anon, authenticated;

drop policy if exists "Anyone can read published content" on public.content_entries;
drop policy if exists "Admins can manage all content" on public.content_entries;
drop policy if exists "Visitors and admins can read content" on public.content_entries;
drop policy if exists "Admins can add content" on public.content_entries;
drop policy if exists "Admins can edit content" on public.content_entries;
drop policy if exists "Admins can remove content" on public.content_entries;

create policy "Visitors and admins can read content"
on public.content_entries for select to anon, authenticated
using (published = true or public.is_site_admin());

create policy "Admins can add content"
on public.content_entries for insert to authenticated
with check (public.is_site_admin());

create policy "Admins can edit content"
on public.content_entries for update to authenticated
using (public.is_site_admin())
with check (public.is_site_admin());

create policy "Admins can remove content"
on public.content_entries for delete to authenticated
using (public.is_site_admin());
