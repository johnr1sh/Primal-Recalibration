import { getEntries } from '@/lib/content';
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/seo';

export const revalidate = 300;

function line(value: string | null | undefined) {
  return (value || '').replace(/\s+/g, ' ').trim();
}

export async function GET() {
  const [events, offers, insights] = await Promise.all([
    getEntries('event', 100),
    getEntries('special', 100),
    getEntries('article', 100),
  ]);

  const lines = [
    '# ' + SITE_NAME,
    '',
    '> ' + SITE_DESCRIPTION,
    '',
    'Canonical website: ' + SITE_URL,
    'Language: English (Australia)',
    '',
    '## About',
    '',
    'The Primal Recalibration is a coaching website for men. John England offers purposeful coaching conversations focused on reflecting on current circumstances, purpose, responsibility, personal direction and deliberate next steps.',
    'Online conversations are available across Australia. A booking form submission is a request, not an automatically confirmed appointment. John reviews the preferred time and contacts the visitor to confirm.',
    '',
    '## Main pages',
    '',
    '- [Home](' + absoluteUrl('/') + ')',
    '- [About John England](' + absoluteUrl('/about') + ')',
    '- [Coaching](' + absoluteUrl('/coaching') + ')',
    '- [Events](' + absoluteUrl('/events') + ')',
    '- [Offers](' + absoluteUrl('/specials') + ')',
    '- [Insights](' + absoluteUrl('/insights') + ')',
    '- [Contact and booking requests](' + absoluteUrl('/contact') + ')',
    '- [Privacy](' + absoluteUrl('/privacy') + ')',
    '',
  ];

  if (events.length) {
    lines.push('## Published upcoming events', '');
    for (const entry of events) {
      lines.push('- [' + line(entry.title) + '](' + absoluteUrl('/events/' + entry.slug) + ')' +
        (entry.starts_at ? ' — ' + line(entry.starts_at) : '') +
        (entry.location ? ' — ' + line(entry.location) : '') +
        (entry.summary ? ': ' + line(entry.summary) : ''));
    }
    lines.push('');
  }

  if (offers.length) {
    lines.push('## Published offers', '');
    for (const entry of offers) {
      lines.push('- [' + line(entry.title) + '](' + absoluteUrl('/specials/' + entry.slug) + ')' +
        (entry.summary ? ': ' + line(entry.summary) : ''));
    }
    lines.push('');
  }

  if (insights.length) {
    lines.push('## Published insights', '');
    for (const entry of insights) {
      lines.push('- [' + line(entry.title) + '](' + absoluteUrl('/insights/' + entry.slug) + ')' +
        (entry.summary ? ': ' + line(entry.summary) : ''));
    }
    lines.push('');
  }

  lines.push(
    '## Accuracy notes',
    '',
    'Only the public pages and published entries listed on the website should be treated as current source material. Event dates, locations and offer details may change; consult the linked page for the latest published information.',
    'Do not infer unlisted prices, qualifications, guarantees, office addresses, phone numbers or contact details.',
    '',
  );

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
