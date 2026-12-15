-- Index the public list queries and the owner dashboard's date-ordered lists.
create index if not exists content_entries_public_date_idx
  on public.content_entries (entry_type, published_at desc)
  where published = true;

create index if not exists content_entries_admin_created_idx
  on public.content_entries (created_at desc);

create index if not exists contact_enquiries_admin_created_idx
  on public.contact_enquiries (created_at desc);
