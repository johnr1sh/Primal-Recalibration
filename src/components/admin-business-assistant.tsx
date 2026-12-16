'use client';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Code2, RefreshCw } from 'lucide-react';
import { cleanDisplayText } from '@/lib/input';

type BusinessEvidence = {
  period: string; analyticsEvents: number; pageViews: number; uniquePseudonymousVisitors: number;
  sessions: number; mobilePageViews: number; bookingCtaClicks: number; bookingFormStarts: number;
  bookingRequestsSubmitted: number; bookingRequestsReceived: number; pendingBookings: number;
  confirmedBookings: number; completedBookings: number; messagesReceived: number;
  publishedContent: number; draftContent: number; sources: string[];
};

export function AdminWelcome({ enquiries, publishedContent }: { enquiries: { created_at: string }[]; publishedContent: number }) {
  const [greeting, setGreeting] = useState('Welcome back, John.');
  const [today, setToday] = useState('');
  const recentEnquiries = enquiries.filter((item) => Number.isFinite(new Date(item.created_at).getTime()) && Date.now() - new Date(item.created_at).getTime() <= 30 * 86400000).length;
  const businessStatus = recentEnquiries >= 5 ? 'Strong signs of interest' : recentEnquiries > 0 ? 'People are reaching out' : publishedContent > 0 ? 'Building visibility' : 'Laying the foundations';
  const statusNote = recentEnquiries >= 5 ? `${recentEnquiries} recent enquiries in the last 30 days. There are real conversations to nurture.` : recentEnquiries > 0 ? `${recentEnquiries} recent ${recentEnquiries === 1 ? 'enquiry' : 'enquiries'} in the last 30 days. Every conversation is an opportunity to build trust.` : publishedContent > 0 ? 'Your published content gives people a place to discover the work. The next step is helping more of the right people find it.' : 'Every meaningful business starts somewhere. Keep building the foundations and make the next step clear.';
  useEffect(() => {
    const now = new Date();
    const hour = Number(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Brisbane', hour: '2-digit', hourCycle: 'h23' }).format(now));
    setGreeting((hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening') + ', John.');
    setToday(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Brisbane', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now));
  }, []);
  return <section className="admin-welcome" aria-label="Welcome"><div><h2>{greeting}</h2><p>{today ? today + ' · ' : ''}Here is your business at a glance. Let’s make the next move count.</p><div className="admin-welcome-status"><b>Business status: {businessStatus}</b><span>{statusNote}</span><small>Based on recent enquiries and published content, not estimated popularity or revenue.</small></div></div></section>;
}

const BUSINESS_REVIEW_CACHE_KEY = 'primal-recalibration-business-review-v1';
const BUSINESS_REVIEW_CACHE_TTL = 24 * 60 * 60 * 1000;

type CachedBusinessReview = { report: string; generatedAt: string; evidence: BusinessEvidence | null; expiresAt: number };

export function BusinessAssistant() {
  const [report, setReport] = useState('');
  const [generatedAt, setGeneratedAt] = useState('');
  const [evidence, setEvidence] = useState<BusinessEvidence | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cacheReady, setCacheReady] = useState(false);
  const [reviewExpiresAt, setReviewExpiresAt] = useState(0);
  const [reviewExpired, setReviewExpired] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(BUSINESS_REVIEW_CACHE_KEY);
      if (saved) {
        const cached = JSON.parse(saved) as CachedBusinessReview;
        if (cached.report && cached.generatedAt && cached.expiresAt > Date.now()) {
          setReport(cleanDisplayText(cached.report));
          setGeneratedAt(cached.generatedAt);
          setEvidence(cached.evidence || null);
          setReviewExpiresAt(cached.expiresAt);
          const remaining = cached.expiresAt - Date.now();
          window.setTimeout(() => setReviewExpired(true), remaining);
        } else {
          localStorage.removeItem(BUSINESS_REVIEW_CACHE_KEY);
          setReviewExpired(true);
        }
      }
    } catch {
      // Continue without a saved review when browser storage is unavailable.
    } finally {
      setCacheReady(true);
    }
  }, []);

  async function reviewBusiness() {
    if (loading || (report && reviewExpiresAt > Date.now())) return;
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/admin/business-assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const payload = await response.json().catch(() => ({})) as { report?: string; generatedAt?: string; evidence?: BusinessEvidence; error?: string };
      if (!response.ok || !payload.report) throw new Error(payload.error || 'The business review could not be completed. Please try again.');
      const cleanReport = cleanDisplayText(payload.report);
      const timestamp = payload.generatedAt || new Date().toISOString();
      const expiresAt = Date.now() + BUSINESS_REVIEW_CACHE_TTL;
      const nextEvidence = payload.evidence || null;
      setReport(cleanReport); setGeneratedAt(timestamp); setEvidence(nextEvidence);
      setReviewExpiresAt(expiresAt); setReviewExpired(false);
      try {
        localStorage.setItem(BUSINESS_REVIEW_CACHE_KEY, JSON.stringify({ report: cleanReport, generatedAt: timestamp, evidence: nextEvidence, expiresAt } satisfies CachedBusinessReview));
      } catch { /* The report remains available for this session if local storage is unavailable. */ }
      window.setTimeout(() => setReviewExpired(true), BUSINESS_REVIEW_CACHE_TTL);
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'The business review could not be completed.'); }
    finally { setLoading(false); }
  }
  return <section className="admin-business-assistant admin-panel-card">
    <div className="admin-panel-heading admin-business-heading"><div><h3>Business Assistant</h3></div></div>
    <div className="admin-business-action-row"><button type="button" className="admin-primary" onClick={() => void reviewBusiness()} disabled={!cacheReady || loading || (!!report && !reviewExpired)}>{loading && <RefreshCw size={15} className="admin-business-spin" />}{loading ? 'Reviewing…' : report && !reviewExpired ? 'Reviewed for today' : 'Review business'}</button>{report && !reviewExpired && <small className="admin-business-cache-note">Saved on this device for 24 hours.</small>}</div>
    <style>{`.admin-business-action-row { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; min-width: 0; } .admin-business-cache-note { flex: 1 1 180px; min-width: 0; } @media (max-width: 640px) { .admin-business-action-row { flex-direction: column; align-items: stretch; } .admin-business-action-row > button { width: 100%; max-width: 100%; } .admin-business-cache-note { display: block; width: 100%; } }`}</style>
    {error && <p className="admin-business-error" role="alert">{error}</p>}
    {report ? <div className="admin-business-report" aria-live="polite"><div className="admin-business-report-top"><b>Your business check-in</b><small>Generated {new Intl.DateTimeFormat('en-AU', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Australia/Brisbane' }).format(new Date(generatedAt))} AEST · Based on available records</small></div><div className="admin-business-report-copy">{cleanDisplayText(report).split(/\n+/).filter(Boolean).map((line, index) => <p className={/^(BUSINESS PICTURE|WHAT THE DATA SUGGESTS|NEXT STEPS|PRIORITIES FOR THE NEXT 7 DAYS|HOW THE DEVELOPER CAN HELP|WHAT TO MEASURE NEXT)/i.test(line) ? 'is-heading' : undefined} key={index}>{line}</p>)}</div>
      {evidence && <details className="admin-business-evidence"><summary>See the records behind this review</summary><p>{evidence.period} · {evidence.analyticsEvents.toLocaleString()} analytics events read</p><dl>
        <div><dt>Page views</dt><dd>{evidence.pageViews}</dd></div>
        <div><dt>Visitors (pseudonymous)</dt><dd>{evidence.uniquePseudonymousVisitors}</dd></div>
        <div><dt>Sessions</dt><dd>{evidence.sessions}</dd></div>
        <div><dt>Mobile page views</dt><dd>{evidence.mobilePageViews}</dd></div>
        <div><dt>Booking button clicks</dt><dd>{evidence.bookingCtaClicks}</dd></div>
        <div><dt>Booking form starts</dt><dd>{evidence.bookingFormStarts}</dd></div>
        <div><dt>Booking requests submitted (analytics)</dt><dd>{evidence.bookingRequestsSubmitted}</dd></div>
        <div><dt>Booking requests received (records)</dt><dd>{evidence.bookingRequestsReceived}</dd></div>
        <div><dt>Pending / confirmed / completed</dt><dd>{evidence.pendingBookings} / {evidence.confirmedBookings} / {evidence.completedBookings}</dd></div>
        <div><dt>Other messages received</dt><dd>{evidence.messagesReceived}</dd></div>
        <div><dt>Published / draft content</dt><dd>{evidence.publishedContent} / {evidence.draftContent}</dd></div>
      </dl><small>Sources: consent-based website analytics, booking and enquiry records, and content records. Visitor counts are pseudonymous, not identified people.</small></details>}<a className="admin-business-developer-link" href="/admin?view=developer"><Code2 size={16} /><span><b>Need help putting a recommendation into action?</b><small>See how your developer can support the next improvement.</small></span><ArrowUpRight size={15} /></a></div> : null}
  </section>;
}
