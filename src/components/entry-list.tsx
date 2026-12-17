import Link from 'next/link';
import Image from 'next/image';
import { isOptimizableSiteImage } from '@/lib/image-urls';
import { cleanDisplayText } from '@/lib/input';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import type { ContentListEntry, EntryType } from '@/lib/content';

function formatDate(value: string | null) {
  if (!value) return 'Date to be announced';
  return new Intl.DateTimeFormat('en-AU', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Australia/Brisbane',
  }).format(new Date(value));
}

const paths: Record<EntryType, string> = { event: '/events', special: '/specials', article: '/insights' };

export function EntryCard({ entry }: { entry: ContentListEntry }) {
  const href = paths[entry.entry_type] + '/' + entry.slug;
  const publishedDate = entry.published_at ? formatDate(entry.published_at) : null;

  return (
    <article className="entry-card">
      <Link href={href} className="entry-image-link" aria-label={'Read ' + entry.title}>
        {entry.image_url
          ? isOptimizableSiteImage(entry.image_url)
            ? <Image className="entry-image" src={entry.image_url} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" loading="lazy" />
            : <img className="entry-image" src={entry.image_url} alt="" loading="lazy" decoding="async" />
          : <div className="entry-image entry-image-empty" aria-hidden="true"><span>PR</span></div>}
        <span className="entry-image-arrow" aria-hidden="true"><ArrowUpRight size={19} /></span>
      </Link>
      <div className="entry-card-copy">
        {(entry.entry_type === 'event' || (entry.entry_type === 'article' && publishedDate)) && (
          <div className="entry-meta">
            {entry.entry_type === 'event'
              ? <><CalendarDays size={13} /> {formatDate(entry.starts_at)}</>
              : <><CalendarDays size={13} /> {publishedDate}</>}
            {entry.entry_type === 'event' && entry.location && <span><MapPin size={13} /> {entry.location}</span>}
          </div>
        )}
        <h3><Link href={href}>{cleanDisplayText(entry.title)}</Link></h3>
        {entry.summary && <p>{cleanDisplayText(entry.summary)}</p>}
        <Link className="entry-read" href={href}>Explore details <ArrowUpRight size={14} /></Link>
      </div>
    </article>
  );
}

