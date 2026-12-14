-- Structured booking requests, About page editing, and PDF attachments.
alter table public.content_entries add column if not exists pdf_url text, add column if not exists pdf_name text;
alter table public.contact_enquiries
  add column if not exists enquiry_type text not null default 'message',
  add column if not exists preferred_at timestamptz,
  add column if not exists booking_status text,
  add column if not exists timezone text not null default 'Australia/Brisbane',
  add column if not exists admin_note text;
do $$
begin
  if not exists(select 1 from pg_constraint where conname='contact_enquiries_type_check') then
    alter table public.contact_enquiries add constraint contact_enquiries_type_check check(enquiry_type in ('message','booking'));
  end if;
  if not exists(select 1 from pg_constraint where conname='contact_enquiries_booking_status_check') then
    alter table public.contact_enquiries add constraint contact_enquiries_booking_status_check check(booking_status is null or booking_status in ('pending','confirmed','declined','completed'));
  end if;
end $$;
update public.contact_enquiries set enquiry_type='booking',booking_status=coalesce(booking_status,'pending'),timezone='Australia/Brisbane' where message like 'BOOKING REQUEST%';
create index if not exists contact_enquiries_booking_queue_idx on public.contact_enquiries(booking_status,preferred_at) where enquiry_type='booking';
create unique index if not exists contact_enquiries_confirmed_time_uidx on public.contact_enquiries(preferred_at) where enquiry_type='booking' and booking_status='confirmed' and preferred_at is not null;
create table if not exists public.site_pages(page_key text primary key,content jsonb not null default '{}'::jsonb,published boolean not null default true,updated_at timestamptz not null default now());
alter table public.site_pages enable row level security;
drop policy if exists "Public can read published site pages" on public.site_pages;
create policy "Public can read published site pages" on public.site_pages for select to anon,authenticated using(published=true);
drop policy if exists "Admins can read all site pages" on public.site_pages;
create policy "Admins can read all site pages" on public.site_pages for select to authenticated using(public.is_site_admin());
drop policy if exists "Admins can insert site pages" on public.site_pages;
create policy "Admins can insert site pages" on public.site_pages for insert to authenticated with check(public.is_site_admin());
drop policy if exists "Admins can update site pages" on public.site_pages;
create policy "Admins can update site pages" on public.site_pages for update to authenticated using(public.is_site_admin()) with check(public.is_site_admin());
drop policy if exists "Admins can delete site pages" on public.site_pages;
create policy "Admins can delete site pages" on public.site_pages for delete to authenticated using(public.is_site_admin());
grant select on public.site_pages to anon,authenticated;
grant insert,update,delete on public.site_pages to authenticated;
drop trigger if exists site_pages_updated_at on public.site_pages;
create trigger site_pages_updated_at before update on public.site_pages for each row execute function public.set_updated_at();
