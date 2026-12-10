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
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="home-byline">Coaching with John England <span>Queensland, Australia</span></p>
          <h1>Reclaim your fire.<br /><em>Reclaim your direction.</em></h1>
          <p className="home-hero-lead">A grounded space to pause, make sense of where you are, and take your next step with purpose.</p>
          <div className="home-hero-actions">
            <Link className="button button-dark" href="/contact">Start a conversation <ArrowUpRight size={16} /></Link>
            <Link className="home-text-link" href="/coaching">How coaching works <ArrowRight size={15} /></Link>
          </div>
          <div className="home-hero-signoff">
            <span className="home-signoff-line" />
            <span>For the man ready to move forward.</span>
          </div>
        </div>

        <figure className="home-hero-visual">
          <img
            src="https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg"
            alt="First light over a mountain landscape"
            fetchPriority="high"
          />
          <div className="home-hero-image-shade" />
          <svg className="home-photo-ornament" viewBox="0 0 640 560" fill="none" aria-hidden="true">
            <path d="M-40 410C90 330 150 330 245 365C345 402 445 395 680 230" />
            <path d="M-45 445C85 365 160 365 252 398C350 433 458 425 690 263" />
            <path d="M-50 480C84 403 165 401 260 432C361 465 470 457 695 297" />
            <circle cx="500" cy="112" r="62" />
            <circle cx="500" cy="112" r="82" />
          </svg>
          <figcaption>
            <span>John England</span>
            <span>Queensland, Australia</span>
          </figcaption>
        </figure>
      </section>

      <section className="home-intro">
        <h2>Sometimes you know something needs to change. You just can’t see the next step yet.</h2>
        <p>Coaching gives you room to slow down, look honestly at what is happening, and decide how you want to move forward.</p>
      </section>

      <section className="home-method">
        <div className="home-method-heading">
          <div>
            <span className="home-section-kicker">A place to begin</span>
            <h2>Start with what matters.<br /><em>Build from there.</em></h2>
          </div>
          <p>There is no one-size-fits-all formula. The work starts with your life as it is now, and the changes you are ready to make.</p>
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

      <section className="home-founder">
        <figure className="home-founder-photo">
          <img
            src="https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg"
            alt="John England outdoors"
            loading="lazy"
          />
          <figcaption>John England</figcaption>
        </figure>
        <div className="home-founder-copy">
          <span className="home-section-kicker">The person behind the work</span>
          <h2>A real conversation.<br /><em>Not another formula.</em></h2>
          <p>You do not need to arrive with everything worked out. Start with what is happening in your life, what matters to you, and what you want to be different.</p>
          <Link className="home-text-link" href="/about">A little about John <ArrowRight size={15} /></Link>
        </div>
        <svg className="home-founder-ornament" viewBox="0 0 260 260" fill="none" aria-hidden="true">
          <circle cx="130" cy="130" r="86" />
          <circle cx="130" cy="130" r="111" />
          <path d="M130 0V260M0 130H260" />
        </svg>
      </section>

      {events.length > 0 && (
        <section className="browse-section content-section home-listing">
          <div className="section-heading">
            <div>
              <span className="home-section-kicker">Meet, learn and take part</span>
              <h2>Upcoming events</h2>
            </div>
            <Link className="subtle-link" href="/events">See all events <ArrowRight size={15} /></Link>
          </div>
          <EntryGrid entries={events} type="event" />
        </section>
      )}

      {specials.length > 0 && (
        <section className="home-specials">
          <div className="home-specials-copy">
            <span className="home-section-kicker">A way to get started</span>
            <h2>Current offers</h2>
            <p>Take a look at the options currently available.</p>
            <Link className="button button-light" href="/specials">View offers <ArrowUpRight size={16} /></Link>
          </div>
          <div className="home-specials-content">
            <EntryGrid entries={specials} type="special" />
          </div>
        </section>
      )}

      {articles.length > 0 && (
        <section className="browse-section content-section home-listing home-insights">
          <div className="section-heading">
            <div>
              <span className="home-section-kicker">Thoughts to take with you</span>
              <h2>From the journal</h2>
            </div>
            <Link className="subtle-link" href="/insights">Read all <ArrowRight size={15} /></Link>
          </div>
          <EntryGrid entries={articles} type="article" />
        </section>
      )}

      <section className="home-contact">
        <div>
          <span className="home-section-kicker">No pressure. Just a first step.</span>
          <h2>A conversation is a good place to start.</h2>
          <p>Talk through where you are and what you would like to change.</p>
        </div>
        <Link className="button button-dark" href="/contact"><MessageCircle size={16} /> Let’s talk <ArrowUpRight size={15} /></Link>
      </section>
    </main>
  );
}
