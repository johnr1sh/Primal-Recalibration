import Link from 'next/link';
import Image from 'next/image';
import { isOptimizableSiteImage, localizeSiteImage } from '@/lib/image-urls';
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
  const imageUrl=localizeSiteImage(entry.image_url,"/7abb7f7039c399a096d02814d36706be.jpg");
  const publishedDate = entry.published_at ? formatDate(entry.published_at) : null;

  return (
    <article className="entry-card">
      <Link href={href} className="entry-image-link" aria-label={'Read ' + entry.title}>
        {imageUrl
          ? isOptimizableSiteImage(imageUrl)
            ? <Image className="entry-image" src={imageUrl} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" loading="lazy" />
            : <img className="entry-image" src={imageUrl} alt="" loading="lazy" decoding="async" />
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
        <h3><Link href={href}>{entry.title}</Link></h3>
        {entry.summary && <p>{entry.summary}</p>}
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
    return <div className="empty-content"><p>{empty[type]}</p></div>;
  }
  return <div className="entry-grid">{entries.map((entry) => <EntryCard key={entry.id} entry={entry} />)}</div>;
}
