import type { Metadata } from 'next';
import { ContactForm } from './contact-form';
import { ChevronDown } from 'lucide-react';
import { PageHero } from '@/components/editorial';
import { JsonLd } from '@/components/structured-data';
import { createBreadcrumbSchema, createPageMetadata, createWebPageSchema } from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Contact John England | Request a Coaching Conversation',
  description: 'Request a conversation with John England. Ask a question or suggest a preferred time; booking requests are reviewed and confirmed directly.',
  path: '/contact',
});

const bookingFaqs = [
  { question: 'Is my selected time automatically confirmed?', answer: 'No. This form sends a booking request. John will review your preferred date and time and contact you directly to confirm the conversation.' },
  { question: 'Can I request an online conversation?', answer: 'Yes. Online conversations are available across Australia. You can mention your preference in the form.' },
  { question: 'What should I include in my message?', answer: 'A short note about what you would like to discuss is enough. You do not need to have everything figured out before getting in touch.' },
  { question: 'What if I am not ready to book?', answer: 'Choose Ask a question in the form instead. You can send a general enquiry without selecting a date or time.' },
  { question: 'Which time zone should I use?', answer: 'Please select your preferred time in Queensland local time (AEST, UTC+10). Queensland does not change clocks for daylight saving.' },
];

export default function ContactPage() {
  return (
    <main className="editorial-page">\n      <JsonLd data={createWebPageSchema({name:"Contact John England",description:"Request a coaching conversation or ask a question. Booking requests are reviewed and confirmed directly.",path:"/contact",type:"ContactPage"})} />\n      <JsonLd data={createBreadcrumbSchema([{name:"Home",path:"/"},{name:"Contact",path:"/contact"}])} />\n      <JsonLd data={{\n        "@context":"https://schema.org",\n        "@type":"FAQPage",\n        "mainEntity":bookingFaqs.map((item)=>({\n          "@type":"Question",\n          "name":item.question,\n          "acceptedAnswer":{"@type":"Answer","text":item.answer},\n        })),\n      }} />
      <PageHero
        title={<>Make the first<br /><em>move.</em></>}
        description="Request a conversation with John. Choose a time that suits you and he will get back to you to confirm the details."
        image="https://theprimalrecalibration.com.au/_assets/media/c34648cd9d4470b1b05eab46a5856c72.jpg"
      />
      <section className="booking-section" id="booking">
        <div className="booking-section-inner">
          <div className="booking-copy">
            <h2>Start where<br /><em>you are.</em></h2>
            <p>This is a request, not an automatically confirmed appointment. John will review your preferred time and contact you directly to confirm.</p>
            <p>Online conversations are available across Australia.</p>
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
