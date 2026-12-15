-- Expand consent-based first-party analytics with useful, non-identifying behaviour signals.
-- No names, emails, message text, IP addresses, user-agent strings or chatbot content are stored.
alter table public.website_analytics_events
  add column if not exists element_label text,
  add column if not exists content_slug text,
  add column if not exists engagement_seconds smallint,
  add column if not exists scroll_depth smallint,
  add column if not exists language text;

alter table public.website_analytics_events
  drop constraint if exists website_analytics_event_name_check;
alter table public.website_analytics_events
  add constraint website_analytics_event_name_check
  check (event_name in (
    'page_view', 'scroll_depth', 'engagement_milestone',
    'booking_cta_click', 'booking_request_started', 'booking_request_submitted',
    'contact_form_started', 'contact_message_submitted', 'content_cta_click', 'outbound_click'
  ));

alter table public.website_analytics_events
  add constraint website_analytics_element_label_check
  check (element_label is null or char_length(element_label) between 1 and 80);
alter table public.website_analytics_events
  add constraint website_analytics_content_slug_check
  check (content_slug is null or (char_length(content_slug) <= 120 and content_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'));
alter table public.website_analytics_events
  add constraint website_analytics_engagement_seconds_check
  check (engagement_seconds is null or engagement_seconds in (10, 30, 60, 120));
alter table public.website_analytics_events
  add constraint website_analytics_scroll_depth_check
  check (scroll_depth is null or scroll_depth in (25, 50, 75, 90));
alter table public.website_analytics_events
  add constraint website_analytics_language_check
  check (language is null or char_length(language) <= 20);

create index if not exists website_analytics_page_event_created_idx
  on public.website_analytics_events (page_path, event_name, created_at desc);
create index if not exists website_analytics_session_created_idx
  on public.website_analytics_events (session_id, created_at desc);

drop policy if exists "Visitors can submit limited analytics events" on public.website_analytics_events;
create policy "Visitors can submit limited analytics events"
on public.website_analytics_events for insert
to anon, authenticated
with check (
  event_name in (
    'page_view', 'scroll_depth', 'engagement_milestone',
    'booking_cta_click', 'booking_request_started', 'booking_request_submitted',
    'contact_form_started', 'contact_message_submitted', 'content_cta_click', 'outbound_click'
  )
  and char_length(page_path) between 1 and 300
  and left(page_path, 1) = '/'
  and (element_label is null or char_length(element_label) between 1 and 80)
  and (content_slug is null or (char_length(content_slug) <= 120 and content_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'))
  and (engagement_seconds is null or engagement_seconds in (10, 30, 60, 120))
  and (scroll_depth is null or scroll_depth in (25, 50, 75, 90))
  and (language is null or char_length(language) <= 20)
);
