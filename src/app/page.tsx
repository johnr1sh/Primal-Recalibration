import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CalendarDays, MessageCircle } from 'lucide-react';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';

export default async function HomePage(){
  const [events,specials,articles]=await Promise.all([
    getEntries('event',3),getEntries('special',2),getEntries('article',3),
  ]);

  return <main>
    <section className="home-hero">
      <div className="home-hero-copy">
        <span className="home-eyebrow"><i/> MEN’S PURPOSE & MASCULINE LEADERSHIP · AUSTRALIA</span>
        <h1>Reclaim your fire.<br/><em>Reclaim your direction.</em></h1>
        <p>For the dad, the man, and the leader you must become. Practical men’s coaching to rebuild clarity, emotional steadiness and a stronger sense of purpose.</p>
        <div className="home-hero-actions">
          <Link className="button button-dark" href="/contact">Let’s talk <ArrowUpRight size={16}/></Link>
          <Link className="home-text-link" href="/coaching">Explore the coaching <ArrowRight size={15}/></Link>
        </div>
        <div className="home-hero-note"><span>JOHN ENGLAND</span><i/> MEN’S SUCCESS COACH · QUEENSLAND, AUSTRALIA</div>
      </div>
      <div className="home-hero-visual" role="img" aria-label="A man standing on a mountain at sunrise">
        <div className="home-visual-shade"/>
        <div className="home-visual-caption"><span>BORN OF FIRE.</span><strong>FORGED IN PURPOSE.</strong></div>
        <div className="home-visual-seal"><img src="https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png" alt=""/></div>
      </div>
    </section>

    <section className="home-intro">
      <p>WHEN YOU KNOW SOMETHING HAS TO CHANGE</p>
      <h2>You haven’t lost your fire. It’s time to find your direction again.</h2>
      <span>Coaching for men who feel stuck, disconnected or ready to make a meaningful change in how they live, lead and show up.</span>
    </section>

    <section className="home-method content-section">
      <div className="home-method-heading"><span className="campus-overline">THE PRIMAL RECALIBRATION</span><h2>Rebuild from the inside out.</h2><p>A practical process to help you move from surviving on autopilot to leading with intention.</p></div>
      <div className="home-method-list">
        <div><span>01</span><section><b>Identity reset</b><p>Recognise the patterns and stories that keep you stuck.</p></section></div>
        <div><span>02</span><section><b>Emotional steadiness</b><p>Build the ability to respond with greater control under pressure.</p></section></div>
        <div><span>03</span><section><b>Purpose and direction</b><p>Reconnect with what matters and choose your next steps.</p></section></div>
        <div><span>04</span><section><b>Structure and leadership</b><p>Put practical habits, boundaries and discipline into action.</p></section></div>
      </div>
      <Link className="subtle-link" href="/coaching">Explore the coaching approach <ArrowRight size={15}/></Link>
    </section>

    <section className="browse-section content-section home-listing">
      <div className="section-heading"><div><span className="campus-overline">WHAT’S COMING UP</span><h2>Events & experiences</h2><p>Find an opportunity to connect, learn and take part.</p></div><Link className="subtle-link" href="/events">All events <ArrowRight size={15}/></Link></div>
      <EntryGrid entries={events} type="event"/>
    </section>

    <section className="home-specials">
      <div className="home-specials-copy">
        <span className="campus-overline">CURRENT OPPORTUNITIES</span>
        <h2>Take the next step.</h2>
        <p>Explore current specials and opportunities to begin your recalibration.</p>
        <Link className="button button-light" href="/specials">View specials <ArrowUpRight size={16}/></Link>
      </div>
      <div className="home-specials-content">
        {specials.length>0?<EntryGrid entries={specials} type="special"/>:<p className="home-no-specials">There are no current specials listed. Check back soon for updates.</p>}
      </div>
    </section>

    <section className="browse-section content-section home-listing home-insights">
      <div className="section-heading"><div><span className="campus-overline">THOUGHTS & PERSPECTIVES</span><h2>Ideas to take with you.</h2><p>Reflections on purpose, identity and personal leadership.</p></div><Link className="subtle-link" href="/insights">All insights <ArrowRight size={15}/></Link></div>
      <EntryGrid entries={articles} type="article"/>
    </section>

    <section className="home-contact">
      <div><span className="campus-overline">THE FIRST STEP</span><h2>Let’s have a conversation.</h2><p>Talk about where you are, what you want to change and whether coaching is right for you.</p></div>
      <Link className="button button-dark" href="/contact"><MessageCircle size={16}/> Let’s talk <ArrowUpRight size={15}/></Link>
    </section>
  </main>;
}
