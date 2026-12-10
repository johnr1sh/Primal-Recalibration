import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Compass, Handshake, Sprout } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Coaching',
  description: 'Explore coaching conversations with John England and find a practical next step.',
};

export default function CoachingPage() {
  return (
    <main>
      <section className="page-hero page-hero-coaching">
        <div className="page-hero-inner">
          <h1>Lead yourself<br /><em>with intention.</em></h1>
          <p>Make space to understand where you are, what matters and how you want to show up.</p>
        </div>
      </section>
      <section className="section-wrap coaching-intro">
        <div>
          <h2>What would you like <em>to be different?</em></h2>
        </div>
        <div>
          <p className="lead">You do not have to arrive with all the answers.</p>
          <p>A coaching conversation gives you space to talk through what is happening, what matters to you and what you want to do next.</p>
          <p>The right format and areas of focus are best discussed directly, based on your circumstances.</p>
          <Link href="/contact" className="button button-dark">Enquire about coaching <ArrowUpRight size={16} /></Link>
        </div>
      </section>
      <section className="coaching-values">
        <div className="section-wrap">
          <div className="value-grid">
            <article><Compass size={24} /><h3>Direction</h3><p>Look at what matters to you, what feels out of step and where you want to go.</p></article>
            <article><Handshake size={24} /><h3>Leadership</h3><p>Consider how your choices shape your work, relationships and responsibilities.</p></article>
            <article><Sprout size={24} /><h3>Practice</h3><p>Choose small, deliberate actions that bring your values into daily life.</p></article>
          </div>
        </div>
      </section>
      <section className="closing-inline section-wrap">
        <div>
          <h2>Start with a <em>conversation.</em></h2>
        </div>
        <Link className="button button-dark" href="/contact">Get in touch <ArrowUpRight size={16} /></Link>
      </section>
    </main>
  );
}
