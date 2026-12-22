import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
import { PageHero, EditorialSectionHeading } from '@/components/editorial';
import { JsonLd } from '@/components/structured-data';
import { absoluteUrl, createBreadcrumbSchema, createPageMetadata, createWebPageSchema } from '@/lib/seo';

const dusk = '/demo-studio.svg';

export const metadata: Metadata = createPageMetadata({
  title: 'Current Offers',
  description: 'Browse sample offers created to demonstrate the website's content management features.',
  path: '/specials',
});

export default async function SpecialsPage() {
  const entries = await getEntries('special', 30);
  return (
    <main className="editorial-page">
      <JsonLd data={createWebPageSchema({name:"Available Offers",description:"Browse fictional sample offers published for this website demonstration.",path:"/specials",type:"CollectionPage",mainEntity:{
        "@type":"ItemList",
        "itemListElement":entries.map((entry,index)=>({
          "@type":"ListItem",
          "position":index+1,
          "item":{"@type":"Thing","name":entry.title,"url":absoluteUrl("/specials/"+entry.slug)},
        })),
      }})} />
      <JsonLd data={createBreadcrumbSchema([{name:"Home",path:"/"},{name:"Offers",path:"/specials"}])} />
      <PageHero
        title={<>Ways to<br /><em>begin.</em></>}
        description="See the current ways to work with Northline Coaching Studio."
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
