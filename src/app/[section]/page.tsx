import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { getEntries, EntryType } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
import { PageHero, EditorialSectionHeading } from '@/components/editorial';
import { JsonLd } from '@/components/structured-data';
import { absoluteUrl, createBreadcrumbSchema, createPageMetadata, createWebPageSchema } from '@/lib/seo';

const config: Record<string, { title: ReactNode; plainTitle: string; description: string; type: EntryType; image: string; sectionTitle: string }> = {
  events: {
    title: <>Events &<br /><em>experiences.</em></>, plainTitle: 'Events & experiences',
    description: 'Make time to step away from the everyday, connect with others and see things from a new perspective.',
    type: 'event', image: 'https://theprimalrecalibration.com.au/_assets/media/c34648cd9d4470b1b05eab46a5856c72.jpg', sectionTitle: 'Upcoming dates',
  },
  specials: {
    title: <>Ways to<br /><em>begin.</em></>, plainTitle: 'Ways to begin',
    description: 'See the current ways to work with The Primal Recalibration.',
    type: 'special', image: 'https://theprimalrecalibration.com.au/_assets/media/c34648cd9d4470b1b05eab46a5856c72.jpg', sectionTitle: 'Available offers',
  },
  insights: {
    title: <>Pause. Reflect.<br /><em>Move forward.</em></>, plainTitle: 'Pause. Reflect. Move forward.',
    description: 'Ideas and reflections to help bring more intention to the way you live and lead.',
    type: 'article', image: 'https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg', sectionTitle: 'Recent writing',
  },
};

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  const item = config[section];
  if (!item) return { robots: { index: false, follow: true } };
  return createPageMetadata({ title: item.plainTitle, description: item.description, path: '/' + section });
}

export default async function ListingPage({ params }: Props) {
  const { section } = await params;
  const item = config[section];
  if (!item) notFound();
  const entries = await getEntries(item.type, 30);

  return (
    <main className="editorial-page">
      <JsonLd data={createWebPageSchema({name:item.plainTitle,description:item.description,path:"/"+section,type:"CollectionPage",mainEntity:{
        "@type":"ItemList",
        "itemListElement":entries.map((entry,index)=>({
          "@type":"ListItem",
          "position":index+1,
          "item":{"@type":"Thing","name":entry.title,"url":absoluteUrl("/"+section+"/"+entry.slug)},
        })),
      }})} />
      <JsonLd data={createBreadcrumbSchema([{name:"Home",path:"/"},{name:item.sectionTitle,path:"/"+section}])} />
      <PageHero title={item.title} description={item.description} image={item.image} />
      <section className="editorial-listing">
        <div className="editorial-listing-inner">
          <EditorialSectionHeading title={item.sectionTitle} />
          <EntryGrid entries={entries} type={item.type} />
        </div>
      </section>
    </main>
  );
}
