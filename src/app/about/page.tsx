import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About John England',
  description: 'Meet John England and learn about the thinking behind The Primal Recalibration.',
};

export default function AboutPage() {
  return (
    <main>
      <section className="page-hero page-hero-about">
        <div className="page-hero-inner">
          <h1>A little space to<br /><em>rethink what matters.</em></h1>
          <p>Purpose, presence and responsibility. A chance to look at where you are and decide how you want to move forward.</p>
        </div>
      </section>
      <section className="about-founder">
        <figure className="about-founder-photo">
          <img
            src="https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg"
            alt="John England outdoors"
          />
          <figcaption>John England · Queensland, Australia</figcaption>
        </figure>
        <div className="about-founder-copy">
          <h2>Start with the life you have now.</h2>
          <p>Life can set its own pace. Work, family, relationships and responsibilities keep asking for your attention. Over time, it can become difficult to hear what matters to you.</p>
          <p>The Primal Recalibration creates room to look honestly at your direction, understand the patterns shaping your choices and reconnect with the values you want your life to reflect.</p>
          <p>You do not need a perfect plan before starting. A first conversation is simply a chance to talk through where you are and what you would like to change.</p>
          <Link className="button button-dark" href="/contact">Talk with John <ArrowUpRight size={16} /></Link>
        </div>
      </section>
    </main>
  );
}
