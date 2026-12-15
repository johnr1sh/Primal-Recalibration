'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/browser';

type Consent = 'accepted' | 'rejected' | null;
const CONSENT_KEY = 'pr_cookie_choice';
const VISITOR_KEY = 'pr_analytics_visitor';
const SESSION_KEY = 'pr_analytics_session';
const CONSENT_DAYS = 180;

function readCookie(name: string) {
  return document.cookie.split('; ').find((part) => part.startsWith(name + '='))?.split('=').slice(1).join('=') || '';
}
function writeCookie(name: string, value: string, maxAge: number) {
  document.cookie = name + '=' + encodeURIComponent(value) + '; Max-Age=' + maxAge + '; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
}
function uuid() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 3 | 8)).toString(16);
  });
}
function getIdentity(key: string, storage: Storage) {
  let value = storage.getItem(key);
  if (!value) { value = uuid(); storage.setItem(key, value); }
  return value;
}
function deviceType() {
  const agent = navigator.userAgent;
  if (/tablet|ipad/i.test(agent)) return 'tablet';
  if (/mobile|android|iphone/i.test(agent)) return 'mobile';
  return 'desktop';
}
function referrerDomain() {
  try { return document.referrer ? new URL(document.referrer).hostname.slice(0, 160) : null; } catch { return null; }
}

export function CookieAnalytics() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = readCookie(CONSENT_KEY);
    if (saved === 'accepted' || saved === 'rejected') setConsent(saved);
    else setSettingsOpen(true);
    setReady(true);
    const openSettings = () => setSettingsOpen(true);
    document.addEventListener('primal-cookie-settings', openSettings);
    const clickSettings = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-cookie-settings]')) {
        event.preventDefault();
        setSettingsOpen(true);
      }
    };
    document.addEventListener('click', clickSettings);
    return () => {
      document.removeEventListener('primal-cookie-settings', openSettings);
      document.removeEventListener('click', clickSettings);
    };
  }, []);

  useEffect(() => {
    if (pathname.startsWith('/admin') || !ready || consent !== 'accepted' || !supabaseBrowser) return;
    const client = supabaseBrowser;
    let visitorId = readCookie(VISITOR_KEY);
    if (!visitorId) { visitorId = uuid(); writeCookie(VISITOR_KEY, visitorId, CONSENT_DAYS * 86400); }
    let sessionId = '';
    try { sessionId = getIdentity(SESSION_KEY, sessionStorage); } catch { sessionId = uuid(); }
    const params = new URLSearchParams(location.search);
    const safeParam = (key: string) => (params.get(key) || '').replace(/[^a-zA-Z0-9 _.-]/g, '').slice(0, 120) || null;
    const payload = {
      visitor_id: visitorId,
      session_id: sessionId,
      event_name: 'page_view',
      page_path: pathname.slice(0, 300) || '/',
      referrer_domain: referrerDomain(),
      utm_source: safeParam('utm_source'),
      utm_medium: safeParam('utm_medium'),
      utm_campaign: safeParam('utm_campaign'),
      device_type: deviceType(),
    };
    void Promise.resolve(client.from('website_analytics_events').insert(payload)).then(({ error }) => {
      if (error) console.error('[Primal analytics] Page-view event was not saved:', error);
    }).catch((caught: unknown) => console.error('[Primal analytics] Page-view request failed:', caught));
  }, [pathname, consent, ready]);

  useEffect(() => {
    if (!ready || consent !== 'accepted' || !supabaseBrowser) return;
    const client = supabaseBrowser;
    const onCustomEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ eventName?: string }>).detail;
      if (detail?.eventName !== 'booking_request_submitted') return;
      const visitorId = readCookie(VISITOR_KEY);
      let sessionId = '';
      try { sessionId = getIdentity(SESSION_KEY, sessionStorage); } catch { return; }
      void Promise.resolve(client.from('website_analytics_events').insert({
        visitor_id: visitorId, session_id: sessionId, event_name: detail.eventName,
        page_path: pathname.slice(0, 300) || '/contact', device_type: deviceType(),
      })).then(({ error }) => {
        if (error) console.error('[Primal analytics] Booking conversion was not saved:', error);
      }).catch((caught: unknown) => console.error('[Primal analytics] Booking conversion request failed:', caught));
    };
    window.addEventListener('primal-analytics-event', onCustomEvent);
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (!href.startsWith('/') || href.startsWith('//')) return;
      const isBooking = href.startsWith('/contact') || href.includes('#booking');
      if (!isBooking) return;
      const visitorId = readCookie(VISITOR_KEY);
      let sessionId = '';
      try { sessionId = getIdentity(SESSION_KEY, sessionStorage); } catch { return; }
      void Promise.resolve(client.from('website_analytics_events').insert({
        visitor_id: visitorId,
        session_id: sessionId,
        event_name: 'booking_cta_click',
        page_path: pathname.slice(0, 300) || '/',
        device_type: deviceType(),
      })).then(({ error }) => {
        if (error) console.error('[Primal analytics] Booking CTA event was not saved:', error);
      }).catch((caught: unknown) => console.error('[Primal analytics] Booking CTA request failed:', caught));
    };
    document.addEventListener('click', onClick, true);
    return () => { document.removeEventListener('click', onClick, true); window.removeEventListener('primal-analytics-event', onCustomEvent); };
  }, [pathname, consent, ready]);

  function choose(next: Exclude<Consent, null>) {
    writeCookie(CONSENT_KEY, next, CONSENT_DAYS * 86400);
    if (next === 'rejected') {
      document.cookie = VISITOR_KEY + '=; Max-Age=0; Path=/; SameSite=Lax';
      try { localStorage.removeItem(VISITOR_KEY); sessionStorage.removeItem(SESSION_KEY); } catch {}
    }
    setConsent(next);
    setSettingsOpen(false);
  }

  if (pathname.startsWith('/admin') || !ready || (!settingsOpen && consent)) return null;
  return (
    <aside className="pr-cookie-panel" role="dialog" aria-modal="false" aria-labelledby="pr-cookie-title">
      <div className="pr-cookie-copy">
        <span className="pr-cookie-eyebrow">YOUR PRIVACY</span>
        <h2 id="pr-cookie-title">A little insight, with your permission.</h2>
        <p>We use essential storage to make the website work. If you agree, optional first-party analytics cookies help John understand which pages are useful and how visitors find the site. We do not use advertising trackers or record form messages and chatbot conversations.</p>
        <a href="/privacy">Read the privacy notice</a>
      </div>
      <div className="pr-cookie-actions">
        <button type="button" className="pr-cookie-accept" onClick={() => choose('accepted')}>Allow analytics</button>
        <button type="button" className="pr-cookie-reject" onClick={() => choose('rejected')}>Reject optional cookies</button>
        {consent && <button type="button" className="pr-cookie-reject" onClick={() => setSettingsOpen(false)}>Close settings</button>}
      </div>
    </aside>
  );
}
