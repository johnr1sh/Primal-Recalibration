import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { PageHero, EditorialCTA } from '@/components/editorial';

const landscape = 'https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg';

export const metadata: Metadata = {
  title: 'Coaching',
  description: 'Explore coaching conversations with John England and find a practical next step.',
};

export default function CoachingPage() {
  return (
    <main className="editorial-page">
      <PageHero
        title={<>Lead yourself<br /><em>with intention.</em></>}
        description="Make space to understand where you are, what matters and how you want to show up."
        image={landscape}
      />
      <section className="coaching-introduction">
        <div className="coaching-introduction-heading">
          <h2>What would you like<br /><em>to be different?</em></h2>
        </div>
        <div className="coaching-introduction-copy">
          <p className="coaching-lead">You do not have to arrive with all the answers.</p>
          <p>A coaching conversation gives you space to talk through what is happening, what matters to you and what you want to do next.</p>
          <p>The right format and areas of focus are best discussed directly, based on your circumstances.</p>
          <Link className="reference-button reference-button-dark" href="/contact#booking">Enquire about coaching <ArrowUpRight size={16} /></Link>
        </div>
      </section>
      <section className="coaching-principles">
        <div className="coaching-principles-inner">
          <h2>A useful place<br /><em>to begin.</em></h2>
          <div className="coaching-principle-grid">
            <article><span>01</span><h3>Direction</h3><p>Look at what matters to you, what feels out of step and where you want to go.</p></article>
            <article><span>02</span><h3>Leadership</h3><p>Consider how your choices shape your work, relationships and responsibilities.</p></article>
            <article><span>03</span><h3>Practice</h3><p>Choose small, deliberate actions that bring your values into daily life.</p></article>
          </div>
        </div>
      </section>
      <EditorialCTA
        title={<>Start with a<br /><em>conversation.</em></>}
        description="Tell John a little about what brings you here. You can decide what to explore from there."
      />
    </main>
  );
}
