import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
export const metadata:Metadata = { title:'About', description:'Learn about the philosophy behind The Primal Recalibration and its focus on men’s purpose and masculine leadership.' };
export default function AboutPage() {
  return <main>
    <section className="page-hero page-hero-about"><div className="page-hero-inner"><span className="eyebrow">ABOUT THE PRIMAL RECALIBRATION</span><h1>Come back to<br/><em>what matters.</em></h1><p>Purpose. Presence. Responsibility. The foundations for a more intentional way to live and lead.</p></div></section>
    <section className="editorial-section section-wrap"><div className="editorial-label"><span className="eyebrow">THE PHILOSOPHY</span><span>01 / THE WHY</span></div><div className="editorial-body">
      <h2>Recalibration is not about becoming someone else. It is about getting clear on <em>who you choose to be.</em></h2>
      <p>Life has a way of setting the pace for us. The demands keep coming, routines take over and the important questions get pushed further down the list.</p>
      <p>The Primal Recalibration is built around creating the space to slow that process down. To look honestly at your direction, understand the patterns shaping your choices and reconnect with the values you want your life to reflect.</p>
      <p>It is a grounded approach to men’s purpose and masculine leadership — beginning with the way you lead yourself.</p>
      <div className="owner-note"><b>About the founder</b><p>Add the founder’s approved biography, personal story and verified background here. No qualifications or life experiences have been invented for this draft.</p></div>
      <Link className="underlined-link" href="/coaching">Explore the coaching approach <ArrowUpRight size={15}/></Link>
    </div></section>
    <section className="quote-section"><span className="eyebrow eyebrow-light">THE PRINCIPLE</span><blockquote>“The clearest direction begins when you make the time to listen.”</blockquote><p>A reminder to pause before choosing what comes next.</p></section>
  </main>;
}
