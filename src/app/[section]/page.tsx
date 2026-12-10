import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getEntries, EntryType } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';

const config: Record<string, { title: string; description: string; type: EntryType }> = {
  events: {
    title: 'Events & experiences',
    description: 'Make time to step away from the everyday, connect with others and see things from a new perspective.',
    type: 'event',
  },
  specials: {
    title: 'Ways to begin.',
    description: 'Explore the current offers available through The Primal Recalibration.',
    type: 'special',
  },
  insights: {
    title: 'Pause. Reflect. Move forward.',
    description: 'Ideas and reflections to help bring more intention to the way you live and lead.',
    type: 'article',
  },
};

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  const item = config[section];
  return item ? { title: item.title, description: item.description } : {};
}

export default async function ListingPage({ params }: Props) {
  const { section } = await params;
  const item = config[section];
  if (!item) notFound();

  const entries = await getEntries(item.type, 30);
  const heading = section === 'events' ? 'Upcoming events' : section === 'specials' ? 'Available offers' : 'Recent writing';

  return (
    <main>
      <section className={'page-hero page-hero-' + section}>
        <div className="page-hero-inner">
          <h1>{item.title}</h1>
          <p>{item.description}</p>
        </div>
      </section>
      <section className="section-wrap listing-section">
        <div className="section-heading">
          <div><h2>{heading}</h2></div>
        </div>
        <EntryGrid entries={entries} type={item.type} />
      </section>
    </main>
  );
}
