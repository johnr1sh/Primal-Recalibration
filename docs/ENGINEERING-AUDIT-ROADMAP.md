# The Primal Recalibration — Engineering Audit & Delivery Roadmap

**Baseline:** `3e2fdb8a6fb3416e141e3b66fc83745108fbe317`  
**Purpose:** Turn the current marketing site and basic CMS into a dependable coaching-business platform without inventing business claims or introducing unnecessary complexity.

## Executive assessment

The current codebase is a useful Next.js + Supabase foundation. It already has public pages, dynamic content entries, an owner dashboard, contact enquiries, image uploads, metadata, sitemap/robots routes, and a CI build/typecheck workflow.

It is **not yet** the complete system agreed in the client meeting. In particular, the current contact form records a preferred date/time as an enquiry; it does not reserve an available slot, prevent double booking, or send confirmations. There is no chatbot, lead-magnet delivery/consent workflow, or audience analytics product in the current source tree.

## Confirmed audit findings

### P0 — Trust, privacy, and reliability
1. `src/app/contact/contact-form.tsx` writes directly to `contact_enquiries` from the browser. A honeypot exists, but no server-side rate limit or abuse-control layer is visible.
2. Booking is currently a **request**, not a confirmed booking. The UI explains this correctly, but the client meeting calls for an integrated booking system. Do not market it as confirmed scheduling until availability, slot locking, cancellation, and notification flows exist.
3. `src/app/privacy/page.tsx` explicitly identifies itself as a draft and says the owner must complete it before launch. It is not launch-ready legal copy.
4. Lead-magnet marketing consent and unsubscribe handling are not implemented. Do not add automatic marketing emails until consent records, unsubscribe, and suppression are implemented.
5. `supabase/schema.sql` is not fully aligned with the later migrations. The base schema's `is_site_admin()` definition and enquiry insert policy differ from the hardened migration history. Keep one canonical setup path and test a fresh database.
6. Supabase authorization must be checked end-to-end against the deployed database: admin allow/deny, draft visibility, enquiry reads/updates, storage write/delete, and anonymous submission. A source-only review cannot prove live RLS state.

### P1 — Product gaps
1. No chatbot component, server endpoint, knowledge source, escalation path, or conversation management is present in the current source tree.
2. No lead-magnet library, protected/controlled download delivery, consent capture, or download reporting is present.
3. No audience analytics dashboard or privacy-conscious event collection is present.
4. The dashboard currently manages content and enquiries. Booking availability, appointment status, resource management, chatbot knowledge, and analytics are not established features yet.

### P1 — Engineering and release quality
1. `package.json` has no committed lockfile in the repository tree; CI uses `npm install`, which is less reproducible than a committed lockfile with `npm ci`.
2. The workflow runs typecheck and build, but no unit, integration, browser, accessibility, or database-policy tests are configured.
3. `src/app/page.tsx` and `src/components/site-shell.tsx` use remote image URLs through raw `img` tags. Verify ownership/licensing, availability, dimensions, and loading behaviour; then migrate to optimized image handling where appropriate.
4. The site-wide metadata and sitemap default to the intended `.com.au` domain. Confirm canonical host, redirects, domain ownership, and production environment values before launch.
5. Some content dates are formatted in Brisbane time, but dynamic event listings should also be checked for past-event handling and explicit timezone labels.

### P2 — Content and conversion
1. Homepage copy should guide visitors through their situation, John's approach, program details, proof, FAQs, and a clear next step without overloading the page.
2. Program, credentials, testimonials, prices, outcomes, and offers must come from John. Never invent credentials, results, testimonials, scarcity, or clinical claims.
3. Add a small, useful resource library with owner-approved PDFs and clear descriptions.
4. Add structured conversion events only after a privacy notice and analytics decision are agreed.

## Intentional delivery sequence

