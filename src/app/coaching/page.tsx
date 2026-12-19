import type { Metadata } from 'next';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { PageHero, EditorialCTA } from '@/components/editorial';
import { JsonLd } from '@/components/structured-data';
import { absoluteUrl, createBreadcrumbSchema, createPageMetadata, createWebPageSchema } from '@/lib/seo';

const landscape = 'https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg';

export const metadata: Metadata = createPageMetadata({
  title: 'Coaching for Men with John England',
  description: 'Explore coaching conversations with John England. Learn what to expect and how to take a first step. Online conversations are available across Australia.',
  path: '/coaching',
});

const coachingFaqs = [
  {
    question: 'What happens in a coaching conversation?',
    answer: 'You can talk through what is happening now, what matters to you and what you would like to do next. The first conversation is also a chance to ask questions and decide whether coaching feels useful.',
  },
  {
    question: 'Can I speak with John online?',
    answer: 'Yes. Online conversations are available across Australia. You can mention your preference when you contact John.',
  },
  {
    question: 'Do I need to have a plan before I begin?',
    answer: 'No. You do not need to arrive with all the answers or a complete plan. You can start with what is happening in your life now.',
  },
  {
    question: 'Does sending a booking request confirm an appointment?',
    answer: 'No. Your selected date and time are a request. John reviews it and contacts you directly to confirm the conversation.',
  },
];

export default function CoachingPage() {
  return (
    <main className="editorial-page">
      <JsonLd data={createWebPageSchema({
        name: "Coaching for Men with John England",
        description: "Purposeful coaching conversations for men. Online conversations are available across Australia.",
        path: "/coaching",
        mainEntity: {
          "@type": "Service",
          "@id": absoluteUrl("/coaching#service"),
          name: "Coaching conversations",
          serviceType: "Coaching",
          description: "A conversation to explore current circumstances, priorities and a practical next step.",
          provider: { "@id": absoluteUrl("/#organization") },
          areaServed: [\n            { "@type": "AdministrativeArea", name: "Queensland" },\n            { "@type": "Country", name: "Australia" },\n          ],
        },
      })} />
      <JsonLd data={createBreadcrumbSchema([{ name: "Home", path: "/" }, { name: "Coaching", path: "/coaching" }])} />
      <JsonLd data={{
        "@context":"https://schema.org",
        "@type":"FAQPage",
        "mainEntity":coachingFaqs.map((item)=>({
          "@type":"Question",
          "name":item.question,
          "acceptedAnswer":{"@type":"Answer","text":item.answer},
        })),
      }} />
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
      <section className="coaching-process">
        <div className="coaching-process-inner">
          <div className="coaching-process-heading">
            <h2>What happens after<br/><em>you reach out.</em></h2>
            <p>There is no need to arrive with a complete plan. The first step is simply a conversation about where you are and what you would like to explore.</p>
          </div>
          <div className="coaching-process-grid">
            <article><span>01</span><h3>Start with a conversation.</h3><p>Share what has brought you here, ask questions and get a clearer sense of whether coaching feels like a useful fit.</p></article>
            <article><span>02</span><h3>Make space to understand.</h3><p>If you decide to continue, explore the patterns, responsibilities and priorities shaping your current situation.</p></article>
            <article><span>03</span><h3>Choose a next step.</h3><p>Identify a practical direction to work towards. The format and focus can be discussed with John based on your circumstances.</p></article>
          </div>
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
      <section className="booking-faq-section">
        <div className="booking-faq-inner">
          <div className="booking-faq-intro">
            <h2>Questions about<br /><em>coaching.</em></h2>
            <p>Clear answers about starting a conversation with John.</p>
          </div>
          <div className="booking-faq-list">
            {coachingFaqs.map((item) => (
              <details className="booking-faq-item" key={item.question}>
                <summary><span>{item.question}</span><ChevronDown size={19} aria-hidden="true" /></summary>
                <p>{item.answer}</p>
              </details>
            ))}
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
