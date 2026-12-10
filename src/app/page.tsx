import Link from 'next/link';
import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';

const steps = [
  { number: '01', title: 'Get clear', copy: 'Name what feels out of step and what you would like to change.' },
  { number: '02', title: 'Find your footing', copy: 'Understand the patterns, pressures and reactions shaping your days.' },
  { number: '03', title: 'Choose your direction', copy: 'Reconnect with what matters and decide what comes next.' },
  { number: '04', title: 'Put it into practice', copy: 'Turn good intentions into realistic habits and deliberate choices.' },
];

export default async function HomePage() {
  const [events, specials, articles] = await Promise.all([
    getEntries('event', 3),
    getEntries('special', 2),
    getEntries('article', 3),
  ]);

  return (
    <main className="home-page">
      <section className="home7-hero">
        <figure className="home7-image-wrap">
          <img src="https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg" alt="First light breaking over a mountain range" fetchPriority="high" />
          <figcaption className="home7-photo-note">
            <strong>John England</strong>
            <span>Queensland, Australia</span>
          </figcaption>
        </figure>
        <div className="home7-copy">
          <span className="home-kicker">The Primal Recalibration</span>
          <h1>Reclaim your <span className="highlight-block">fire.</span><br />Find your direction.</h1>
          <p>Purposeful coaching conversations for men who are ready to take an honest look at where they are and decide what comes next.</p>
          <div className="home7-actions">
            <Link className="button" href="/contact">Start a conversation <ArrowUpRight size={16} /></Link>
            <Link className="home-text-link" href="/coaching">Explore coaching <ArrowRight size={15} /></Link>
          </div>
          <div className="home7-signoff">Born of Fire. Forged in Purpose.</div>
        </div>
        <span className="home7-doodle" aria-hidden="true" />
        <div className="ambient-orbit" aria-hidden="true"><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="82"/><circle cx="120" cy="120" r="104"/><path d="M16 120h208M120 16v208M47 47l146 146M193 47L47 193"/></svg></div>
      </section>

      <section className="home-photo-band">
        <div className="home-photo-grid">
          <figure className="home-photo-card">
            <img src="https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg" alt="John England outdoors" loading="lazy" />
            <figcaption><strong>John England</strong>PERSONAL COACHING · QUEENSLAND</figcaption>
          </figure>
          <figure className="home-photo-card">
            <img src="https://theprimalrecalibration.com.au/_assets/media/c34648cd9d4470b1b05eab46a5856c72.jpg" alt="A lone figure beneath a wide night sky" loading="lazy" />
            <figcaption><strong>Make room to think.</strong>A DIFFERENT PERSPECTIVE STARTS WITH A PAUSE</figcaption>
          </figure>
        </div>
        <div className="home-photo-caption">
          <span className="home-kicker">What this work is about</span>
          <h2>Less noise.<br />More direction.</h2>
          <p>A place to step back, look at the patterns shaping your life and reconnect with the person you want to be.</p>
        </div>
      </section>

      <section className="home-statement">
        <span className="home-kicker">A grounded place to begin</span>
        <h2>Meet the moment you are in.<br /><em>Choose what happens next.</em></h2>
        <p>There is no script to follow and no need to arrive with everything worked out. Start with an honest conversation about what matters now.</p>
      </section>

      <section className="home-method">
        <div className="home-method-head">
          <div>
            <span className="home-kicker">The work, step by step</span>
            <h2>Clarity first.<br /><em>Then deliberate action.</em></h2>
          </div>
          <p>Every conversation starts with your circumstances. The aim is to understand what is happening and work towards changes you can put into practice.</p>
        </div>
        <div className="home-method-grid">
          {steps.map((step) => (
            <article className="home-step" key={step.number}>
              <span className="home-step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </article>
          ))}
        </div>
      </section>

      {events.length > 0 && (
        <section className="home-dynamic-section">
          <div className="home-dynamic-inner">
            <div className="section-heading">
              <div><span className="home-kicker">Meet, learn and take part</span><h2>Upcoming events</h2></div>
              <Link className="subtle-link" href="/events">All events <ArrowRight size={15} /></Link>
            </div>
            <EntryGrid entries={events} type="event" />
          </div>
        </section>
      )}

      {specials.length > 0 && (
        <section className="home-specials">
          <div className="home-specials-copy">
            <span className="home-kicker">A way to get started</span>
            <h2>Current offers</h2>
            <p>Explore the options currently available through The Primal Recalibration.</p>
            <Link className="home-text-link" href="/specials">View offers <ArrowRight size={15} /></Link>
          </div>
          <div className="home-specials-content"><EntryGrid entries={specials} type="special" /></div>
        </section>
      )}

      {articles.length > 0 && (
        <section className="home-dynamic-section">
          <div className="home-dynamic-inner">
            <div className="section-heading">
              <div><span className="home-kicker">Thoughts to take with you</span><h2>From the journal</h2></div>
              <Link className="subtle-link" href="/insights">Read insights <ArrowRight size={15} /></Link>
            </div>
            <EntryGrid entries={articles} type="article" />
          </div>
        </section>
      )}

      <section className="home-contact">
        <div>
          <span className="home-kicker">No pressure. Just a first step.</span>
          <h2>A conversation can change the way forward.</h2>
          <p>Speak with John about coaching, online sessions or what might be right for your situation.</p>
        </div>
        <Link className="button" href="https://calendly.com/admin-theprimalrecalibration/30min" target="_blank" rel="noreferrer">
          Book a conversation <MessageCircle size={16} /><ArrowUpRight size={15} />
        </Link>
      </section>
    </main>
  );
}
