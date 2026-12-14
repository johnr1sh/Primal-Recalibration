import Link from 'next/link';
import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
import { HomeExperience } from '@/components/home-experience';

export default async function HomePage() {
  const [events, specials, articles] = await Promise.all([
    getEntries('event', 3),
    getEntries('special', 2),
    getEntries('article', 3),
  ]);

  return (
    <main className="home-page primal-home">
      <HomeExperience />

      {events.length > 0 && (
        <section className="home-dynamic-section primal-dynamic" aria-labelledby="home-events-title">
          <div className="home-dynamic-inner">
            <div className="section-heading">
              <div>
                <span className="home-kicker">Meet, learn and take part</span>
                <h2 id="home-events-title">Upcoming events</h2>
              </div>
              <Link className="subtle-link" href="/events">All events <ArrowRight size={15} /></Link>
            </div>
            <EntryGrid entries={events} type="event" />
          </div>
        </section>
      )}

      {specials.length > 0 && (
        <section className="home-specials primal-specials" aria-labelledby="home-specials-title">
          <div className="home-specials-copy">
            <span className="home-kicker">A way to get started</span>
            <h2 id="home-specials-title">Current offers</h2>
            <p>Explore the options currently available through The Primal Recalibration.</p>
            <Link className="home-text-link" href="/specials">View offers <ArrowRight size={15} /></Link>
          </div>
          <div className="home-specials-content"><EntryGrid entries={specials} type="special" /></div>
        </section>
      )}

      {articles.length > 0 && (
        <section className="home-dynamic-section primal-dynamic" aria-labelledby="home-insights-title">
          <div className="home-dynamic-inner">
            <div className="section-heading">
              <div>
                <span className="home-kicker">Thoughts to take with you</span>
                <h2 id="home-insights-title">From the journal</h2>
              </div>
              <Link className="subtle-link" href="/insights">Read insights <ArrowRight size={15} /></Link>
            </div>
            <EntryGrid entries={articles} type="article" />
          </div>
        </section>
      )}

      <section className="home-contact primal-contact" aria-labelledby="home-contact-title">
        <div>
          <span className="home-kicker">No pressure. Just a first step.</span>
          <h2 id="home-contact-title">A conversation can change the way forward.</h2>
          <p>Speak with John about coaching, online sessions or what might be right for your situation.</p>
        </div>
        <Link className="button" href="/contact#booking">
          Book a conversation <MessageCircle size={16} /><ArrowUpRight size={15} />
        </Link>
      </section>
    </main>
  );
}
