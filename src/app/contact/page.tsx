import type { Metadata } from 'next';
import { ContactForm } from './contact-form';
import { ChevronDown } from 'lucide-react';
import { PageHero } from '@/components/editorial';
import { JsonLd } from '@/components/structured-data';
import { createBreadcrumbSchema, createPageMetadata, createWebPageSchema } from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Contact Alex Morgan',
  description: 'Send a sample enquiry or request a conversation. Submissions are requests and are not automatically confirmed.',
  path: '/contact',
});

const bookingFaqs = [
  { question: 'Is my selected time automatically confirmed?', answer: 'No. This form sends a booking request. The site administrator will review your preferred date and time and follow up.' },
  { question: 'Can I request an online conversation?', answer: 'Yes. The sample business concept is online-first. You can mention your preference in the form.' },
  { question: 'What should I include in my message?', answer: 'A short note about what you would like to discuss is enough. You do not need to have everything figured out before getting in touch.' },
  { question: 'What if I am not ready to book?', answer: 'Choose Ask a question in the form instead. You can send a general enquiry without selecting a date or time.' },
  { question: 'Which time zone should I use?', answer: 'Please select your preferred time in UTC. online does not change clocks for daylight saving.' },
];

export default function ContactPage() {
  return (
    <main className="editorial-page">
      <JsonLd data={createWebPageSchema({name:"Contact Alex Morgan",description:"Request a coaching conversation or ask a question. Booking requests are reviewed and confirmed directly.",path:"/contact",type:"ContactPage"})} />
      <JsonLd data={createBreadcrumbSchema([{name:"Home",path:"/"},{name:"Contact",path:"/contact"}])} />
      <JsonLd data={{
        "@context":"https://schema.org",
        "@type":"FAQPage",
        "mainEntity":bookingFaqs.map((item)=>({
          "@type":"Question",
          "name":item.question,
          "acceptedAnswer":{"@type":"Answer","text":item.answer},
        })),
      }} />
      <PageHero
        title={<>Make the first<br /><em>move.</em></>}
        description="Send a sample enquiry or request a preferred time. The site administrator reviews submissions and follows up."
        image="/demo-studio.svg"
      />
      <section className="booking-section" id="booking">
        <div className="booking-section-inner">
          <div className="booking-copy">
            <h2>Start where<br /><em>you are.</em></h2>
            <p>This is a request, not an automatically confirmed appointment. Alex will review your preferred time and contact you directly to confirm.</p>
            <p>The sample business concept is online-first.</p>
            <div className="booking-note"><span>Before you send</span><p>A short note is enough. Please avoid including sensitive personal or medical information.</p></div>
          </div>
          <ContactForm />
        </div>
      </section>
      <section className="booking-faq-section">
        <div className="booking-faq-inner">
          <div className="booking-faq-intro"><h2>Before you<br /><em>reach out.</em></h2><p>Some quick answers about requesting a conversation.</p></div>
          <div className="booking-faq-list">
            {bookingFaqs.map((item) => (
              <details className="booking-faq-item" key={item.question}>
                <summary><span>{item.question}</span><ChevronDown size={19} aria-hidden="true" /></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
