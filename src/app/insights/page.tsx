import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { InsightsExplorer } from '@/components/insights-explorer';
import { PageHero, EditorialSectionHeading } from '@/components/editorial';
import { JsonLd } from '@/components/structured-data';
import { absoluteUrl, createBreadcrumbSchema, createPageMetadata, createWebPageSchema } from '@/lib/seo';

const landscape = '/demo-landscape.svg';

export const metadata: Metadata = createPageMetadata({
  title: 'Insights & Reflections',
  description: 'Read fictional sample articles about clarity, priorities, reflection and practical decision-making.',
  path: '/insights',
});

export default async function InsightsPage() {
  const entries = await getEntries('article', 100, true);
  return (
    <main className="editorial-page">
      <JsonLd data={createWebPageSchema({name:"Insights on Purpose, Responsibility and Direction",description:"Fictional sample writing about clarity, priorities and deliberate action.",path:"/insights",type:"CollectionPage",mainEntity:{
        "@type":"ItemList",
        "itemListElement":entries.map((entry,index)=>({
          "@type":"ListItem",
          "position":index+1,
          "item":{"@type":"Thing","name":entry.title,"url":absoluteUrl("/insights/"+entry.slug)},
        })),
      }})} />
      <JsonLd data={createBreadcrumbSchema([{name:"Home",path:"/"},{name:"Insights",path:"/insights"}])} />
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
