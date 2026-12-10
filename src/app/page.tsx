import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, Compass, Mountain, MoveUpRight } from 'lucide-react';
import { getEntries } from '@/lib/content';
import { EntryGrid } from '@/components/entry-list';

export default async function HomePage() {
  const [events,specials,articles] = await Promise.all([getEntries('event',3),getEntries('special',2),getEntries('article',3)]);
  return <main>
    <section className="hero"><div className="hero-photo"/><div className="hero-overlay"/>
      <div className="hero-content"><span className="eyebrow eyebrow-light"><i/> MEN’S PURPOSE & MASCULINE LEADERSHIP</span>
        <h1>Recalibrate your direction.<br/><em>Reconnect with what matters.</em></h1>
        <p>A space for men to pause, get honest about where they are and choose how they want to move forward — with purpose, presence and personal responsibility.</p>
        <div className="hero-actions"><Link href="/coaching" className="button button-accent">Explore the work <ArrowUpRight size={16}/></Link><Link href="/events" className="hero-text-link">Explore upcoming events <ArrowRight size={16}/></Link></div>
      </div>
      <div className="hero-bottom"><span>01 / PURPOSE</span><span>02 / PRESENCE</span><span>03 / RESPONSIBILITY</span><a href="#the-work" aria-label="Scroll to learn more"><ArrowDown size={17}/></a></div>
    </section>

    <section className="intro-section section-wrap" id="the-work"><div className="intro-kicker"><span className="eyebrow">THE PRIMAL RECALIBRATION</span><span className="intro-number">01 — 04</span></div>
      <div className="intro-content"><h2>Being busy is not the same as <em>moving forward.</em></h2><div className="intro-copy">
        <p className="lead">It is easy to get caught in the pace of everyday life. Work, expectations and responsibility can leave very little room to ask whether the life you are building still reflects the man you want to be.</p>
        <p>The Primal Recalibration creates space to take stock, reconnect with your values and bring more intention to the way you lead yourself, your relationships and your choices.</p>
        <Link className="underlined-link" href="/about">Get to know the approach <ArrowUpRight size={15}/></Link>
      </div></div>
    </section>

    <section className="principles-section"><div className="section-wrap principles-wrap">
      <div className="principles-heading"><span className="eyebrow eyebrow-light">A GROUNDED APPROACH</span><h2>Start with what<br/><em>matters.</em></h2><p>Not a performance. Not another identity to wear. A practical return to the values that shape how you live.</p></div>
      <div className="principle-list">
        <article><span>01</span><div><Compass size={22}/><h3>Clarity</h3><p>See where you are, what is important and what needs your attention.</p></div></article>
        <article><span>02</span><div><Mountain size={22}/><h3>Ownership</h3><p>Take responsibility for the choices within your control and the direction you set.</p></div></article>
        <article><span>03</span><div><MoveUpRight size={22}/><h3>Intentional action</h3><p>Turn reflection into everyday decisions that align with your values.</p></div></article>
      </div>
    </div></section>

    <section className="coaching-teaser section-wrap"><div className="teaser-image"><div className="teaser-image-caption">A MOMENT TO RESET</div></div>
      <div className="teaser-copy"><span className="eyebrow">THE WORK STARTS WITH YOU</span><h2>Make room for a more <em>intentional life.</em></h2><p>Whether you are looking for a place to begin, a conversation about coaching or an opportunity to connect with others, start by exploring what is available.</p><Link className="button button-dark" href="/coaching">Ways to work together <ArrowUpRight size={16}/></Link></div>
    </section>

    <section className="content-section section-wrap"><div className="section-heading"><div><span className="eyebrow">COME TOGETHER</span><h2>Events & experiences</h2><p>Make time for connection, reflection and a fresh perspective.</p></div><Link className="underlined-link" href="/events">All events <ArrowUpRight size={15}/></Link></div><EntryGrid entries={events} type="event"/></section>

    <section className="specials-band"><div className="specials-band-copy"><span className="eyebrow eyebrow-light">A PLACE TO BEGIN</span><h2>Explore what is <em>available now.</em></h2><p>Find current offers and ways to take the next step with The Primal Recalibration.</p><Link className="button button-light" href="/specials">View current specials <ArrowUpRight size={16}/></Link></div>
      <div className="specials-preview">{specials.length ? <EntryGrid entries={specials.slice(0,1)} type="special"/> : <div className="specials-note"><span>NOW / NEXT</span><b>Start with a conversation.</b><p>Ask about current ways to connect and what is coming up.</p><Link href="/contact">Get in touch <ArrowUpRight size={15}/></Link></div>}</div>
    </section>

    <section className="content-section section-wrap"><div className="section-heading"><div><span className="eyebrow">THOUGHTS TO TAKE WITH YOU</span><h2>Insights & reflections</h2><p>Ideas that invite a pause and a more considered next step.</p></div><Link className="underlined-link" href="/insights">Read all insights <ArrowUpRight size={15}/></Link></div><EntryGrid entries={articles} type="article"/></section>

    <section className="closing-section"><span className="eyebrow eyebrow-light">A DIFFERENT WAY FORWARD CAN START HERE</span><h2>Begin with an honest<br/><em>conversation.</em></h2><p>You do not need to have every answer. You only need to be willing to start.</p><Link href="/contact" className="button button-accent">Start a conversation <ArrowUpRight size={16}/></Link></section>
  </main>;
}
