import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
import { PageHero, EditorialSectionHeading } from '@/components/editorial';
import { siteMedia } from '@/lib/site-media';

const dusk = siteMedia.nightSky;

export const metadata: Metadata = {
  title: 'Offers',
  description: 'Explore the current offers available through The Primal Recalibration.',
};

export default async function SpecialsPage() {
  const entries = await getEntries('special', 30);
  return (
    <main className="editorial-page">
      <PageHero
        title={<>Ways to<br /><em>begin.</em></>}
        description="See the current ways to work with The Primal Recalibration."
        image={dusk}
      />
      <section className="editorial-listing editorial-listing-paper">
        <div className="editorial-listing-inner">
          <EditorialSectionHeading title="Available offers" description="Choose an option that feels like the right next step." />
          <EntryGrid entries={entries} type="special" />
        </div>
      </section>
    </main>
  );
}
