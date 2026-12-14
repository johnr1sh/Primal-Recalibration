# The Primal Recalibration

A responsive Next.js website with a Supabase-powered content manager and a Gemini-backed AI receptionist.

## Local development

1. Use Node.js 22 or later.
2. Copy `.env.example` to `.env.local`.
3. Add the Supabase URL and anon key.
4. Add a Gemini API key from Google AI Studio as `GEMINI_API_KEY`.
5. Run `npm install`, then `npm run dev`.
6. Open http://localhost:3000.

## AI receptionist

The site-wide chat widget is styled from the supplied Pure Life Force chat-widget capture and adapted to The Primal Recalibration brand. It supports text chat, suggested starter questions, a booking link and optional browser speech-to-text input.

The server endpoint is `POST /api/chat`. It uses Google's official `@google/genai` SDK and keeps the API key on the server. The default model is `gemini-3.8-flash`; set `GEMINI_MODEL` to override it. The endpoint uses bounded exponential-backoff retries for transient Gemini failures and fails over between `gemini-3.8-flash` and `gemini-3.5-flash-lite` when a model is unavailable or overloaded. The browser never receives the Gemini API key.

Add `GEMINI_API_KEY` to Vercel Project Settings → Environment Variables for Production (and Preview/Development as needed), then redeploy. Do not use a `NEXT_PUBLIC_*` name for the key.

The assistant is grounded in confirmed website information. It does not invent programme details, prices, qualifications, availability, outcomes or testimonials. The booking form sends a request and does not automatically confirm an appointment. Chat messages are not written to the site's Supabase database by this feature. Requests are sent to Google's Gemini API for response generation. The current lightweight request throttle is per serverless instance; use a shared rate-limit service before high-volume public launch.

Microphone input uses browser speech recognition where supported. It transcribes speech into the message field; it is not a live audio call.

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor.
3. Create the owner's user account in Supabase Authentication.
4. Copy that user's UUID from Authentication → Users.
5. Run the admin grant SQL at the bottom of `supabase/schema.sql`, replacing `OWNER_AUTH_USER_UUID`.
6. Add the environment variables to local development and Vercel.

The content manager is at `/admin`. It supports creating, editing, publishing and deleting events, specials and articles, including image uploads.

## Website structure

Home, About, Coaching, Events, Specials, Insights and Contact. Published content entries receive their own SEO-friendly URL and are included in the sitemap.

## Launch checklist

- Review all draft copy with the owner.
- Replace temporary landscape photography with owner-approved/licensed imagery.
- Confirm the founder bio, coaching details, contact channels, offers and event details.
- Add and verify `GEMINI_API_KEY` in Vercel before advertising the AI receptionist as active.
- Set `NEXT_PUBLIC_SITE_URL` to the live domain.
- Verify the domain in Google Search Console and submit `/sitemap.xml`.
- Add redirects from old URLs before switching the current website.
- Test enquiry handling, mobile layouts, page indexing and Core Web Vitals.

## Source content note

The supplied website reference captures informed the visual layout and the supplied Pure Life Force chat-widget capture informed the receptionist interface. The existing site copy, Supabase content, enquiry flow and current brand assets have been retained. No testimonials, credentials, outcomes, event dates or limited-time offers have been invented.
