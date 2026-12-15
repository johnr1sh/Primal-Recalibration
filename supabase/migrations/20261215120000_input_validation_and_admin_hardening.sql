-- Validate and normalize visitor-submitted input at the database boundary.
-- Existing rows are not blocked during migration; new writes and changed rows are checked.

create or replace function public.normalize_contact_enquiry_input()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.name := btrim(regexp_replace(coalesce(new.name, ''), '[[:cntrl:]]', ' ', 'g'));
  new.email := lower(btrim(coalesce(new.email, '')));
  new.phone := nullif(btrim(regexp_replace(coalesce(new.phone, ''), '[[:cntrl:]]', '', 'g')), '');
  new.message := btrim(coalesce(new.message, ''));

  if char_length(new.name) < 2 or char_length(new.name) > 120 then
    raise exception 'Name must be between 2 and 120 characters.';
  end if;
  if char_length(new.email) < 3 or char_length(new.email) > 254
     or new.email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' then
    raise exception 'Enter a valid email address.';
  end if;
  if new.phone is not null and (char_length(new.phone) > 50 or new.phone !~ '^[+0-9(). -]+$') then
    raise exception 'Enter a valid phone number.';
  end if;
  if char_length(new.message) < 10 or char_length(new.message) > 5000 then
    raise exception 'Message must be between 10 and 5000 characters.';
  end if;

  return new;
end;
$$;

drop trigger if exists normalize_contact_enquiry_input on public.contact_enquiries;
create trigger normalize_contact_enquiry_input
before insert or update of name, email, phone, message
on public.contact_enquiries
for each row execute function public.normalize_contact_enquiry_input();

alter table public.contact_enquiries
  drop constraint if exists contact_enquiries_email_format_check,
  drop constraint if exists contact_enquiries_phone_length_check;

alter table public.contact_enquiries
  add constraint contact_enquiries_email_format_check
    check (char_length(email) between 3 and 254 and email = lower(btrim(email))
      and email !~ '[[:space:]]' and position('@' in email) > 1) not valid,
  add constraint contact_enquiries_phone_length_check
    check (phone is null or char_length(phone) <= 50) not valid;

create or replace function public.normalize_content_entry_input()
returns trigger
language plpgsql
set search_path = public
as $
begin
  new.title := btrim(coalesce(new.title, ''));
  new.slug := lower(btrim(coalesce(new.slug, '')));
  new.summary := nullif(btrim(coalesce(new.summary, '')), '');
  new.body := nullif(btrim(coalesce(new.body, '')), '');
  new.location := nullif(btrim(coalesce(new.location, '')), '');
  new.cta_label := nullif(btrim(coalesce(new.cta_label, '')), '');
  new.cta_url := nullif(btrim(coalesce(new.cta_url, '')), '');
  new.seo_title := nullif(btrim(coalesce(new.seo_title, '')), '');
  new.seo_description := nullif(btrim(coalesce(new.seo_description, '')), '');
  new.pdf_name := nullif(btrim(coalesce(new.pdf_name, '')), '');

  if new.image_url is not null and new.image_url !~* '^https://[^[:space:]]+alter table public.content_entries
  drop constraint if exists content_entries_input_lengths_check,
  drop constraint if exists content_entries_media_urls_check,
  drop constraint if exists content_entries_cta_url_check;

alter table public.content_entries
  add constraint content_entries_input_lengths_check check (
    char_length(btrim(title)) between 1 and 160
    and char_length(slug) between 1 and 120
    and (summary is null or char_length(summary) <= 500)
    and (body is null or char_length(body) <= 12000)
    and (location is null or char_length(location) <= 160)
    and (cta_label is null or char_length(cta_label) <= 60)
    and (seo_title is null or char_length(seo_title) <= 70)
    and (seo_description is null or char_length(seo_description) <= 160)
    and (pdf_name is null or char_length(pdf_name) <= 255)
  ) not valid,
  add constraint content_entries_media_urls_check check (
    (image_url is null or image_url ~* '^https://[^[:space:]]+$')
    and (pdf_url is null or pdf_url ~* '^https://[^[:space:]]+$')
  ) not valid,
  add constraint content_entries_cta_url_check check (
    cta_url is null
    or cta_url ~* '^https://[^[:space:]]+$'
    or (left(cta_url, 1) = '/' and left(cta_url, 2) <> '//')
  ) not valid;

