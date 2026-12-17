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
    if (type === 'special') {
      return (
        <section className="entry-empty" aria-labelledby="offer-empty-title">
          <div className="entry-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 48 48" fill="none">
              <path d="M8 15.5h32v21H8z" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 21h32M17 15.5v-4h14v4" stroke="currentColor" strokeWidth="1.5" />
              <path d="M17 28h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <div className="entry-empty-copy">
            <h3 id="offer-empty-title">No current offers.</h3>
            <p>Contact John to talk through what you need.</p>
            <Link className="entry-empty-link" href="/contact">Get in touch <ArrowUpRight size={15} /></Link>
          </div>
        </section>
      );
    }
    if (type === 'event') {
      return (
        <section className="entry-empty" aria-labelledby="event-empty-title">
          <div className="entry-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 48 48" fill="none">
              <rect x="8" y="12" width="32" height="28" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 20h32M17 8v8m14-8v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M17 27h5m4 0h5m-14 6h5m4 0h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <div className="entry-empty-copy">
            <h3 id="event-empty-title">No upcoming events.</h3>
            <p>Get in touch to hear what’s being planned.</p>
            <Link className="entry-empty-link" href="/contact">Contact us <ArrowUpRight size={15} /></Link>
          </div>
        </section>
      );
    }
    return <div className="empty-content"><p>{empty[type]}</p></div>;
  }
  return <div className="entry-grid">{entries.map((entry) => <EntryCard key={entry.id} entry={entry} />)}</div>;
}
