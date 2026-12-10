import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';

export const metadata: Metadata = {
  title: 'Offers',
  description: 'Explore the current offers available through The Primal Recalibration.',
};

export default async function SpecialsPage() {
  const entries = await getEntries('special', 30);
  return (
    <main>
      <section className="page-hero page-hero-specials">
        <div className="page-hero-inner">
          <h1>Ways to <em>begin.</em></h1>
          <p>See the current ways to work with The Primal Recalibration.</p>
        </div>
      </section>
      <section className="section-wrap listing-section">
        <div className="section-heading">
          <div>
            <h2>Available offers</h2>
            <p>Choose an option that feels like the right next step.</p>
          </div>
        </div>
        <EntryGrid entries={entries} type="special" />
      </section>
    </main>
  );
}
