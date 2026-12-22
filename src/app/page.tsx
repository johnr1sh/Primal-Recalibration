import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getEntries, getSitePageContent } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
import { HomeExperience } from '@/components/home-experience';
import { EditorialCTA, EditorialSectionHeading } from '@/components/editorial';
import { JsonLd } from '@/components/structured-data';
import { absoluteUrl, createPageMetadata, createWebPageSchema } from '@/lib/seo';

export const metadata = createPageMetadata({
  title: 'Personal Coaching & Direction',
  description: 'A fictional coaching studio demo with practical conversations about clarity, priorities and deliberate next steps.',
  path: '/',
});

export default async function HomePage() {
  const [events, specials, articles, aboutPage] = await Promise.all([
    getEntries('event', 3),
    getEntries('special', 2),
    getEntries('article', 3),
    getSitePageContent<{ portrait_image_url?: string }>('about'),
  ]);

  return (
    <main className="home-page">
      <JsonLd data={createWebPageSchema({
        name: 'Northline Coaching Studio | Personal Coaching & Direction',
        description: 'A fictional coaching studio demo exploring clarity, priorities and practical next steps.',
        path: '/',
        mainEntity: { '@id': absoluteUrl('/#organization') },
      })} />
      <HomeExperience aboutPortraitImageUrl={aboutPage?.portrait_image_url || '/demo-portrait.svg'} />

      {events.length > 0 && (
        <section className="home-content-section home-content-events">
          <div className="home-content-inner">
            <div className="home-content-heading">
              <EditorialSectionHeading
                title="Upcoming events"
                description="Make time to step away from the everyday and take part."
              />
              <Link className="reference-text-link" href="/events">All events <ArrowUpRight size={16} /></Link>
            </div>
            <EntryGrid entries={events} type="event" />
          </div>
        </section>
      )}

      {specials.length > 0 && (
        <section className="home-content-section home-content-specials">
          <div className="home-content-inner">
            <div className="home-content-heading">
              <EditorialSectionHeading
                title="Current ways to begin"
                description="Explore sample ways to begin with Northline Coaching Studio."
              />
              <Link className="reference-text-link" href="/specials">View offers <ArrowUpRight size={16} /></Link>
            </div>
            <EntryGrid entries={specials} type="special" />
          </div>
        </section>
      )}

      {articles.length > 0 && (
        <section className="home-content-section home-content-insights">
          <div className="home-content-inner">
            <div className="home-content-heading">
              <EditorialSectionHeading
                title="From the journal"
                description="Reflections on purpose, responsibility and the choices that shape everyday life."
              />
              <Link className="reference-text-link" href="/insights">Read insights <ArrowUpRight size={16} /></Link>
            </div>
            <EntryGrid entries={articles} type="article" />
          </div>
        </section>
      )}

      <EditorialCTA
        title={<>Your next step<br /><em>starts with a conversation.</em></>}
        description="Explore a practical next step with Northline Coaching Studio."
        href="/contact#booking"
        label="Request a conversation"
        secondaryHref="/coaching"
      />
    </main>
  );
}
