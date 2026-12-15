import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { PageHero, EditorialCTA } from '@/components/editorial';

const landscape = '/c34648cd9d4470b1b05eab46a5856c72.jpg';

export const metadata: Metadata = {
  title: 'Coaching',
  description: 'Explore 1-on-1 transformation coaching, private online group coaching and upcoming in-person workshops with John England.',
};

export default function CoachingPage() {
  return (
    <main className="editorial-page">
      <PageHero
        title={<>Services &amp;<br /><em>programs.</em></>}
        description="Practical transformation work to help you rebuild identity, regulate emotions and reconnect with purpose."
        image={landscape}
      />
      <section className="coaching-introduction">
        <div className="coaching-introduction-heading">
          <h2>Choose the work<br /><em>that meets you here.</em></h2>
        </div>
        <div className="coaching-introduction-copy">
          <p className="coaching-lead">You do not have to keep carrying everything on your own.</p>
          <p>John offers 1-on-1 transformation coaching through 6 and 12-week programs, with an action plan shaped around your goals and circumstances.</p>
          <p>Private online group coaching is also available through an 8-week men’s breakthrough program, with a maximum of eight participants. In-person group workshops are planned for 2027.</p>
          <Link className="reference-button reference-button-dark" href="/contact#booking">Let’s talk about coaching <ArrowUpRight size={16} /></Link>
        </div>
      </section>
      <section className="coaching-process">
        <div className="coaching-process-inner">
          <div className="coaching-process-heading">
            <h2>Rebuild from the inside<br/><em>out.</em></h2>
            <p>The work focuses on the patterns and foundations that influence how you respond, make decisions and lead your life.</p>
          </div>
          <div className="coaching-process-grid">
            <article><span>01</span><h3>Identity reset.</h3><p>Recognise the old patterns, beliefs and stories that keep you from moving forward.</p></article>
            <article><span>02</span><h3>Nervous system recalibration.</h3><p>Learn to move out of survival mode and respond to pressure with greater steadiness.</p></article>
            <article><span>03</span><h3>Purpose and structure.</h3><p>Build clarity, discipline, boundaries and a practical direction that turns potential into action.</p></article>
          </div>
        </div>
      </section>
      <section className="coaching-principles">
        <div className="coaching-principles-inner">
          <h2>Who this work<br /><em>is for.</em></h2>
          <div className="coaching-principle-grid">
            <article><span>01</span><h3>Men rebuilding</h3><p>For men who feel lost, overwhelmed or disconnected, and want to rebuild confidence and purpose.</p></article>
            <article><span>02</span><h3>Separated dads</h3><p>For fathers navigating separation who want to stabilise, rebuild identity and show up for their children.</p></article>
            <article><span>03</span><h3>Women too</h3><p>1-on-1 Neuro Transformation Therapy is available to women as well. Enquire with John about the right approach.</p></article>
          </div>
        </div>
      </section>
      <EditorialCTA
        title={<>Start with a<br /><em>conversation.</em></>}
        description="Start with a free 20-minute clarity call. No pressure, no obligation and no need to have everything figured out."
      />
    </main>
  );
}
