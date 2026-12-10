# The Primal Recalibration

A responsive website redesign built with Next.js 15, React 19, TypeScript and Supabase. Includes content management for events, specials and insights.

## Local development
1. Install Node.js 20.9 or later.
2. Copy .env.example to .env.local.
3. Add your Supabase project URL and public anon key.
4. Run npm install, then npm run dev.
5. Open http://localhost:3000.

## Supabase setup
1. Create a Supabase project.
2. Run supabase/schema.sql in the SQL Editor.
3. Create the owner's user account in Supabase Authentication.
4. Copy that user's UUID from Authentication > Users.
5. Run the admin grant SQL at the bottom of supabase/schema.sql, replacing OWNER_AUTH_USER_UUID.
6. Add the environment variables to local development and Vercel.

The content manager is at /admin. It supports creating, editing, publishing and deleting events, specials and articles, including image uploads.

## Website structure
Home, About, Coaching, Events, Specials, Insights and Contact. Published content entries receive their own SEO-friendly URL and are included in the sitemap.

## Launch checklist
- Review all draft copy with the owner.
- Replace temporary landscape photography with owner-approved/licensed imagery.
- Confirm the founder bio, coaching details, contact channels, offers and event details.
- Set NEXT_PUBLIC_SITE_URL to the live domain.
- Verify the domain in Google Search Console and submit /sitemap.xml.
- Add redirects from old URLs before switching the current website.
- Test enquiry handling, mobile layouts, page indexing and Core Web Vitals.

## Source content note
The supplied live website exposed its page title but not its page body, original image files or asset URLs to the browser retrieval available during this build. This redesign therefore uses newly drafted copy and temporary editorial imagery. It does not claim to have extracted the original website's text or photographs. No testimonials, credentials, outcomes, event dates or limited-time offers have been invented.
