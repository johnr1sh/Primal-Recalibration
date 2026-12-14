-- Normalize old text-based booking requests into their structured appointment time.
update public.contact_enquiries
set preferred_at = (
  substring(message from 'Preferred date: ([0-9]{4}-[0-9]{2}-[0-9]{2})')
  || ' ' ||
  substring(message from 'Preferred time: ([0-9]{2}:[0-9]{2})')
)::timestamp at time zone 'Australia/Brisbane',
    timezone = 'Australia/Brisbane'
where enquiry_type = 'booking'
  and preferred_at is null
  and message ~ 'Preferred date: [0-9]{4}-[0-9]{2}-[0-9]{2}'
  and message ~ 'Preferred time: [0-9]{2}:[0-9]{2}';
