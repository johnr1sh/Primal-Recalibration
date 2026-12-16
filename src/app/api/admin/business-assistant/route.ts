import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
function json(body: Record<string, unknown>, status = 200) { return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store, max-age=0' } }); }

export async function POST(request: Request) {
  try {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'Forbidden request.' }, 403);
  if (!process.env.GEMINI_API_KEY) return json({ error: 'The AI service is not configured. Ask the developer to check the Gemini API configuration.' }, 503);
  const supabase = await createSupabaseServerClient();
  if (!supabase) return json({ error: 'The website database is not configured.' }, 503);
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return json({ error: 'Please sign in to the admin dashboard again.' }, 401);
  const { data: allowed, error: permissionError } = await supabase.rpc('is_site_admin');
  if (permissionError || allowed !== true) return json({ error: 'You do not have permission to run this business review.' }, 403);
    const now = new Date();
    const since = new Date(now.getTime() - 30 * 86400000).toISOString();
    const [analyticsResult, enquiryResult, contentResult] = await Promise.all([
      supabase.from('website_analytics_events').select('event_name,page_path,visitor_id,session_id,device_type,created_at,referrer_domain,utm_source,utm_campaign,scroll_depth,engagement_seconds').gte('created_at', since).order('created_at', { ascending: false }).limit(20000),
      supabase.from('contact_enquiries').select('enquiry_type,booking_status,status,created_at,message').gte('created_at', since).limit(5000),
      supabase.from('content_entries').select('entry_type,published,created_at,updated_at').limit(1000),
    ]);
    if (analyticsResult.error || enquiryResult.error || contentResult.error) {
      console.error('[business-assistant] Data query failed:', analyticsResult.error || enquiryResult.error || contentResult.error);
      return json({ error: 'Some business records could not be read. Refresh your admin session and try again.' }, 500);
    }
    const events = analyticsResult.data || [];
    const enquiries = enquiryResult.data || [];
    const entries = contentResult.data || [];
    const pageViews = events.filter((event) => event.event_name === 'page_view');
    const unique = (values: (string | null)[]) => new Set(values.filter((value): value is string => Boolean(value))).size;
    const countEvent = (name: string) => events.filter((event) => event.event_name === name).length;
    const isBookingEnquiry = (item: (typeof enquiries)[number]) => item.enquiry_type === 'booking' || Boolean(item.message?.startsWith('BOOKING REQUEST'));
    const bookings = enquiries.filter(isBookingEnquiry);
    const messages = enquiries.filter((item) => !isBookingEnquiry(item));
    const group = (values: string[]) => { const counts = new Map<string, number>(); values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1)); return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, count]) => ({ label, count })); };
    const metrics = {
      period: 'Last 30 days',
      pageViews: pageViews.length,
      uniquePseudonymousVisitors: unique(pageViews.map((event) => event.visitor_id)),
      sessions: unique(pageViews.map((event) => event.session_id)),
      mobilePageViews: pageViews.filter((event) => event.device_type === 'mobile').length,
      bookingCtaClicks: countEvent('booking_cta_click'),
      bookingRequestsSubmitted: countEvent('booking_request_submitted'),
      bookingRequestsReceived: bookings.length,
      pendingBookings: bookings.filter((item) => !item.booking_status || item.booking_status === 'pending').length,
      confirmedBookings: bookings.filter((item) => item.booking_status === 'confirmed').length,
      completedBookings: bookings.filter((item) => item.booking_status === 'completed').length,
      declinedBookings: bookings.filter((item) => item.booking_status === 'declined').length,
      messagesReceived: messages.length,
      newMessages: messages.filter((item) => item.status === 'new').length,
      publishedContent: entries.filter((item) => item.published).length,
      draftContent: entries.filter((item) => !item.published).length,
      contentByType: { events: entries.filter((item) => item.entry_type === 'event' && item.published).length, offers: entries.filter((item) => item.entry_type === 'special' && item.published).length, insights: entries.filter((item) => item.entry_type === 'article' && item.published).length },
      topPages: group(pageViews.map((event) => event.page_path || '/')),
      trafficSources: group(pageViews.map((event) => event.utm_source || event.referrer_domain || 'Direct / unknown')),
      engagementMilestones: events.filter((event) => event.event_name === 'engagement_milestone').length,
      bookingFormStarts: unique(events.filter((event) => event.event_name === 'booking_request_started').map((event) => event.session_id)),
    };
    const prompt = 'Review this business snapshot and give the owner a useful, honest check-in.\n\n' + JSON.stringify(metrics);
    const systemInstruction = [
      'You are the private Business Assistant for The Primal Recalibration, a coaching business led by John England in Queensland, Australia.',
      'Help the owner understand how the website is supporting the business, choose sensible next actions, and identify concrete work the website developer can do.',
      'Use only the supplied metrics and confirmed website context. Do not invent revenue, sales, profit, customer identity, conversion causes, campaign results, capacity, or business outcomes.',
      'The analytics are consent-based and aggregate. Zero analytics may mean visitors did not consent or tracking has not collected enough data; do not claim there were no visitors.',
      'A booking request is an enquiry, not a confirmed appointment. Distinguish requests received from confirmed and completed bookings.',
      'Clearly separate measured facts from hypotheses. For every factual number, name its source in plain language: website analytics, booking/enquiry records, or published content records. Never describe a hypothesis as a finding. If the sample is small or data is missing, say so plainly.',
      'Do not output Markdown syntax or formatting characters such as #, ##, **, *, backticks, or Markdown list markers. Use the exact plain-text section labels requested below, followed by short readable paragraphs. Do not invent source labels, counts, or causes.',
      'Prioritise 3 practical actions for the next 7 days. For each, explain why it matters and what the developer can implement or check. Include one owner action that does not require development when appropriate.',
      'Use these plain-text sections: BUSINESS PICTURE; WHAT THE DATA SUGGESTS; NEXT STEPS; HOW THE DEVELOPER CAN HELP; WHAT TO MEASURE NEXT.',
      'Keep the tone hopeful, warm and genuinely encouraging, but never exaggerate. Never call the business popular, successful, growing, or failing unless the supplied evidence supports that exact conclusion. Be honest about small samples, missing consent-based analytics, and uncertainty. Pair concerns with practical next steps. Use everyday language, explain any necessary technical term, and keep the review concise at about 150 to 220 words. Do not expose or repeat raw JSON.',
    ].join('\n');

    // Use the same SDK, retry behaviour, and model fallback strategy as the public chatbot.
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        retryOptions: {
          attempts: 2,
          initialDelay: 0.5,
          maxDelay: 1.5,
          expBase: 2,
          jitter: 0.35,
          httpStatusCodes: [408, 429, 500, 502, 503, 504, 529],
        },
      },
    });
    const configuredModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash';
    const fallbackModel = configuredModel === 'gemini-3.5-flash-lite'
      ? 'gemini-3.8-flash'
      : 'gemini-3.5-flash-lite';
    const modelSequence = [...new Set([configuredModel, fallbackModel])];
    let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null = null;
    let lastModelError: unknown = null;

    for (const model of modelSequence) {
      try {
        response = await ai.models.generateContent({
          model,
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            systemInstruction,
            temperature: 0.4,
            maxOutputTokens: 850,
            httpOptions: {
              timeout: 30000,
              retryOptions: {
                attempts: 1,
                initialDelay: 0.25,
                maxDelay: 0.6,
                expBase: 2,
                jitter: 0.25,
                httpStatusCodes: [408, 429, 500, 502, 503, 504, 529],
              },
            },
          },
        });
        if (model !== configuredModel) {
          console.warn('[business-assistant] Primary Gemini model unavailable; fallback model replied:', model);
        }
        break;
      } catch (modelError) {
        lastModelError = modelError;
        const modelDetail = modelError instanceof Error ? modelError.message : String(modelError);
        const retryableOrUnavailable = /404|NOT_FOUND|not found|unsupported model|429|RESOURCE_EXHAUSTED|408|500|502|503|504|529|UNAVAILABLE/i.test(modelDetail);
        if (!retryableOrUnavailable) throw modelError;
        console.warn('[business-assistant] Gemini model attempt failed; checking fallback:', model);
      }
    }

    if (!response) {
      const failureDetail = lastModelError instanceof Error ? lastModelError.message : String(lastModelError);
      console.error('[business-assistant] All configured Gemini models failed:', failureDetail);
      throw lastModelError instanceof Error ? lastModelError : new Error('All configured Gemini models failed.');
    }
    const report = response.text?.trim();
    if (!report) return json({ error: 'The assistant returned an empty review. Please try again.' }, 502);
    const evidence = {
      period: 'Last 30 days',
      analyticsEvents: events.length,
      pageViews: metrics.pageViews,
      uniquePseudonymousVisitors: metrics.uniquePseudonymousVisitors,
      sessions: metrics.sessions,
      mobilePageViews: metrics.mobilePageViews,
      bookingCtaClicks: metrics.bookingCtaClicks,
      bookingFormStarts: metrics.bookingFormStarts,
      bookingRequestsSubmitted: metrics.bookingRequestsSubmitted,
      bookingRequestsReceived: metrics.bookingRequestsReceived,
      pendingBookings: metrics.pendingBookings,
      confirmedBookings: metrics.confirmedBookings,
      completedBookings: metrics.completedBookings,
      messagesReceived: metrics.messagesReceived,
      publishedContent: metrics.publishedContent,
      draftContent: metrics.draftContent,
      sources: ['website_analytics_events', 'contact_enquiries', 'content_entries'],
    };
    return json({ report, generatedAt: now.toISOString(), evidence });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const status = typeof error === 'object' && error !== null && 'status' in error ? String((error as { status?: unknown }).status ?? '') : '';
    const lower = `${status} ${message}`.toLowerCase();
    const safeMessage = message.replace(/key=[^&\s]+/gi, 'key=[redacted]');
    console.error('[business-assistant] Review failed:', { status, message: safeMessage });
    const userMessage = /permission_denied|project.{0,40}(denied|restricted)|access.{0,20}denied|403/.test(lower)
      ? 'Google is denying Gemini generation for this AI Studio project. Check the project status and quota tier in AI Studio, complete any required account verification, and contact Google support if the project is marked restricted.'
      : /api key|unauthenticated|invalid.{0,20}key|401/.test(lower)
        ? 'The Gemini API key was rejected. Create or select a valid AI Studio key for the intended project and update GEMINI_API_KEY in the production environment.'
        : /quota|resource_exhausted|rate.?limit|429/.test(lower)
          ? 'The Gemini project has reached its current usage limit. Check the AI Studio rate-limit page and billing tier, then retry when quota is available.'
          : /model|not found|404/.test(lower)
            ? 'The model returned by Google is not available for generation on this project. Check model access and the project’s AI Studio rate limits.'
            : /location|region|user location|failed_precondition/.test(lower)
              ? 'Google rejected this request because of a project or account eligibility requirement. Check the AI Studio project notices and account verification.'
              : /503|unavailable|high demand|overloaded|timeout|deadline exceeded|econnreset|502/.test(lower)
                ? 'The Gemini service is temporarily unavailable. Please try again in a moment.'
                : /invalid argument|unsupported|400/.test(lower)
                  ? 'Google rejected the Gemini request format. Ask the developer to review the API response details.'
                  : 'The business review could not be completed. Please try again. If it keeps failing, check the server logs for the Gemini API status.';
    return json({ error: userMessage }, 502);
  }
}
