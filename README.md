# Northline Coaching Studio Demo

A responsive Next.js website demonstration with a Supabase-powered content manager, booking-request workflow, Gemini-backed visitor assistant, private Sage admin assistant, consent-based analytics and system health checks.

Northline Coaching Studio and Alex Morgan are fictional sample identities. Sample events, offers, articles and business details are illustrative only. Replace them with approved information before using this project for a real business.

## Local development

1. Use Node.js 22 or later.
2. Copy .env.example to .env.local.
3. Add the Supabase URL and publishable/anon key.
4. Add a Gemini API key from Google AI Studio as GEMINI_API_KEY.
5. Set GEMINI_ADMIN_MODEL to gemini-4-hydrogen for the private Sage assistant; GEMINI_MODEL remains the public visitor assistant model.
6. Run npm install, then npm run dev.
6. Open http://localhost:3000.

## Application features

- Public pages for Home, About, Coaching, Events, Offers, Insights, Contact and Privacy.
- Integrated booking-request and general enquiry forms.
- Supabase-backed content management for events, offers and articles.
- Private admin dashboard with booking and enquiry management, calendar, media uploads, PDF resources and About page editor.
- Gemini-powered visitor assistant and private Sage assistant using the stateless Gemini Interactions API, tool calling and approval-controlled task execution.
- Consent-based first-party analytics and System Health page.
- Page metadata, structured data, sitemap, robots rules and llms.txt.

A booking form submission is a request, not an automatically confirmed appointment. The site administrator must review and follow up. The sample business profile and content are not real services, testimonials, qualifications or guarantees.

## Supabase setup

1. Create a Supabase project.
2. Run supabase/schema.sql for the base schema.
3. Apply the migrations in supabase/migrations in timestamp order.
4. Create an administrator account in Supabase Authentication.
5. Add that user's UUID to public.site_admins.
6. Add the required environment variables to local development and Vercel.

The site-media bucket serves public website media. Keep upload and delete access restricted to site administrators.

## Deployment

Set NEXT_PUBLIC_SITE_URL to the actual deployment origin. Verify Supabase, Gemini, authentication, booking requests, content publishing, storage permissions and analytics consent before using the site with real visitors.

## Sage AI

See [docs/ADMIN_SAGE.md](docs/ADMIN_SAGE.md) for the Gemini Interactions API setup, model configuration, task approvals, privacy safeguards and verification checklist.

## AI coding agents

Repository-wide instructions for compatible coding agents are in AGENTS.md. GitHub Copilot also receives matching guidance from .github/copilot-instructions.md.
