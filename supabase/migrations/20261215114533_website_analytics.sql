-- Consent-based, first-party website analytics. No names, emails, message text, IPs or user-agent strings are collected.
create table if not exists public.website_analytics_events (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null,
  session_id uuid not null,
  event_name text not null,
  page_path text not null,
  referrer_domain text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  device_type text not null default 'unknown',
  created_at timestamptz not null default now(),
  constraint website_analytics_event_name_check check (event_name in ('page_view', 'booking_cta_click', 'booking_request_submitted')),
  constraint website_analytics_page_path_check check (char_length(page_path) between 1 and 300 and left(page_path, 1) = '/'),
  constraint website_analytics_referrer_check check (referrer_domain is null or char_length(referrer_domain) <= 160),
  constraint website_analytics_utm_lengths_check check (
    (utm_source is null or char_length(utm_source) <= 120) and
    (utm_medium is null or char_length(utm_medium) <= 120) and
    (utm_campaign is null or char_length(utm_campaign) <= 120)
  ),
  constraint website_analytics_device_check check (device_type in ('mobile', 'tablet', 'desktop', 'unknown'))
);

create index if not exists website_analytics_created_at_idx on public.website_analytics_events (created_at desc);
create index if not exists website_analytics_event_created_at_idx on public.website_analytics_events (event_name, created_at desc);
create index if not exists website_analytics_visitor_created_at_idx on public.website_analytics_events (visitor_id, created_at desc);

alter table public.website_analytics_events enable row level security;
revoke all on public.website_analytics_events from public, anon, authenticated;
grant insert on public.website_analytics_events to anon, authenticated;
grant select on public.website_analytics_events to authenticated;

drop policy if exists "Visitors can submit limited analytics events" on public.website_analytics_events;
create policy "Visitors can submit limited analytics events"
on public.website_analytics_events for insert
to anon, authenticated
with check (
  event_name in ('page_view', 'booking_cta_click', 'booking_request_submitted')
  and char_length(page_path) between 1 and 300
  and left(page_path, 1) = '/'
);

drop policy if exists "Site admins can read analytics" on public.website_analytics_events;
create policy "Site admins can read analytics"
on public.website_analytics_events for select
to authenticated
using (public.is_site_admin());

comment on table public.website_analytics_events is 'Consent-based first-party website analytics. Contains pseudonymous visitor/session IDs and coarse navigation metrics only; never customer form content.';
