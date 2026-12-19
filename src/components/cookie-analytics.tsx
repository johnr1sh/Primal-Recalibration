'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

type Consent = 'accepted' | 'rejected' | null;
type AnalyticsEventName =
  | 'page_view' | 'scroll_depth' | 'engagement_milestone'
  | 'booking_cta_click' | 'booking_request_started' | 'booking_request_submitted'
  | 'contact_form_started' | 'contact_message_submitted'
  | 'content_cta_click' | 'outbound_click';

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
function contentSlug(path: string) {
  const parts = path.split('/').filter(Boolean);
  if (parts.length === 2 && ['insights', 'specials', 'events'].includes(parts[0])) {
    return parts[1].toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 120) || null;
  }
  return null;
}
function cleanLabel(value: string | null | undefined) {
  return (value || '').replace(/\s+/g, ' ').replace(/[^a-zA-Z0-9 &'’().:/+-]/g, '').trim().slice(0, 80) || null;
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
    if (pathname.startsWith('/admin') || !ready || consent !== 'accepted') return;
    let active = true;
    let cleanup: (() => void) | undefined;

    void import('@/lib/supabase/browser').then(({ supabaseBrowser: client }) => {
      if (!active || !client) return;
      let visitorId = readCookie(VISITOR_KEY);
      if (!visitorId) { visitorId = uuid(); writeCookie(VISITOR_KEY, visitorId, CONSENT_DAYS * 86400); }
      let sessionId = '';
      try { sessionId = getIdentity(SESSION_KEY, sessionStorage); } catch { sessionId = uuid(); }
      const language = (navigator.language || '').slice(0, 20) || null;
      const slug = contentSlug(pathname);
      const base = { visitor_id: visitorId, session_id: sessionId, page_path: pathname.slice(0, 300) || '/', device_type: deviceType(), language, content_slug: slug };
      const send = (eventName: AnalyticsEventName, extra: Record<string, string | number | null> = {}) => {
        void Promise.resolve(client.from('website_analytics_events').insert({ ...base, event_name: eventName, ...extra }))
          .then(({ error }) => { if (error) console.error('[Primal analytics] Event was not saved:', eventName, error); })
          .catch((caught: unknown) => console.error('[Primal analytics] Event request failed:', eventName, caught));
      };

      const params = new URLSearchParams(location.search);
      const safeParam = (key: string) => (params.get(key) || '').replace(/[^a-zA-Z0-9 _.-]/g, '').slice(0, 120) || null;
      send('page_view', {
        referrer_domain: referrerDomain(),
        utm_source: safeParam('utm_source'),
        utm_medium: safeParam('utm_medium'),
        utm_campaign: safeParam('utm_campaign'),
      });

      const scrollSent = new Set<number>();
      let scrollScheduled = false;
      const onScroll = () => {
        if (scrollScheduled) return;
        scrollScheduled = true;
        window.requestAnimationFrame(() => {
          scrollScheduled = false;
          const total = document.documentElement.scrollHeight - window.innerHeight;
          if (total <= 0) return;
          const depth = Math.floor((window.scrollY / total) * 100);
          [25, 50, 75, 90].forEach((threshold) => {
            if (depth >= threshold && !scrollSent.has(threshold)) {
              scrollSent.add(threshold);
              send('scroll_depth', { scroll_depth: threshold });
            }
          });
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });

      const engagementSent = new Set<number>();
      let activeSeconds = 0;
      let lastActivity = 0;
      const markActivity = () => { lastActivity = Date.now(); };
      ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach((name) => window.addEventListener(name, markActivity, { passive: true }));
      const engagementTimer = window.setInterval(() => {
        if (document.visibilityState !== 'visible' || !lastActivity || Date.now() - lastActivity > 30000) return;
        activeSeconds += 1;
        [10, 30, 60, 120].forEach((threshold) => {
          if (activeSeconds >= threshold && !engagementSent.has(threshold)) {
            engagementSent.add(threshold);
            send('engagement_milestone', { engagement_seconds: threshold });
          }
        });
      }, 1000);

      const onCustomEvent = (event: Event) => {
        const detail = (event as CustomEvent<{ eventName?: string }>).detail;
        const allowed: AnalyticsEventName[] = ['booking_request_started', 'booking_request_submitted', 'contact_form_started', 'contact_message_submitted'];
        if (detail?.eventName && allowed.includes(detail.eventName as AnalyticsEventName)) send(detail.eventName as AnalyticsEventName);
      };
      window.addEventListener('primal-analytics-event', onCustomEvent);

      const onClick = (event: MouseEvent) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        const anchor = target.closest('a[href]');
        if (!anchor) return;
        const href = anchor.getAttribute('href') || '';
        if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) return;
        const label = cleanLabel(anchor.getAttribute('data-analytics-label') || anchor.getAttribute('aria-label') || anchor.textContent);
        if (/^https?:\\/\\//i.test(href)) {
          try {
            const host = new URL(href).hostname;
            if (host && host !== location.hostname) send('outbound_click', { element_label: host });
          } catch {}
          return;
        }
        if (!href.startsWith('/') || href.startsWith('//')) return;
        if (href.includes('#booking') || (href.startsWith('/contact') && /book|booking|conversation|request/i.test(label || ''))) {
          send('booking_cta_click', { element_label: label });
        } else if (/^\\/(insights|specials|events)(\\/|$)/.test(href)) {
          send('content_cta_click', { element_label: label, content_slug: contentSlug(href.split('?')[0]) });
        }
      };
      document.addEventListener('click', onClick, true);

      cleanup = () => {
        window.removeEventListener('scroll', onScroll);
        clearInterval(engagementTimer);
        ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach((name) => window.removeEventListener(name, markActivity));
        window.removeEventListener('primal-analytics-event', onCustomEvent);
        document.removeEventListener('click', onClick, true);
      };
      if (!active) cleanup();
    }).catch((error: unknown) => {
      console.error('[Primal analytics] Analytics module could not be loaded:', error);
    });

    return () => {
      active = false;
      cleanup?.();
    };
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
        <h2 id="pr-cookie-title">A little insight, with your permission.</h2>
        <p>We use essential storage to make the website work. If you agree, optional first-party analytics help John understand which pages people read, how far they explore and which steps lead to an enquiry. We do not use advertising trackers or record form messages and chatbot conversations.</p>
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
