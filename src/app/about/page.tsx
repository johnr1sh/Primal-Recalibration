import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PageHero, EditorialCTA } from '@/components/editorial';

const portrait = 'https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg';
const landscape = 'https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg';

export const metadata: Metadata = {
  title: 'About John England',
  description: 'Meet John England and learn about the thinking behind The Primal Recalibration.',
};

export default function AboutPage() {
  return (
    <main className="editorial-page">
      <PageHero
        title={<>A little space to<br /><em>rethink what matters.</em></>}
        description="Purpose, presence and responsibility. A chance to look at where you are and decide how you want to move forward."
        image={landscape}
      />
      <section className="editorial-founder">
        <figure className="editorial-founder-photo">
          <img src={portrait} alt="John England outdoors in Queensland" fetchPriority="high" />
          <figcaption>John England · Queensland, Australia</figcaption>
        </figure>
        <div className="editorial-founder-copy">
          <h2>Start with the life<br /><em>you have now.</em></h2>
          <p>Life can set its own pace. Work, family, relationships and responsibilities keep asking for your attention. Over time, it can become difficult to hear what matters to you.</p>
          <p>The Primal Recalibration creates room to look honestly at your direction, understand the patterns shaping your choices and reconnect with the values you want your life to reflect.</p>
          <p>You do not need a perfect plan before starting. A first conversation is simply a chance to talk through where you are and what you would like to change.</p>
          <Link className="reference-button reference-button-dark" href="/contact#booking">Talk with John <ArrowUpRight size={16} /></Link>
        </div>
      </section>
      <section className="editorial-values">
        <div className="editorial-values-inner">
          <h2>What matters<br /><em>in the work.</em></h2>
          <div className="editorial-values-grid">
            <article><span>01</span><h3>Honesty</h3><p>A place to look clearly at what is happening, without pretending to have it all sorted.</p></article>
            <article><span>02</span><h3>Responsibility</h3><p>Notice the choices you can make and the way they shape your everyday life.</p></article>
            <article><span>03</span><h3>Direction</h3><p>Reconnect with what matters and decide on a next step that feels real and workable.</p></article>
          </div>
        </div>
      </section>
      <EditorialCTA
        title={<>Begin with where<br /><em>you are.</em></>}
        description="A first conversation is a chance to talk through what matters and see whether coaching feels like the right next step."
      />
    </main>
  );
}
