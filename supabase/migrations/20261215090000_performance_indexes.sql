-- Support admin list ordering and status filters without changing existing rows.
create index if not exists content_entries_admin_created_idx
  on public.content_entries (created_at desc);

create index if not exists contact_enquiries_admin_created_idx
  on public.contact_enquiries (created_at desc);

create index if not exists contact_enquiries_message_status_created_idx
  on public.contact_enquiries (status, created_at desc)
  where enquiry_type = 'message';

create index if not exists contact_enquiries_booking_status_created_idx
  on public.contact_enquiries (booking_status, created_at desc)
  where enquiry_type = 'booking';
