import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { InsightsExplorer } from '@/components/insights-explorer';
import { PageHero, EditorialSectionHeading } from '@/components/editorial';

const landscape = 'https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg';

export const metadata: Metadata = {
  title: 'Insights',
  description: 'Reflections on purpose, responsibility and the choices that shape everyday life.',
};

export default async function InsightsPage() {
  const entries = await getEntries('article', 100, true);
  return (
    <main className="editorial-page">
      <PageHero
        title={<>Pause. Reflect.<br /><em>Move forward.</em></>}
        description="Short reflections and practical ideas for the way you live, work and lead."
        image={landscape}
      />
      <section className="editorial-listing">
        <div className="editorial-listing-inner">
          <EditorialSectionHeading title="Recent writing" description="Search for a topic or browse at your own pace." />
          <InsightsExplorer entries={entries} />
        </div>
      </section>
    </main>
  );
}
