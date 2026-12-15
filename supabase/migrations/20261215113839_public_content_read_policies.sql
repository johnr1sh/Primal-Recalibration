-- Keep public content readable without requiring anonymous users to execute
-- the administrator-only is_site_admin() helper.
--
-- Authenticated administrators retain access to unpublished records through
-- the separate authenticated-only policy below.

drop policy if exists "Visitors and admins can read content" on public.content_entries;
drop policy if exists "Visitors can read published content" on public.content_entries;
drop policy if exists "Admins can read all content" on public.content_entries;

create policy "Visitors can read published content"
on public.content_entries
for select
to anon, authenticated
using (published = true);

create policy "Admins can read all content"
on public.content_entries
for select
to authenticated
using ((select public.is_site_admin()));