### Commit 1 — Stabilize the foundation
- Reconcile the canonical Supabase schema with migrations.
- Add a reproducible dependency lockfile and use `npm ci`.
- Add automated tests for public content visibility, admin-only operations, and enquiry submission.
- Add server-side validation and rate limiting for public submissions.
- Add security headers and verify production environment configuration.
- Preserve existing working pages and current visual identity.

### Commit 2 — Booking system
- Add an appointments table with owner-managed availability, duration, timezone, and status.
- Store canonical instants in UTC; present and edit them in `Australia/Brisbane`.
- Enforce slot uniqueness/overlap prevention in the database, not only in the UI.
- Add pending/confirmed/cancelled states, rescheduling, cancellation rules, and owner notifications.
- Add confirmation and reminder email delivery with retries and idempotency.
- Keep a clear distinction between a booking request and a confirmed appointment.

### Commit 3 — Lead magnets and consent
- Add resource records and an owner-managed resource library.
- Add email capture with explicit, optional marketing consent separate from delivery of the requested resource.
- Store consent source, timestamp, purpose, and status.
- Implement unsubscribe and suppression before sending marketing messages.
- Track downloads without exposing private lead information.

### Commit 4 — The Primal Guide chatbot
- Build a clearly identified assistant with a curated, owner-approved knowledge base.
- Support program, process, event, booking, and FAQ questions.
- Provide a human handoff and lead capture only when appropriate.
- Do not collect sensitive health details or promise outcomes.
- Add abuse limits, safe fallback behaviour, retention controls, and admin visibility.
- Select an AI provider and operating budget with the owner before enabling paid inference.

### Commit 5 — Dashboard and audience insights
- Add booking calendar and availability management.
- Add resources, chatbot knowledge, and consent/subscriber management.
- Add funnel reporting: page visits, resource views/downloads, booking starts, booking completions, and enquiry outcomes.
- Use aggregate reporting by default; restrict personal lead data to authorized admins.

### Commit 6 — Launch hardening
- Complete mobile, keyboard, screen-reader, reduced-motion, and form error-state testing.
- Verify metadata, canonical URLs, redirects, sitemap, robots, structured data, and search console setup.
- Run dependency/security checks, RLS tests, backup/restore checks, and production smoke tests.
- Confirm domain DNS, sender domain, email deliverability, privacy policy, owner-approved content, and Vercel commercial plan.

## Acceptance criteria

- A fresh environment can be installed reproducibly and built from the lockfile.
- Anonymous visitors can read only published content and submit a valid enquiry; they cannot read or mutate private records.
- Only the configured site owner can manage content, enquiries, media, availability, bookings, and private leads.
- Booking slots cannot be double-booked under concurrent requests.
- Every marketing email has recorded consent and a working unsubscribe/suppression path.
- Chatbot answers are grounded in approved business content and have a human fallback.
- No unverified claims, placeholder legal text, fabricated testimonials, or sample analytics are exposed as real business information.
- Production build, automated tests, and browser smoke tests pass before release.

## External constraints to confirm

- Owner supplies final programs, pricing, audience, approved photos, testimonials/permissions, PDF resources, availability, booking duration, contact details, and the domain-provider invitation.
- Confirm the production Vercel plan with the owner. Vercel's Hobby plan is restricted to personal, non-commercial use; do not promise a commercial client site will be hosted free.
- Confirm AI provider, email provider, analytics approach, retention periods, and any third-party data processing before enabling those systems.

## Reference guidance
- Vercel Hobby plan: https://vercel.com/docs/plans/hobby
- Vercel Pro plan: https://vercel.com/docs/plans/pro-plan
- OAIC AI and privacy guidance: https://www.oaic.gov.au/privacy/privacy-guidance-for-organisations-and-government-agencies/guidance-on-privacy-and-the-use-of-commercially-available-ai-products
- Australian Government email/SMS marketing guidance: https://business.gov.au/marketing-and-advertising/promoting-your-business-by-email-or-text-messages
