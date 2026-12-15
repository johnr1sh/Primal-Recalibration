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
      supabase.from('contact_enquiries').select('enquiry_type,booking_status,status,created_at').gte('created_at', since).limit(5000),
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
    const bookings = enquiries.filter((item) => item.enquiry_type === 'booking');
    const messages = enquiries.filter((item) => item.enquiry_type !== 'booking');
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
    // Use the AI Studio Developer API explicitly. Try the current stable endpoint first,
    // then the documented beta endpoint and a lighter model if the model/version is unavailable.
    const modelAttempts: { model: string; apiVersion: 'v1' | 'v1beta' }[] = [
      { model: 'gemini-3.8-flash', apiVersion: 'v1' },
      { model: 'gemini-3.8-flash', apiVersion: 'v1beta' },
      { model: 'gemini-3.5-flash-lite', apiVersion: 'v1beta' },
    ];
    const prompt = 'Review this business snapshot and give the owner a useful, honest check-in.\\n\\n' + JSON.stringify(metrics);
    const systemInstruction = [
      'You are the private Business Assistant for The Primal Recalibration, a coaching business led by John England in Queensland, Australia.',
      'Help the owner understand how the website is supporting the business, choose sensible next actions, and identify concrete work the website developer can do.',
      'Use only the supplied metrics and confirmed website context. Do not invent revenue, sales, profit, customer identity, conversion causes, campaign results, capacity, or business outcomes.',
      'The analytics are consent-based and aggregate. Zero analytics may mean visitors did not consent or tracking has not collected enough data; do not claim there were no visitors.',
      'A booking request is an enquiry, not a confirmed appointment. Distinguish requests received from confirmed and completed bookings.',
      'Clearly label observations supported by the data and hypotheses that need testing. If the sample is small or data is missing, say so plainly.',
      'Prioritise 3 practical actions for the next 7 days. For each, explain why it matters and what the developer can implement or check. Include one owner action that does not require development when appropriate.',
      'Use these plain-text sections: BUSINESS PICTURE; WHAT THE DATA SUGGESTS; NEXT STEPS; HOW THE DEVELOPER CAN HELP; WHAT TO MEASURE NEXT.',
      'Keep the tone hopeful, warm and genuinely encouraging, but never exaggerate. Never call the business popular, successful, growing, or failing unless the supplied evidence supports that exact conclusion. Be honest about small samples, missing consent-based analytics, and uncertainty. Pair concerns with practical next steps. Use everyday language, explain any necessary technical term, and keep the review concise at about 150 to 220 words. Do not expose or repeat raw JSON.',
    ].join('\\n');

    let response: { text?: string | null } | null = null;
    let lastModelError: unknown = null;
    for (let index = 0; index < modelAttempts.length; index += 1) {
      const attempt = modelAttempts[index];
      try {
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          enterprise: false,
          vertexai: false,
          apiVersion: attempt.apiVersion,
        });
        response = await ai.models.generateContent({
          model: attempt.model,
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            systemInstruction,
            maxOutputTokens: 850,
            httpOptions: {
              timeout: 25000,
              retryOptions: {
                attempts: 2,
                initialDelay: 0.5,
                maxDelay: 2,
                expBase: 2,
                jitter: 0.35,
                httpStatusCodes: [408, 429, 500, 502, 503, 504, 529],
              },
            },
          },
        });
        if (index > 0) {
          console.warn('[business-assistant] Gemini fallback succeeded:', {
            model: attempt.model,
            apiVersion: attempt.apiVersion,
          });
        }
        break;
      } catch (modelError) {
        lastModelError = modelError;
        const detail = modelError instanceof Error ? modelError.message : String(modelError);
        const modelUnavailable = /404|NOT_FOUND|not found|unsupported model|model.{0,40}(unavailable|not supported)/i.test(detail);
        if (!modelUnavailable || index === modelAttempts.length - 1) throw modelError;
        console.warn('[business-assistant] Gemini model or API version unavailable; trying fallback:', {
          model: attempt.model,
          apiVersion: attempt.apiVersion,
        });
      }
    }
    if (!response) throw lastModelError instanceof Error ? lastModelError : new Error('Gemini returned no response.');
    const report = response.text?.trim();
    if (!report) return json({ error: 'The assistant returned an empty review. Please try again.' }, 502);
    return json({ report, generatedAt: now.toISOString() });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const status = typeof error === 'object' && error !== null && 'status' in error ? String((error as { status?: unknown }).status ?? '') : '';
    console.error('[business-assistant] Review failed:', { status, message });
    const lower = `${status} ${message}`.toLowerCase();
    const userMessage = /api key|unauthenticated|permission denied|403|401|project.{0,30}denied/.test(lower)
      ? 'The Gemini connection was rejected. Ask the developer to check the AI Studio API key restrictions and project access.'
      : /quota|resource_exhausted|rate.?limit|429/.test(lower)
        ? 'The AI service has reached its current usage limit. Please try again later or ask the developer to check the API quota.'
        : /model|not found|404/.test(lower)
          ? 'Neither available Gemini model endpoint could serve this request. Ask the developer to check the model access enabled for the AI Studio project.'
          : /503|unavailable|high demand|overloaded|timeout|deadline exceeded|econnreset|502/.test(lower)
            ? 'The AI service is temporarily busy. Please try again in a moment.'
            : /invalid argument|unsupported|400/.test(lower)
              ? 'The AI request settings need an update. Ask the developer to check the Gemini configuration.'
              : 'The business review could not be completed. Please try again. If it keeps failing, ask the developer to check the AI service logs.';
    return json({ error: userMessage }, 502);
  }
}
