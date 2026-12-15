'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, BarChart3, RefreshCw, Users, Eye, MousePointerClick } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/browser';

type EventRow = {
  id: string;
  visitor_id: string;
  session_id: string;
  event_name: string;
  page_path: string;
  referrer_domain: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  device_type: string;
  created_at: string;
};
type Range = 7 | 30 | 90;
const number = (value: number) => new Intl.NumberFormat('en-AU').format(value);
const csvCell = (value: unknown) => {
  const text = String(value ?? '');
  return '"' + (/^[=+\-@]/.test(text) ? "'" : '') + text.replace(/"/g, '""') + '"';
};

export function AnalyticsPanel() {
  const [range, setRange] = useState<Range>(30);
  const [rows, setRows] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    if (!supabaseBrowser) { setError('The website database is unavailable.'); setLoading(false); return; }
    setLoading(true); setError('');
    try {
      const since = new Date(Date.now() - range * 86400000).toISOString();
      const { data, error: queryError } = await supabaseBrowser.from('website_analytics_events')
        .select('id,visitor_id,session_id,event_name,page_path,referrer_domain,utm_source,utm_medium,utm_campaign,device_type,created_at')
        .gte('created_at', since).order('created_at', { ascending: false }).limit(10000);
      if (queryError) {
        console.error('[Primal analytics] Failed to load events:', queryError);
        setError('Analytics could not be loaded. Check your admin session and database connection, then refresh.');
        setRows([]);
        return;
      }
      setRows((data || []) as EventRow[]);
    } catch (caught) {
      console.error('[Primal analytics] Unexpected analytics error:', caught);
      setError('Analytics could not be loaded. Check your connection, then try again.');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [range]);
  useEffect(() => { void load(); }, [load]);

  const stats = useMemo(() => {
    const pageViews = rows.filter((row) => row.event_name === 'page_view');
    const visitors = new Set(pageViews.map((row) => row.visitor_id)).size;
    const sessions = new Set(pageViews.map((row) => row.session_id)).size;
    const conversions = rows.filter((row) => row.event_name === 'booking_request_submitted').length;
    const bookingClicks = rows.filter((row) => row.event_name === 'booking_cta_click').length;
    const group = (values: string[]) => {
      const counts = new Map<string, number>();
      values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
      return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 7);
    };
    const pages = group(pageViews.map((row) => row.page_path || '/'));
    const sources = group(pageViews.map((row) => row.utm_source || row.referrer_domain || 'Direct / unknown'));
    const devices = group(pageViews.map((row) => row.device_type || 'unknown'));
    const days = new Map<string, number>();
    pageViews.forEach((row) => { const day = row.created_at.slice(0, 10); days.set(day, (days.get(day) || 0) + 1); });
    return { pageViews: pageViews.length, visitors, sessions, conversions, bookingClicks, pages, sources, devices, days: [...days.entries()].sort((a,b)=>a[0].localeCompare(b[0])) };
  }, [rows]);

  function exportReport() {
    const lines = [
      ['Metric', 'Value'], ['Date range (days)', range], ['Page views', stats.pageViews],
      ['Unique pseudonymous visitors', stats.visitors], ['Sessions', stats.sessions],
      ['Booking requests submitted', stats.conversions], ['Booking CTA clicks', stats.bookingClicks], [],
      ['Top pages', 'Views'], ...stats.pages,
      [], ['Traffic sources', 'Page views'], ...stats.sources,
      [], ['Device categories', 'Page views'], ...stats.devices,
      [], ['Daily page views', 'Views'], ...stats.days,
    ];
    const csv = lines.map((line) => line.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url;
    link.download = 'primal-recalibration-analytics-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  }
  const maxPage = Math.max(1, ...stats.pages.map((item) => item[1]));
  const maxSource = Math.max(1, ...stats.sources.map((item) => item[1]));
  return (
    <section className="admin-analytics">
      <div className="admin-analytics-intro">
        <div><h2>Understand how people use the website.</h2><p>First-party, consent-based activity. Analytics never includes names, email addresses, enquiry text or chatbot conversations.</p></div>
        <div className="admin-analytics-tools">
          <div className="admin-kind-tabs" aria-label="Analytics date range">
            {([7,30,90] as Range[]).map((days) => <button type="button" key={days} className={range===days?'active':''} aria-pressed={range===days} onClick={() => setRange(days)}>{days} days</button>)}
          </div>
          <button type="button" className="admin-outline-action" onClick={() => void load()} disabled={loading}><RefreshCw size={15}/> Refresh</button>
          <button type="button" className="admin-primary" onClick={exportReport} disabled={!rows.length}><ArrowDownToLine size={16}/> Export for AI</button>
        </div>
      </div>
      {error && <div className="admin-alert error" role="alert">{error}</div>}
      <div className="admin-analytics-stat-grid">
        <article className="admin-stat-card"><span>Page views</span><b>{loading?'—':number(stats.pageViews)}</b><small><Eye size={13}/> Total page visits</small></article>
        <article className="admin-stat-card"><span>Unique visitors</span><b>{loading?'—':number(stats.visitors)}</b><small><Users size={13}/> Pseudonymous IDs</small></article>
        <article className="admin-stat-card"><span>Sessions</span><b>{loading?'—':number(stats.sessions)}</b><small><BarChart3 size={13}/> Browser sessions</small></article>
        <article className="admin-stat-card"><span>Booking requests sent</span><b>{loading?'—':number(stats.conversions)}</b><small><MousePointerClick size={13}/> Completed form submissions</small></article>
      </div>
      <div className="admin-analytics-grid">
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Most visited pages</h3><p>Page views in the selected period.</p></div></div>
          {stats.pages.length ? <div className="admin-analytics-bars">{stats.pages.map(([label,value])=><div className="admin-analytics-bar-row" key={label}><div><span>{label}</span><b>{number(value)}</b></div><i><span style={{width:(value/maxPage*100)+'%'}}/></i></div>)}</div> : <p className="admin-analytics-empty">No page-view data yet. Open the public website, choose “Allow analytics”, then browse a few pages. Admin visits are intentionally excluded.</p>}
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Where visitors come from</h3><p>Campaign tags or referring website domain.</p></div></div>
          {stats.sources.length ? <div className="admin-analytics-bars">{stats.sources.map(([label,value])=><div className="admin-analytics-bar-row" key={label}><div><span>{label}</span><b>{number(value)}</b></div><i><span style={{width:(value/maxSource*100)+'%'}}/></i></div>)}</div> : <p className="admin-analytics-empty">No source data yet. Traffic sources appear after consented public visits.</p>}
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Devices</h3><p>Broad device categories only.</p></div></div>
          {stats.devices.length ? <div className="admin-analytics-simple-list">{stats.devices.map(([label,value])=><div key={label}><span>{label}</span><b>{number(value)}</b></div>)}</div> : <p className="admin-analytics-empty">No device data yet.</p>}
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Daily activity</h3><p>Page views by calendar day.</p></div></div>
          {stats.days.length ? <div className="admin-analytics-days">{stats.days.slice(-14).map(([day,value])=><div key={day} title={day+': '+value+' views'}><i style={{height:(Math.max(4,value/Math.max(1,...stats.days.map((item)=>item[1]))*100))+'%'}}/><small>{day.slice(5)}</small></div>)}</div> : <p className="admin-analytics-empty">Daily activity will appear when visitors opt in.</p>}
        </section>
      </div>
      <p className="admin-analytics-note">The export contains aggregate counts, not visitor-level histories. AI can help identify patterns and propose experiments, but it cannot establish why a person behaved a certain way from these metrics alone.</p>
    </section>
  );
}
