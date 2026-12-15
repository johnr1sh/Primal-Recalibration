'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, BarChart3, RefreshCw, Users, Eye, MousePointerClick, Clock3, Repeat2, BookOpen, Smartphone } from 'lucide-react';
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
  element_label: string | null;
  content_slug: string | null;
  engagement_seconds: number | null;
  scroll_depth: number | null;
  language: string | null;
};
type Range = 7 | 30 | 90;
const number = (value: number) => new Intl.NumberFormat('en-AU').format(value);
const percent = (value: number) => value.toFixed(1) + '%';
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
        .select('id,visitor_id,session_id,event_name,page_path,referrer_domain,utm_source,utm_medium,utm_campaign,device_type,created_at,element_label,content_slug,engagement_seconds,scroll_depth,language')
        .gte('created_at', since).order('created_at', { ascending: false }).limit(20000);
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
    const countEvents = (name: string) => rows.filter((row) => row.event_name === name).length;
    const uniqueSessions = (name: string) => new Set(rows.filter((row) => row.event_name === name).map((row) => row.session_id)).size;
    const group = (values: string[]) => {
      const counts = new Map<string, number>();
      values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
      return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    };
    const pages = group(pageViews.map((row) => row.page_path || '/'));
    const sources = group(pageViews.map((row) => row.utm_source || row.referrer_domain || 'Direct / unknown'));
    const devices = group(pageViews.map((row) => row.device_type || 'unknown'));
    const languages = group(pageViews.map((row) => row.language || 'Unknown'));
    const engagedPages = group(rows.filter((row) => row.event_name === 'engagement_milestone' && (row.engagement_seconds || 0) >= 30).map((row) => row.page_path));
    const ctas = group(rows.filter((row) => ['booking_cta_click', 'content_cta_click', 'outbound_click'].includes(row.event_name)).map((row) => row.element_label || row.event_name));
    const scrolls = [25, 50, 75, 90].map((depth) => [String(depth) + '%', countEvents('scroll_depth') && rows.filter((row) => row.event_name === 'scroll_depth' && row.scroll_depth === depth).length] as [string, number]);
    const milestones = [10, 30, 60, 120].map((seconds) => [String(seconds) + ' sec', rows.filter((row) => row.event_name === 'engagement_milestone' && row.engagement_seconds === seconds).length] as [string, number]);
    const sessionsByVisitor = new Map<string, Set<string>>();
    pageViews.forEach((row) => {
      if (!sessionsByVisitor.has(row.visitor_id)) sessionsByVisitor.set(row.visitor_id, new Set());
      sessionsByVisitor.get(row.visitor_id)?.add(row.session_id);
    });
    const returningVisitors = [...sessionsByVisitor.values()].filter((items) => items.size > 1).length;
    const pagesBySession = new Map<string, Set<string>>();
    pageViews.forEach((row) => {
      if (!pagesBySession.has(row.session_id)) pagesBySession.set(row.session_id, new Set());
      pagesBySession.get(row.session_id)?.add(row.page_path);
    });
    const singlePageSessions = [...pagesBySession.values()].filter((items) => items.size === 1).length;
    const days = new Map<string, number>();
    pageViews.forEach((row) => { const day = row.created_at.slice(0, 10); days.set(day, (days.get(day) || 0) + 1); });
    const maxDepth = Math.max(1, ...rows.filter((row) => row.event_name === 'scroll_depth').map((row) => row.scroll_depth || 0));
    return {
      pageViews: pageViews.length, visitors, sessions, bookingClicks: countEvents('booking_cta_click'),
      bookingStarts: uniqueSessions('booking_request_started'), bookingSubmissions: countEvents('booking_request_submitted'),
      formStarts: uniqueSessions('contact_form_started'), messages: countEvents('contact_message_submitted'),
      returningVisitors, singlePageSessions, engagedSessions: uniqueSessions('engagement_milestone'),
      pages, sources, devices, languages, engagedPages, ctas, scrolls, milestones,
      days: [...days.entries()].sort((a,b)=>a[0].localeCompare(b[0])), maxDepth,
      singlePageRate: sessions ? singlePageSessions / sessions * 100 : 0,
      bookingRate: visitors ? new Set(rows.filter((row) => row.event_name === 'booking_request_submitted').map((row) => row.visitor_id)).size / visitors * 100 : 0,
    };
  }, [rows]);

  function exportReport() {
    const lines: unknown[][] = [
      ['Primal Recalibration - consent-based website analytics'],
      ['Date range (days)', range], ['Page views', stats.pageViews],
      ['Unique pseudonymous visitors', stats.visitors], ['Sessions', stats.sessions],
      ['Returning visitors', stats.returningVisitors], ['Single-page session rate', percent(stats.singlePageRate)],
      ['Sessions with engagement milestones', stats.engagedSessions],
      ['Booking CTA clicks', stats.bookingClicks], ['Booking starts', stats.bookingStarts],
      ['Booking requests submitted', stats.bookingSubmissions], ['Contact form starts', stats.formStarts],
      ['Messages submitted', stats.messages], ['Booking conversion rate', percent(stats.bookingRate)], [],
      ['Most visited pages', 'Page views'], ...stats.pages,
      [], ['Most engaged pages (30+ seconds)', 'Milestone events'], ...stats.engagedPages,
      [], ['Traffic sources', 'Page views'], ...stats.sources,
      [], ['Device categories', 'Page views'], ...stats.devices,
      [], ['Browser language', 'Page views'], ...stats.languages,
      [], ['CTA and outbound link labels', 'Clicks'], ...stats.ctas,
      [], ['Scroll depth', 'Events'], ...stats.scrolls,
      [], ['Engagement milestones', 'Events'], ...stats.milestones,
      [], ['Daily page views', 'Views'], ...stats.days,
      [], ['Privacy note', 'Aggregate report only. No names, emails, message text, IPs, chatbot content or visitor-level histories.'],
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
  const maxEngaged = Math.max(1, ...stats.engagedPages.map((item) => item[1]));
  const maxCta = Math.max(1, ...stats.ctas.map((item) => item[1]));
  const maxDay = Math.max(1, ...stats.days.map((item) => item[1]));
  const maxMilestone = Math.max(1, ...stats.milestones.map((item) => item[1]));
  const maxScroll = Math.max(1, ...stats.scrolls.map((item) => item[1]));

  return (
    <section className="admin-analytics">
      <div className="admin-analytics-intro">
        <div><h2>Understand how people use the website.</h2><p>Consent-based first-party analytics. Learn what visitors read, where they arrive from and which steps lead to contact.</p></div>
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
        <article className="admin-stat-card"><span>Returning visitors</span><b>{loading?'—':number(stats.returningVisitors)}</b><small><Repeat2 size={13}/> More than one session</small></article>
        <article className="admin-stat-card"><span>Engaged sessions</span><b>{loading?'—':number(stats.engagedSessions)}</b><small><Clock3 size={13}/> Active reading milestones</small></article>
        <article className="admin-stat-card"><span>Booking requests</span><b>{loading?'—':number(stats.bookingSubmissions)}</b><small><MousePointerClick size={13}/> Successfully submitted</small></article>
        <article className="admin-stat-card"><span>Contact messages</span><b>{loading?'—':number(stats.messages)}</b><small><BookOpen size={13}/> Successfully submitted</small></article>
        <article className="admin-stat-card"><span>Mobile visits</span><b>{loading?'—':number(rows.filter((row)=>row.event_name==='page_view'&&row.device_type==='mobile').length)}</b><small><Smartphone size={13}/> Mobile page views</small></article>
      </div>

      <div className="admin-analytics-grid">
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Visitor journey</h3><p>How many sessions move from arrival to contact.</p></div></div>
          <div className="admin-analytics-bars">
            {[
              ['Website visitors',stats.visitors,Math.max(1,stats.visitors)],
              ['Contact form started',stats.formStarts,Math.max(1,stats.visitors)],
              ['Booking started',stats.bookingStarts,Math.max(1,stats.visitors)],
              ['Booking submitted',stats.bookingSubmissions,Math.max(1,stats.visitors)],
              ['Message submitted',stats.messages,Math.max(1,stats.visitors)],
            ].map(([label,value,total])=><div className="admin-analytics-bar-row" key={String(label)}><div><span>{label}</span><b>{number(Number(value))}</b></div><i><span style={{width:(Number(value)/Number(total)*100)+'%'}}/></i></div>)}
          </div>
          <p className="admin-analytics-note">A booking request is only counted after the form saves successfully. It is still a request, not an automatically confirmed appointment.</p>
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Most visited pages</h3><p>Where visitors spend their page views.</p></div></div>
          {stats.pages.length ? <div className="admin-analytics-bars">{stats.pages.map(([label,value])=><div className="admin-analytics-bar-row" key={label}><div><span>{label}</span><b>{number(value)}</b></div><i><span style={{width:(value/maxPage*100)+'%'}}/></i></div>)}</div> : <p className="admin-analytics-empty">No page-view data yet. Browse the public website after choosing Allow analytics.</p>}
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Pages that hold attention</h3><p>Pages with 30-second active engagement milestones.</p></div></div>
          {stats.engagedPages.length ? <div className="admin-analytics-bars">{stats.engagedPages.map(([label,value])=><div className="admin-analytics-bar-row" key={label}><div><span>{label}</span><b>{number(value)}</b></div><i><span style={{width:(value/maxEngaged*100)+'%'}}/></i></div>)}</div> : <p className="admin-analytics-empty">Engagement appears as visitors actively read or explore for at least 30 seconds.</p>}
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Where visitors come from</h3><p>Campaign tags or referring website domain.</p></div></div>
          {stats.sources.length ? <div className="admin-analytics-bars">{stats.sources.map(([label,value])=><div className="admin-analytics-bar-row" key={label}><div><span>{label}</span><b>{number(value)}</b></div><i><span style={{width:(value/maxSource*100)+'%'}}/></i></div>)}</div> : <p className="admin-analytics-empty">Traffic sources appear after consented visits.</p>}
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Calls to action</h3><p>Which links attract clicks, including booking and content links.</p></div></div>
          {stats.ctas.length ? <div className="admin-analytics-bars">{stats.ctas.map(([label,value])=><div className="admin-analytics-bar-row" key={label}><div><span>{label}</span><b>{number(value)}</b></div><i><span style={{width:(value/maxCta*100)+'%'}}/></i></div>)}</div> : <p className="admin-analytics-empty">CTA activity will appear as visitors interact with links.</p>}
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Scroll depth</h3><p>How far visitors explore a page.</p></div></div>
          <div className="admin-analytics-bars">{stats.scrolls.map(([label,value])=><div className="admin-analytics-bar-row" key={label}><div><span>{label}</span><b>{number(value)}</b></div><i><span style={{width:(value/maxScroll*100)+'%'}}/></i></div>)}</div>
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Engagement milestones</h3><p>Active time while the page is visible and the visitor is interacting.</p></div></div>
          <div className="admin-analytics-bars">{stats.milestones.map(([label,value])=><div className="admin-analytics-bar-row" key={label}><div><span>{label}</span><b>{number(value)}</b></div><i><span style={{width:(value/maxMilestone*100)+'%'}}/></i></div>)}</div>
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Devices and language</h3><p>Broad categories only, not device fingerprints.</p></div></div>
          <div className="admin-analytics-simple-list">{[...stats.devices.map(([label,value])=>['Device · '+label,value] as [string,number]),...stats.languages.map(([label,value])=>['Language · '+label,value] as [string,number])].map(([label,value])=><div key={label}><span>{label}</span><b>{number(value)}</b></div>)}</div>
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Repeat visits and browsing</h3><p>Session-level behaviour, not identified individuals.</p></div></div>
          <div className="admin-analytics-simple-list">
            <div><span>Returning visitors</span><b>{number(stats.returningVisitors)}</b></div>
            <div><span>Single-page sessions</span><b>{number(stats.singlePageSessions)}</b></div>
            <div><span>Single-page session rate</span><b>{percent(stats.singlePageRate)}</b></div>
            <div><span>Booking conversion rate</span><b>{percent(stats.bookingRate)}</b></div>
          </div>
        </section>
        <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Daily activity</h3><p>Page views by calendar day.</p></div></div>
          {stats.days.length ? <div className="admin-analytics-days">{stats.days.slice(-14).map(([day,value])=><div key={day} title={day+': '+value+' views'}><i style={{height:(Math.max(4,value/maxDay*100))+'%'}}/><small>{day.slice(5)}</small></div>)}</div> : <p className="admin-analytics-empty">Daily activity will appear when visitors opt in.</p>}
        </section>
      </div>
      <p className="admin-analytics-note">The AI export contains aggregate counts only, never visitor-level histories. These signals show patterns, not a person’s identity or reasons for their choices. Admin routes and admin visits are excluded.</p>
    </section>
  );
}
