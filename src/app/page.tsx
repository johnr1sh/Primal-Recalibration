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
        <span className="home-eyebrow"><i/> MEN’S PURPOSE & MASCULINE LEADERSHIP</span>
        <h1>Make space for<br/><em>a better direction.</em></h1>
        <p>The Primal Recalibration is a space to pause, reconnect with what matters and take a more considered step forward.</p>
        <div className="home-hero-actions">
          <Link className="button button-dark" href="/contact">Start a conversation <ArrowUpRight size={16}/></Link>
          <Link className="home-text-link" href="/about">Discover the approach <ArrowRight size={15}/></Link>
        </div>
      </div>
      <aside className="home-hero-panel" aria-label="The recalibration approach">
        <span className="home-panel-label">THE REcalibration APPROACH</span>
        <ol>
          <li><span>01</span><div><b>Pause</b><small>Make room to notice what matters.</small></div></li>
          <li><span>02</span><div><b>Reflect</b><small>Get clear on where you are.</small></div></li>
          <li><span>03</span><div><b>Recalibrate</b><small>Choose a more intentional next step.</small></div></li>
        </ol>
        <span className="home-panel-foot">PURPOSE · PRESENCE · DIRECTION</span>
      </aside>
    </section>

    <section className="home-intro">
      <p>YOU DON’T HAVE TO KEEP RUNNING ON AUTOPILOT.</p>
      <h2>A little space can change the way forward.</h2>
      <span>Explore coaching, upcoming experiences and practical perspectives to help you move with greater intention.</span>
    </section>

    <section className="browse-section content-section home-listing">
      <div className="section-heading"><div><span className="campus-overline">WHAT’S COMING UP</span><h2>Events & experiences</h2><p>Find an opportunity to connect, learn and take part.</p></div><Link className="subtle-link" href="/events">All events <ArrowRight size={15}/></Link></div>
      <EntryGrid entries={events} type="event"/>
    </section>

    <section className="home-specials">
      <div className="home-specials-copy">
        <span className="campus-overline">CURRENT OPPORTUNITIES</span>
        <h2>Explore what’s available.</h2>
        <p>See current specials and ways to take the next step.</p>
        <Link className="button button-light" href="/specials">View specials <ArrowUpRight size={16}/></Link>
      </div>
      <div className="home-specials-content">
        {specials.length>0?<EntryGrid entries={specials} type="special"/>:<p className="home-no-specials">There are no current specials listed. Check back soon for updates.</p>}
      </div>
    </section>

    <section className="browse-section content-section home-listing home-insights">
      <div className="section-heading"><div><span className="campus-overline">THOUGHTS & PERSPECTIVES</span><h2>Ideas to take with you.</h2><p>Reflections on purpose, presence and personal responsibility.</p></div><Link className="subtle-link" href="/insights">All insights <ArrowRight size={15}/></Link></div>
      <EntryGrid entries={articles} type="article"/>
    </section>

    <section className="home-contact">
      <div><span className="campus-overline">READY WHEN YOU ARE</span><h2>Start with a conversation.</h2><p>Talk about what you’re looking for and find out whether the approach is right for you.</p></div>
      <Link className="button button-dark" href="/contact"><MessageCircle size={16}/> Get in touch <ArrowUpRight size={15}/></Link>
    </section>
  </main>;
}
