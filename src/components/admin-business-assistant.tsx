'use client';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Code2, RefreshCw, Sparkles } from 'lucide-react';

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

export function BusinessAssistant() {
  const [report, setReport] = useState('');
  const [generatedAt, setGeneratedAt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  async function reviewBusiness() {
    if (loading) return;
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/admin/business-assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const payload = await response.json() as { report?: string; generatedAt?: string; error?: string };
      if (!response.ok || !payload.report) throw new Error(payload.error || 'The business review could not be completed. Please try again.');
      setReport(payload.report); setGeneratedAt(payload.generatedAt || new Date().toISOString());
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'The business review could not be completed.'); }
    finally { setLoading(false); }
  }
  return <section className="admin-business-assistant admin-panel-card">
    <div className="admin-panel-heading admin-business-heading"><div><h3>Business Assistant</h3><p>A practical check-in on how the website is supporting the business, what deserves attention next, and where the developer can help.</p></div></div>
    <div className="admin-business-action-row"><p>Review the last 30 days of consent-based website activity, enquiries, bookings and published content.</p><button type="button" className="admin-primary" onClick={() => void reviewBusiness()} disabled={loading}>{loading ? <RefreshCw size={15} className="admin-business-spin" /> : <Sparkles size={15} />}{loading ? 'Reviewing business…' : report ? 'Refresh business review' : 'Review business'}</button></div>
    {error && <p className="admin-business-error" role="alert">{error}</p>}
    {report ? <div className="admin-business-report" aria-live="polite"><div className="admin-business-report-top"><b>Your business check-in</b><small>Generated {new Intl.DateTimeFormat('en-AU', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Australia/Brisbane' }).format(new Date(generatedAt))} AEST · Based on available records</small></div><div className="admin-business-report-copy">{report.split(/\n+/).filter(Boolean).map((line, index) => <p className={/^(BUSINESS PICTURE|WHAT THE DATA SUGGESTS|PRIORITIES FOR THE NEXT 7 DAYS|HOW THE DEVELOPER CAN HELP|WHAT TO MEASURE NEXT)/i.test(line) ? 'is-heading' : undefined} key={index}>{line}</p>)}</div><a className="admin-business-developer-link" href="/admin?view=developer"><Code2 size={16} /><span><b>Need help putting a recommendation into action?</b><small>See how your developer can support the next improvement.</small></span><ArrowUpRight size={15} /></a></div> : <div className="admin-business-empty"><b>Turn website activity into a clear next step.</b><p>The assistant will separate what the data shows from what still needs testing. It will also suggest specific website improvements the developer can deliver.</p></div>}
  </section>;
}
