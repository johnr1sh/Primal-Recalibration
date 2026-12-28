import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Check = { id: string; label: string; status: 'healthy' | 'warning' | 'error'; detail: string; };
function response(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store, max-age=0' } });
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return response({ error: 'The website database is not configured.' }, 503);

  const { data: userData, error: authError } = await supabase.auth.getUser();
  if (authError || !userData.user) return response({ error: 'Please sign in to the admin dashboard again.' }, 401);
  const { data: allowed, error: permissionError } = await supabase.rpc('is_site_admin');
  if (permissionError || allowed !== true) return response({ error: 'You do not have permission to view system health.' }, 403);

  const checks: Check[] = [];
  const now = Date.now();
  const monthStart = new Date(now - 30 * 86400000).toISOString();

  const [database, enquiries, authCheck, storage, usage, analytics] = await Promise.all([
    supabase.from('content_entries').select('id', { count: 'exact', head: true }),
    supabase.from('contact_enquiries').select('id', { count: 'exact', head: true }),
    supabase.rpc('is_site_admin'),
    // The server client uses the signed-in user's anon-key session, not a service-role key.
    // Listing all buckets requires storage.buckets access; listing this public bucket only
    // requires the existing SELECT policy on storage.objects.
    supabase.storage.from('site-media').list('', { limit: 1 }),
    supabase.from('admin_ai_messages').select('created_at').eq('user_id', userData.user.id).eq('role', 'user').gte('created_at', monthStart).order('created_at', { ascending: true }).limit(5000),
    supabase.from('website_analytics_events').select('id', { count: 'exact', head: true }).gte('created_at', monthStart),
  ]);

  checks.push({ id: 'database', label: 'Website database', status: database.error || enquiries.error ? 'error' : 'healthy', detail: database.error || enquiries.error ? 'Could not read website content or enquiries.' : 'Content and booking/message records are responding.' });
  checks.push({ id: 'auth', label: 'Admin authentication', status: authCheck.error || authCheck.data !== true ? 'error' : 'healthy', detail: authCheck.error || authCheck.data !== true ? 'Admin permission check failed.' : 'Your admin session and permission are valid.' });
  checks.push({ id: 'analytics', label: 'Website analytics', status: analytics.error ? 'error' : 'healthy', detail: analytics.error ? 'Could not read recent analytics events.' : 'Analytics event records are responding.' });

  checks.push({ id: 'storage', label: 'Media storage', status: storage.error ? 'error' : 'healthy', detail: storage.error ? 'Could not access the site-media bucket. Check its storage permissions.' : 'The site-media bucket is available and its contents can be listed.' });

  const apiKey = process.env.GEMINI_API_KEY;
  const configuredModel = process.env.GEMINI_ADMIN_MODEL?.trim() || 'gemini-4-hydrogen';
  let aiStatus: Check['status'] = 'warning';
  let aiDetail = apiKey ? 'The API key is configured, but provider access has not been verified.' : 'GEMINI_API_KEY is not configured.';
  if (apiKey) {
    try {
      const modelResponse = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', {
        headers: { 'x-goog-api-key': apiKey },
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      if (modelResponse.ok) {
        const payload = await modelResponse.json() as { models?: Array<{ name?: string }> };
        const modelName = configuredModel.startsWith('models/') ? configuredModel : 'models/' + configuredModel;
        const available = (payload.models || []).some(model => model.name === modelName);
        aiStatus = available ? 'healthy' : 'warning';
        aiDetail = available ? configuredModel + ' is available to this API key.' : 'Gemini is reachable, but the configured model was not listed. Check GEMINI_ADMIN_MODEL.';
      } else {
        aiStatus = 'error';
        aiDetail = modelResponse.status === 401 || modelResponse.status === 403 ? 'Gemini rejected the API key or its permissions.' : 'Gemini returned HTTP ' + modelResponse.status + '.';
      }
    } catch {
      aiStatus = 'warning';
      aiDetail = 'Could not reach Gemini to verify the key and model.';
    }
  }
  checks.push({ id: 'gemini', label: 'Sage AI · Gemini', status: aiStatus, detail: aiDetail });

  const usageRows = usage.data || [];
  const daily = Array.from({ length: 30 }, (_, index) => {
    const day = new Date(now - (29 - index) * 86400000);
    const key = day.toISOString().slice(0, 10);
    return { date: key, label: new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(day), requests: 0 };
  });
  const byDate = new Map(daily.map(day => [day.date, day]));
  for (const row of usageRows) {
    const day = byDate.get(row.created_at.slice(0, 10));
    if (day) day.requests += 1;
  }

  return response({
    checkedAt: new Date(now).toISOString(),
    checks,
    usage: {
      requestsLast30Days: usageRows.length,
      requestsLast7Days: daily.slice(-7).reduce((total, day) => total + day.requests, 0),
      daily,
      analyticsEventsLast30Days: analytics.count ?? null,
      truncated: usageRows.length === 5000,
      appRequestLimit: '16 requests per minute per admin account',
      providerQuotaAvailable: false,
    },
    usageAvailable: !usage.error,
    usageError: usage.error ? 'AI usage history could not be read.' : null,
    analyticsAvailable: !analytics.error,
    analyticsError: analytics.error ? 'Website analytics could not be read.' : null,
  });
}
