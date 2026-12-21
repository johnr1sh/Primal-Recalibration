import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getEntries, getSitePageContent } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
import { HomeExperience } from '@/components/home-experience';
import { EditorialCTA, EditorialSectionHeading } from '@/components/editorial';
import { JsonLd } from '@/components/structured-data';
import { absoluteUrl, createPageMetadata, createWebPageSchema } from '@/lib/seo';

export const metadata = createPageMetadata({
  title: 'Coaching Conversations for Men',
  description: 'Purposeful coaching conversations for men with John England. Explore coaching, upcoming events and reflections on purpose, responsibility and direction.',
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
        name: 'The Primal Recalibration | Coaching Conversations for Men',
        description: 'Purposeful coaching conversations for men with John England, with online conversations available across Australia.',
        path: '/',
        mainEntity: { '@id': absoluteUrl('/#organization') },
      })} />
      <HomeExperience aboutPortraitImageUrl={aboutPage?.portrait_image_url || 'https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg'} />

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
                description="Explore the options currently available through The Primal Recalibration."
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
        description="Talk with John about where you are, what matters and what you would like to change."
        href="/contact#booking"
        label="Request a conversation"
        secondaryHref="/coaching"
      />
    </main>
  );
}
