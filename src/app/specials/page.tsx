import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
export const metadata:Metadata = { title:'Specials', description:'See current offers and opportunities from The Primal Recalibration.' };
export default async function SpecialsPage() {
  const entries = await getEntries('special',30);
  return <main><section className="page-hero page-hero-specials"><div className="page-hero-inner"><span className="eyebrow">CURRENT OPPORTUNITIES</span><h1>Ways to <em>begin.</em></h1><p>Explore the current offers and opportunities available through The Primal Recalibration.</p></div></section>
    <section className="section-wrap listing-section"><div className="section-heading"><div><span className="eyebrow">AVAILABLE NOW</span><h2>Current specials</h2><p>Offers shown here are managed and updated by the site owner.</p></div></div><EntryGrid entries={entries} type="special"/></section></main>;
}
