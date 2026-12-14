import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
import { PageHero, EditorialSectionHeading } from '@/components/editorial';

const landscape = 'https://theprimalrecalibration.com.au/_assets/media/c34648cd9d4470b1b05eab46a5856c72.jpg';

export const metadata: Metadata = {
  title: 'Events',
  description: 'Explore upcoming events and experiences from The Primal Recalibration.',
};

export default async function EventsPage() {
  const entries = await getEntries('event', 30);
  return (
    <main className="editorial-page">
      <PageHero
        title={<>Events &<br /><em>experiences.</em></>}
        description="Make time to step away from the everyday, connect with others and see things from a new perspective."
        image={landscape}
      />
      <section className="editorial-listing">
        <div className="editorial-listing-inner">
          <EditorialSectionHeading title="Upcoming dates" description="Event details are updated as new experiences are announced." />
          <EntryGrid entries={entries} type="event" />
        </div>
      </section>
    </main>
  );
}
