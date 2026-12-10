import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BookOpenText, CalendarDays, Compass, MessageCircle, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';
import { PrimalIllustration } from '@/components/primal-illustration';

export default async function HomePage(){
  const [events,specials,articles]=await Promise.all([
    getEntries('event',3),getEntries('special',2),getEntries('article',3),
  ]);

  return <main>
    <section className="hero">
      <div className="hero-copy">
        <div className="campus-pill"><span/> MEN’S PURPOSE & MASCULINE LEADERSHIP</div>
        <h1>Find your direction.<br/><span>Lead with intention.</span></h1>
        <p className="hero-intro">The Primal Recalibration is a space for men to pause, reconnect with what matters and take a more considered step forward.</p>
        <div className="hero-buttons">
          <Link className="button button-dark" href="/contact">Start a conversation <ArrowUpRight size={16}/></Link>
          <Link className="text-link" href="/coaching">Explore coaching <ArrowRight size={16}/></Link>
        </div>
        <div className="trust-line"><ShieldCheck size={16}/><span>Purpose. Clarity. Personal responsibility.</span></div>
      </div>
      <PrimalIllustration/>
    </section>

    <section className="intro-strip">
      <div className="intro-strip-mark"><Compass size={21}/></div>
      <div className="intro-strip-copy"><span className="campus-overline">A MOMENT TO RESET</span><h2>You don’t have to keep running on autopilot.</h2></div>
      <p>Make room to think clearly about where you are, what matters and what you want to change.</p>
    </section>

    <section className="browse-section">
      <div className="section-heading"><div><span className="campus-overline">EXPLORE THE WORK</span><h2>A place to start.</h2><p>Find the approach, experiences and ideas that fit the next step you want to take.</p></div></div>
      <div className="service-grid">
        <Link className="service-card" href="/coaching"><span className="service-icon"><Compass size={21}/></span><span className="service-overline">01 / PERSONAL DEVELOPMENT</span><h3>Coaching</h3><p>Explore your direction, values and the way you want to lead yourself.</p><span className="service-link">Explore coaching <ArrowUpRight size={15}/></span></Link>
        <Link className="service-card" href="/events"><span className="service-icon"><Users size={21}/></span><span className="service-overline">02 / CONNECTION</span><h3>Events & experiences</h3><p>See upcoming opportunities to gather, learn and reflect.</p><span className="service-link">View events <ArrowUpRight size={15}/></span></Link>
        <Link className="service-card" href="/insights"><span className="service-icon"><BookOpenText size={21}/></span><span className="service-overline">03 / PERSPECTIVES</span><h3>Insights</h3><p>Read ideas and reflections on purpose, presence and responsibility.</p><span className="service-link">Read insights <ArrowUpRight size={15}/></span></Link>
      </div>
    </section>

    <section className="process-section">
      <div className="process-inner">
        <div className="process-copy"><span className="campus-overline">THE APPROACH</span><h2>Clear the noise.<br/><span>Choose your next step.</span></h2><p>Recalibration can begin with a simple conversation. There is no need to arrive with everything worked out.</p><Link href="/about" className="text-link">Learn about the approach <ArrowRight size={16}/></Link></div>
        <div className="process-steps">
          <article><span>01</span><div><b>Pause</b><p>Take a moment to notice what is happening and what needs attention.</p></div></article>
          <article><span>02</span><div><b>Get clear</b><p>Reconnect with your values and the direction you want to take.</p></div></article>
          <article><span>03</span><div><b>Move forward</b><p>Turn that clarity into practical, intentional action.</p></div></article>
        </div>
      </div>
    </section>

    <section className="browse-section content-section">
      <div className="section-heading"><div><span className="campus-overline">UPCOMING</span><h2>Events & experiences</h2><p>See what’s coming up and find an opportunity to take part.</p></div><Link className="subtle-link" href="/events">All events <ArrowRight size={15}/></Link></div>
      <EntryGrid entries={events} type="event"/>
    </section>

    <section className="quick-access">
      <div className="quick-access-mark"><Sparkles size={21}/></div>
      <div className="quick-access-copy"><span className="campus-overline">CURRENT OPPORTUNITIES</span><h2>Something worth exploring?</h2><p>View current specials and ways to connect with The Primal Recalibration.</p></div>
      <div className="quick-access-action"><Link className="button button-dark" href="/specials">See current specials <ArrowUpRight size={16}/></Link></div>
    </section>

    {specials.length>0&&<section className="browse-section compact-content"><div className="section-heading"><div><span className="campus-overline">AVAILABLE NOW</span><h2>Current specials</h2></div><Link className="subtle-link" href="/specials">View all <ArrowRight size={15}/></Link></div><EntryGrid entries={specials} type="special"/></section>}

    <section className="browse-section content-section insights-section">
      <div className="section-heading"><div><span className="campus-overline">THOUGHTS & PERSPECTIVES</span><h2>Ideas to take with you.</h2><p>Short reads for a little more clarity and a different perspective.</p></div><Link className="subtle-link" href="/insights">All insights <ArrowRight size={15}/></Link></div>
      <EntryGrid entries={articles} type="article"/>
    </section>

    <section className="help-banner">
      <div className="help-banner-copy"><span className="campus-overline">READY TO START?</span><h2>Begin with a conversation.</h2><p>Talk about what you’re looking for and find out whether the approach is right for you.</p></div>
      <Link className="button button-light" href="/contact">Get in touch <ArrowUpRight size={16}/></Link>
      <svg className="banner-art" viewBox="0 0 190 150" fill="none" aria-hidden="true"><circle cx="110" cy="80" r="58" stroke="white" strokeOpacity=".1" strokeWidth="1.5"/><circle cx="110" cy="80" r="40" stroke="white" strokeOpacity=".14" strokeWidth="1.5" strokeDasharray="3 6"/><path d="m110 34 9 46-9 45-9-45 9-46Z" fill="#D9F36A" fillOpacity=".8"/><circle cx="110" cy="80" r="5" fill="#D9F36A"/></svg>
    </section>
  </main>;
}
