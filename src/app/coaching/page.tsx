import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Compass, Handshake, Sprout } from 'lucide-react';
export const metadata:Metadata = { title:'Coaching', description:'Explore men’s purpose and masculine leadership coaching with The Primal Recalibration.' };
export default function CoachingPage() {
  return <main>
    <section className="page-hero page-hero-coaching"><div className="page-hero-inner"><span className="eyebrow">COACHING & CONVERSATION</span><h1>Lead yourself<br/><em>with intention.</em></h1><p>Make space to understand where you are, what matters and how you want to show up.</p></div></section>
    <section className="section-wrap coaching-intro"><div><span className="eyebrow">THE STARTING POINT</span><h2>Progress starts with <em>a better question.</em></h2></div><div><p className="lead">What is asking for your attention right now?</p><p>Coaching is a space to explore that question with honesty and care. The focus is on your context, your values and the choices you can make from here.</p><p>The right format, availability and areas of focus are best discussed directly rather than squeezed into a one-size-fits-all package.</p><Link href="/contact" className="button button-dark">Enquire about coaching <ArrowUpRight size={16}/></Link></div></section>
    <section className="coaching-values"><div className="section-wrap"><span className="eyebrow eyebrow-light">WHAT THE CONVERSATION CAN EXPLORE</span><div className="value-grid">
      <article><Compass size={24}/><h3>Direction</h3><p>What matters to you, what feels out of alignment and where you want to go.</p></article>
      <article><Handshake size={24}/><h3>Leadership</h3><p>How your choices shape your work, relationships and responsibilities.</p></article>
      <article><Sprout size={24}/><h3>Practice</h3><p>Small, deliberate actions that help bring your stated values into daily life.</p></article>
    </div></div></section>
    <section className="closing-inline section-wrap"><div><span className="eyebrow">NO PRESSURE TO HAVE IT ALL FIGURED OUT</span><h2>Start with a <em>conversation.</em></h2></div><Link className="button button-dark" href="/contact">Get in touch <ArrowUpRight size={16}/></Link></section>
  </main>;
}
