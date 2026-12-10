import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
export const metadata:Metadata = { title:'Insights', description:'Read perspectives on purpose, personal responsibility and masculine leadership.' };
export default async function InsightsPage() {
  const entries = await getEntries('article',30);
  return <main><section className="page-hero page-hero-insights"><div className="page-hero-inner"><span className="eyebrow">THOUGHTS & PERSPECTIVES</span><h1>Pause. Reflect.<br/><em>Move forward.</em></h1><p>Ideas and reflections to help bring more intention to the way you live and lead.</p></div></section>
    <section className="section-wrap listing-section"><div className="section-heading"><div><span className="eyebrow">THE JOURNAL</span><h2>Recent insights</h2><p>Fresh perspectives will appear here as they are published.</p></div></div><EntryGrid entries={entries} type="article"/></section></main>;
}
