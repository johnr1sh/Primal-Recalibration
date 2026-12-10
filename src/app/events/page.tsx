import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
export const metadata:Metadata = { title:'Events', description:'Explore upcoming events and experiences from The Primal Recalibration.' };
export default async function EventsPage() {
  const entries = await getEntries('event',30);
  return <main><section className="page-hero page-hero-events"><div className="page-hero-inner"><span className="eyebrow">GATHER & CONNECT</span><h1>Events &<br/><em>experiences.</em></h1><p>Make time to step away from the everyday, connect with others and see things from a new perspective.</p></div></section>
    <section className="section-wrap listing-section"><div className="section-heading"><div><span className="eyebrow">WHAT’S COMING UP</span><h2>Upcoming dates</h2><p>Event details are updated as new experiences are announced.</p></div></div><EntryGrid entries={entries} type="event"/></section></main>;
}