-- Keep About page payloads bounded and structurally predictable.
alter table public.site_pages
  drop constraint if exists site_pages_content_object_check,
  drop constraint if exists site_pages_content_size_check;

alter table public.site_pages
  add constraint site_pages_content_object_check
    check (jsonb_typeof(content) = 'object') not valid,
  add constraint site_pages_content_size_check
    check (pg_column_size(content) <= 65536) not valid;

-- The anonymous role does not need to inspect the admin allow-list or call its helper.
revoke select on public.site_admins from anon;
revoke execute on function public.is_site_admin() from anon;
grant select on public.site_admins to authenticated;
grant execute on function public.is_site_admin() to authenticated;
 then
    raise exception 'Image links must use https.';
  end if;
  if new.pdf_url is not null and new.pdf_url !~* '^https://[^[:space:]]+alter table public.content_entries
  drop constraint if exists content_entries_input_lengths_check,
  drop constraint if exists content_entries_media_urls_check,
  drop constraint if exists content_entries_cta_url_check;

alter table public.content_entries
  add constraint content_entries_input_lengths_check check (
    char_length(btrim(title)) between 1 and 160
    and char_length(slug) between 1 and 120
    and (summary is null or char_length(summary) <= 500)
    and (body is null or char_length(body) <= 12000)
    and (location is null or char_length(location) <= 160)
    and (cta_label is null or char_length(cta_label) <= 60)
    and (seo_title is null or char_length(seo_title) <= 70)
    and (seo_description is null or char_length(seo_description) <= 160)
    and (pdf_name is null or char_length(pdf_name) <= 255)
  ) not valid,
  add constraint content_entries_media_urls_check check (
    (image_url is null or image_url ~* '^https://[^[:space:]]+$')
    and (pdf_url is null or pdf_url ~* '^https://[^[:space:]]+$')
  ) not valid,
  add constraint content_entries_cta_url_check check (
    cta_url is null
    or cta_url ~* '^https://[^[:space:]]+$'
    or (left(cta_url, 1) = '/' and left(cta_url, 2) <> '//')
  ) not valid;

-- Keep About page payloads bounded and structurally predictable.
alter table public.site_pages
  drop constraint if exists site_pages_content_object_check,
  drop constraint if exists site_pages_content_size_check;

alter table public.site_pages
  add constraint site_pages_content_object_check
    check (jsonb_typeof(content) = 'object') not valid,
  add constraint site_pages_content_size_check
    check (pg_column_size(content) <= 65536) not valid;

-- The anonymous role does not need to inspect the admin allow-list or call its helper.
revoke select on public.site_admins from anon;
revoke execute on function public.is_site_admin() from anon;
grant select on public.site_admins to authenticated;
grant execute on function public.is_site_admin() to authenticated;
 then
    raise exception 'PDF links must use https.';
  end if;
  if new.cta_url is not null
     and new.cta_url !~* '^https://[^[:space:]]+alter table public.content_entries
  drop constraint if exists content_entries_input_lengths_check,
  drop constraint if exists content_entries_media_urls_check,
  drop constraint if exists content_entries_cta_url_check;

