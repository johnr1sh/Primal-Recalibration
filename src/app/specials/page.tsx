import type { Metadata } from 'next';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
import { PageHero, EditorialSectionHeading } from '@/components/editorial';
import { JsonLd } from '@/components/structured-data';
import { absoluteUrl, createBreadcrumbSchema, createPageMetadata, createWebPageSchema } from '@/lib/seo';

const dusk = 'https://theprimalrecalibration.com.au/_assets/media/c34648cd9d4470b1b05eab46a5856c72.jpg';

export const metadata: Metadata = createPageMetadata({
  title: 'Current Offers | The Primal Recalibration',
  description: 'Explore current offers from The Primal Recalibration. Review the details of each available option and contact John to discuss your next step.',
  path: '/specials',
});

export default async function SpecialsPage() {
  const entries = await getEntries('special', 30);
  return (
    <main className="editorial-page">
      <JsonLd data={createWebPageSchema({name:"Available Offers",description:"Explore current offers from The Primal Recalibration.",path:"/specials",type:"CollectionPage",mainEntity:{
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
