'use client';
import { useEffect, useState } from 'react';

export function AdminWelcome({ enquiries, publishedContent }: { enquiries: { created_at: string }[]; publishedContent: number }) {
  const [greeting, setGreeting] = useState('Welcome back, John.');
  const [today, setToday] = useState('');
  const recentEnquiries = enquiries.filter((item) => Number.isFinite(new Date(item.created_at).getTime()) && Date.now() - new Date(item.created_at).getTime() <= 30 * 86400000).length;
  const businessStatus = recentEnquiries >= 5 ? 'Strong signs of interest' : recentEnquiries > 0 ? 'People are reaching out' : publishedContent > 0 ? 'Building visibility' : 'Laying the foundations';
  const statusNote = recentEnquiries >= 5
    ? `${recentEnquiries} recent enquiries in the last 30 days. There are real conversations to nurture.`
    : recentEnquiries > 0
      ? `${recentEnquiries} recent ${recentEnquiries === 1 ? 'enquiry' : 'enquiries'} in the last 30 days. Every conversation is an opportunity to build trust.`
      : publishedContent > 0
        ? 'Your published content gives people a place to discover the work. The next step is helping more of the right people find it.'
        : 'Every meaningful business starts somewhere. Keep building the foundations and make the next step clear.';

  useEffect(() => {
    const now = new Date();
    const hour = Number(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Brisbane', hour: '2-digit', hourCycle: 'h23' }).format(now));
    setGreeting((hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening') + ', John.');
    setToday(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Brisbane', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now));
  }, []);

  return <section className="admin-welcome" aria-label="Welcome"><div><h2>{greeting}</h2><p>{today ? today + ' · ' : ''}Here is your business at a glance. Let’s make the next move count.</p><div className="admin-welcome-status"><b>Business status: {businessStatus}</b><span>{statusNote}</span><small>Based on recent enquiries and published content, not estimated popularity or revenue.</small></div></div></section>;
}