alter table public.content_entries
  add constraint content_entries_input_lengths_check check (
    char_length(btrim(title)) between 1 and 160
    and char_length(slug) between 1 and 120
    and (summary is null or char_length(summary) <= 500)
    and (body is null or char_length(body) <= 12000)
    and (location is null or char_length(location) <= 160)
    and (cta_label is null or char_length(cta_label) <= 60)
    and (seo_title is null or char_length(seo_title) <= 70)
    and (seo_description is null or char_length(seo_description) <= 160)
    and (pdf_name is null or char_length(pdf_name) <= 255)
  ) not valid,
  add constraint content_entries_media_urls_check check (
    (image_url is null or image_url ~* '^https://[^[:space:]]+$')
    and (pdf_url is null or pdf_url ~* '^https://[^[:space:]]+$')
  ) not valid,
  add constraint content_entries_cta_url_check check (
    cta_url is null
    or cta_url ~* '^https://[^[:space:]]+$'
    or (left(cta_url, 1) = '/' and left(cta_url, 2) <> '//')
  ) not valid;

-- Keep About page payloads bounded and structurally predictable.
alter table public.site_pages
  drop constraint if exists site_pages_content_object_check,
  drop constraint if exists site_pages_content_size_check;

alter table public.site_pages
  add constraint site_pages_content_object_check
    check (jsonb_typeof(content) = 'object') not valid,
  add constraint site_pages_content_size_check
    check (pg_column_size(content) <= 65536) not valid;

-- The anonymous role does not need to inspect the admin allow-list or call its helper.
revoke select on public.site_admins from anon;
revoke execute on function public.is_site_admin() from anon;
grant select on public.site_admins to authenticated;
grant execute on function public.is_site_admin() to authenticated;

     and not (left(new.cta_url, 1) = '/' and left(new.cta_url, 2) <> '//') then
    raise exception 'Button links must be https links or site-relative paths.';
  end if;

  return new;
end;
$;

drop trigger if exists normalize_content_entry_input on public.content_entries;
create trigger normalize_content_entry_input
before insert or update of title, slug, summary, body, location, cta_label, cta_url, seo_title, seo_description, image_url, pdf_url, pdf_name
on public.content_entries
for each row execute function public.normalize_content_entry_input();

-- Enforce practical content limits and safe link schemes on every dashboard write.
alter table public.content_entries
  drop constraint if exists content_entries_input_lengths_check,
  drop constraint if exists content_entries_media_urls_check,
  drop constraint if exists content_entries_cta_url_check;

alter table public.content_entries
  add constraint content_entries_input_lengths_check check (
    char_length(btrim(title)) between 1 and 160
    and char_length(slug) between 1 and 120
    and (summary is null or char_length(summary) <= 500)
    and (body is null or char_length(body) <= 12000)
    and (location is null or char_length(location) <= 160)
    and (cta_label is null or char_length(cta_label) <= 60)
    and (seo_title is null or char_length(seo_title) <= 70)
    and (seo_description is null or char_length(seo_description) <= 160)
    and (pdf_name is null or char_length(pdf_name) <= 255)
  ) not valid,
  add constraint content_entries_media_urls_check check (
    (image_url is null or image_url ~* '^https://[^[:space:]]+$')
    and (pdf_url is null or pdf_url ~* '^https://[^[:space:]]+$')
  ) not valid,
  add constraint content_entries_cta_url_check check (
    cta_url is null
    or cta_url ~* '^https://[^[:space:]]+$'
    or (left(cta_url, 1) = '/' and left(cta_url, 2) <> '//')
  ) not valid;

-- Keep About page payloads bounded and structurally predictable.
alter table public.site_pages
  drop constraint if exists site_pages_content_object_check,
  drop constraint if exists site_pages_content_size_check;

alter table public.site_pages
  add constraint site_pages_content_object_check
    check (jsonb_typeof(content) = 'object') not valid,
  add constraint site_pages_content_size_check
    check (pg_column_size(content) <= 65536) not valid;

-- The anonymous role does not need to inspect the admin allow-list or call its helper.
revoke select on public.site_admins from anon;
revoke execute on function public.is_site_admin() from anon;
grant select on public.site_admins to authenticated;
grant execute on function public.is_site_admin() to authenticated;
