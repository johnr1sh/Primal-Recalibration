import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { InsightsExplorer } from '@/components/insights-explorer';

export const metadata: Metadata = {
  title: 'Insights',
  description: 'Reflections on purpose, responsibility and the choices that shape everyday life.',
};

export default async function InsightsPage() {
  const entries = await getEntries('article', 100);
  return (
    <main>
      <section className="page-hero page-hero-insights">
        <div className="page-hero-inner">
          <h1>Pause. Reflect.<br /><em>Move forward.</em></h1>
          <p>Short reflections and practical ideas for the way you live, work and lead.</p>
        </div>
      </section>
      <section className="section-wrap listing-section">
        <div className="section-heading">
          <div>
            <h2>Recent writing</h2>
            <p>Ideas to consider at your own pace. Search for a topic or browse at your own speed.</p>
          </div>
        </div>
        <InsightsExplorer entries={entries} />
      </section>
    </main>
  );
}