export function EntryGrid({ entries, type }: { entries: ContentListEntry[]; type: EntryType }) {
  if (!entries.length) {
    const empty: Record<EntryType, string> = {
      event: 'There are no upcoming events listed at the moment. Check back soon or get in touch to hear about what is planned.',
      special: 'There are no current offers listed. Contact John to start a conversation about the next step.',
      article: 'New insights are on the way. Come back soon for new perspectives and ideas.',
    };
    if (type === 'offer') {
      return (
        <section className="offer-empty" aria-labelledby="offer-empty-title">
          <div className="offer-empty-art" aria-hidden="true">
            <svg viewBox="0 0 360 230" role="presentation" focusable="false">
              <defs>
                <linearGradient id="offer-path" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0" stopColor="#64775f" />
                  <stop offset="1" stopColor="#ead09b" />
                </linearGradient>
              </defs>
              <path d="M42 177C86 177 90 55 151 55s67 120 125 120h42" fill="none" stroke="url(#offer-path)" strokeWidth="1.5" strokeDasharray="4 7" strokeLinecap="round" opacity=".8">
                <animate attributeName="stroke-dashoffset" from="0" to="-44" dur="5s" repeatCount="indefinite" />
              </path>
              <circle cx="151" cy="55" r="38" fill="#c6ae7b" opacity=".1" />
              <circle cx="151" cy="55" r="25" fill="none" stroke="#ead09b" strokeWidth="1.2" />
              <path d="M151 39v32m-16-16h32" stroke="#ead09b" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="42" cy="177" r="5" fill="#64775f" />
              <circle cx="276" cy="175" r="5" fill="#ead09b" />
              <circle cx="318" cy="177" r="3" fill="#ead09b" opacity=".65" />
              <path d="M72 102l5-10 5 10-5 10zM245 76l4-8 4 8-4 8z" fill="#ead09b" opacity=".8" />
              <circle cx="151" cy="55" r="46" fill="none" stroke="#ead09b" strokeWidth=".8" strokeDasharray="2 7" opacity=".6">
                <animateTransform attributeName="transform" type="rotate" from="0 151 55" to="360 151 55" dur="42s" repeatCount="indefinite" />
              </circle>
            </svg>
          </div>
          <div className="offer-empty-copy">
            <span className="offer-empty-kicker">A SPACE TO BEGIN</span>
            <h3 id="offer-empty-title">The right next step starts with a conversation.</h3>
            <p>There’s no set offer to choose from right now. Tell John what you’re working towards, and explore an approach that makes sense for you.</p>
            <Link className="offer-empty-link" href="/contact">Talk through your next step <ArrowUpRight size={15} /></Link>
          </div>
          <style jsx>{`
            .offer-empty{display:grid;grid-template-columns:minmax(220px,.85fr) 1.15fr;align-items:center;gap:clamp(28px,6vw,84px);max-width:920px;margin:12px auto 0;padding:clamp(24px,5vw,56px);border:1px solid rgba(198,174,123,.24);background:linear-gradient(125deg,rgba(7,24,34,.62),rgba(16,37,54,.35))}
            .offer-empty-art{width:100%;max-width:360px;margin:auto}
            .offer-empty-art svg{display:block;width:100%;height:auto;overflow:visible}
            .offer-empty-kicker{color:var(--gold-light);font-size:10px;font-weight:700;letter-spacing:.2em}
            .offer-empty-copy h3{max-width:17ch;margin:12px 0 14px;font:400 clamp(28px,3.5vw,44px)/1.12 var(--serif);color:var(--cream)}
            .offer-empty-copy p{max-width:460px;margin:0;color:rgba(238,230,216,.72);font-size:15px;line-height:1.8}
            .offer-empty-link{display:inline-flex;align-items:center;gap:8px;margin-top:22px;color:var(--gold-light);font-size:13px;font-weight:700;letter-spacing:.04em}
            .offer-empty-link :global(svg){transition:transform .2s ease}
            .offer-empty-link:hover :global(svg){transform:translate(3px,-3px)}
            @media(max-width:640px){.offer-empty{grid-template-columns:1fr;gap:12px;padding:26px 22px;text-align:center}.offer-empty-art{max-width:260px}.offer-empty-copy h3{margin-inline:auto}.offer-empty-copy p{margin-inline:auto}.offer-empty-link{justify-content:center}}
            @media(prefers-reduced-motion:reduce){.offer-empty-art :global(animateTransform),.offer-empty-art :global(animate){display:none}}
          `}</style>
        </section>
      );
    }
    if (type === 'event') {
      return (
        <section className="event-empty" aria-labelledby="event-empty-title">
          <div className="event-empty-art" aria-hidden="true">
            <svg viewBox="0 0 360 230" role="presentation" focusable="false">
              <defs>
                <linearGradient id="event-orbit" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ead09b" />
                  <stop offset="1" stopColor="#64775f" />
                </linearGradient>
              </defs>
              <ellipse cx="180" cy="116" rx="132" ry="72" fill="none" stroke="url(#event-orbit)" strokeWidth="1.2" strokeDasharray="3 8" opacity=".7">
                <animateTransform attributeName="transform" type="rotate" from="0 180 116" to="360 180 116" dur="38s" repeatCount="indefinite" />
              </ellipse>
              <ellipse cx="180" cy="116" rx="93" ry="48" fill="none" stroke="#ead09b" strokeWidth="1" opacity=".35" />
              <circle cx="180" cy="116" r="35" fill="#c6ae7b" opacity=".12" />
              <rect x="151" y="82" width="58" height="68" rx="8" fill="#102536" stroke="#ead09b" strokeWidth="1.4" />
              <path d="M151 101h58" stroke="#ead09b" strokeWidth="1.4" />
              <path d="M165 76v14M195 76v14" stroke="#ead09b" strokeWidth="3" strokeLinecap="round" />
              <path d="M164 115h10m8 0h14m-32 12h10m8 0h14" stroke="#ead09b" strokeWidth="2" strokeLinecap="round" opacity=".8" />
              <circle cx="67" cy="91" r="4" fill="#ead09b"><animate attributeName="opacity" values=".25;1;.25" dur="3s" repeatCount="indefinite" /></circle>
              <circle cx="286" cy="146" r="5" fill="#64775f"><animate attributeName="opacity" values="1;.3;1" dur="4s" repeatCount="indefinite" /></circle>
              <path d="M72 164c24 17 46 23 70 21m76-1c25-3 47-13 69-29" fill="none" stroke="#ead09b" strokeWidth="1" strokeLinecap="round" opacity=".45" />
              <path d="M85 61l5-9 5 9-5 9zM270 69l4-7 4 7-4 7z" fill="#ead09b" opacity=".8" />
            </svg>
          </div>
          <div className="event-empty-copy">
            <span className="event-empty-kicker">THE NEXT EXPERIENCE</span>
            <h3 id="event-empty-title">Something worth making time for.</h3>
            <p>We’re shaping what comes next. New gatherings, workshops and experiences will appear here as dates are confirmed.</p>
            <Link className="event-empty-link" href="/contact">Ask us what’s coming <ArrowUpRight size={15} /></Link>
          </div>
          <style jsx>{`
            .event-empty{display:grid;grid-template-columns:minmax(220px,.85fr) 1.15fr;align-items:center;gap:clamp(28px,6vw,84px);max-width:920px;margin:12px auto 0;padding:clamp(24px,5vw,56px);border:1px solid rgba(198,174,123,.24);background:linear-gradient(125deg,rgba(7,24,34,.62),rgba(16,37,54,.35));}
            .event-empty-art{width:100%;max-width:360px;margin:auto}
            .event-empty-art svg{display:block;width:100%;height:auto;overflow:visible}
            .event-empty-kicker{color:var(--gold-light);font-size:10px;font-weight:700;letter-spacing:.2em}
            .event-empty-copy h3{max-width:14ch;margin:12px 0 14px;font:400 clamp(28px,3.5vw,44px)/1.12 var(--serif);color:var(--cream)}
            .event-empty-copy p{max-width:460px;margin:0;color:rgba(238,230,216,.72);font-size:15px;line-height:1.8}
            .event-empty-link{display:inline-flex;align-items:center;gap:8px;margin-top:22px;color:var(--gold-light);font-size:13px;font-weight:700;letter-spacing:.04em}
            .event-empty-link :global(svg){transition:transform .2s ease}
            .event-empty-link:hover :global(svg){transform:translate(3px,-3px)}
            @media(max-width:640px){.event-empty{grid-template-columns:1fr;gap:12px;padding:26px 22px;text-align:center}.event-empty-art{max-width:260px}.event-empty-copy h3{margin-inline:auto}.event-empty-copy p{margin-inline:auto}.event-empty-link{justify-content:center}}
            @media(prefers-reduced-motion:reduce){.event-empty-art :global(animateTransform),.event-empty-art :global(animate){display:none}}
          `}</style>
        </section>
      );
    }
    return <div className="empty-content"><p>{empty[type]}</p></div>;
  }
  return <div className="entry-grid">{entries.map((entry) => <EntryCard key={entry.id} entry={entry} />)}</div>;
}
