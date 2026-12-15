# The Primal Recalibration

A responsive Next.js website with a Supabase-powered content manager and a Gemini-backed AI receptionist.

## Local development

1. Use Node.js 22 or later.
2. Copy .env.example to .env.local.
3. Add the Supabase URL and anon key.
4. Add a Gemini API key from Google AI Studio as GEMINI_API_KEY.
5. Run npm install, then npm run dev.
6. Open http://localhost:3000.

## AI receptionist

The site-wide chat widget uses Google's official @google/genai SDK and keeps the API key on the server. The assistant is grounded in confirmed website information and does not invent programme details, prices, qualifications, availability, outcomes or testimonials.

Add GEMINI_API_KEY to Vercel Project Settings → Environment Variables for Production (and Preview/Development as needed). Do not use a NEXT_PUBLIC_ name for the key.

The booking form creates a request, not an automatically confirmed appointment. It records the preferred time in Queensland time. The admin workspace lets the owner confirm, decline or complete requests, and the database prevents two confirmed requests from occupying the same exact time. The owner must still contact the visitor. No calendar sync or automatic availability schedule is configured.

Microphone input uses browser speech recognition where supported. It transcribes speech into the message field; it is not a live audio call.

## Supabase setup

1. Create a Supabase project.
2. Run supabase/schema.sql for the base schema.
3. Apply the migrations in supabase/migrations in timestamp order.
4. Create the owner's user account in Supabase Authentication.
5. Add that user's UUID to public.site_admins.
6. Add environment variables to local development and Vercel.

The admin workspace is at /admin. It includes an overview, booking requests, visitor messages, event/offer/article management, image and PDF attachments, and an editable About page with a downloadable PDF. Supabase Row Level Security protects admin actions. The site-media bucket is public for serving website images and PDFs; only site administrators can upload or remove objects.

## Website structure

Home, About, Coaching, Events, Specials, Insights and Contact. Published content entries receive SEO-friendly URLs and are included in the sitemap.

## Launch checklist

- Review all draft copy with the owner.
- Replace temporary photography with owner-approved/licensed imagery.
- Confirm the founder bio, coaching details, contact channels, offers and event details.
- Verify GEMINI_API_KEY in Vercel before advertising the AI receptionist as active.
- Set NEXT_PUBLIC_SITE_URL to the live domain.
- Verify the domain in Google Search Console and submit /sitemap.xml.
- Test enquiry handling, mobile layouts, page indexing and Core Web Vitals.


## AI coding agents

Repository-wide instructions for compatible coding agents are in [AGENTS.md](AGENTS.md). GitHub Copilot also receives the matching guidance from [.github/copilot-instructions.md](.github/copilot-instructions.md).

The official [Base44 agent skills](https://github.com/base44/skills) can be installed when a task actually involves Base44:

```bash
npx skills add base44/skills
```

This repository is currently a Next.js + Supabase + Gemini project, not a Base44 app. The agent instructions deliberately prevent Base44-specific guidance from changing the existing architecture unless that is explicitly requested.
