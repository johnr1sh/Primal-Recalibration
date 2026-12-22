import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
import { PageHero, EditorialSectionHeading } from '@/components/editorial';
import { JsonLd } from '@/components/structured-data';
import { absoluteUrl, createBreadcrumbSchema, createPageMetadata, createWebPageSchema } from '@/lib/seo';

const landscape = '/demo-studio.svg';

export const metadata: Metadata = createPageMetadata({
  title: 'Upcoming Events & Experiences',
  description: 'Browse sample events and experiences created to demonstrate the website's content management features.',
  path: '/events',
});

export default async function EventsPage() {
  const entries = await getEntries('event', 30);
  return (
    <main className="editorial-page">
      <JsonLd data={createWebPageSchema({name:"Upcoming Events & Experiences",description:"Browse fictional sample events published for this website demonstration.",path:"/events",type:"CollectionPage",mainEntity:{
        "@type":"ItemList",
        "itemListElement":entries.map((entry,index)=>({
          "@type":"ListItem",
          "position":index+1,
          "item":{"@type":"Thing","name":entry.title,"url":absoluteUrl("/events/"+entry.slug)},
        })),
      }})} />
      <JsonLd data={createBreadcrumbSchema([{name:"Home",path:"/"},{name:"Events",path:"/events"}])} />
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
