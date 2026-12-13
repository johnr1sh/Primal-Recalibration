import type { Metadata } from 'next';
import { ContactForm } from './contact-form';
import { ChevronDown } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Book a Conversation',
  description: 'Request an introductory coaching conversation with John England.',
};

const bookingFaqs = [
  {
    question: 'Is my selected time automatically confirmed?',
    answer: 'No. This form sends a booking request. John will review your preferred date and time and contact you directly to confirm the conversation.',
  },
  {
    question: 'Can I request an online conversation?',
    answer: 'Yes. Online conversations are available across Australia. You can mention your preference in the form.',
  },
  {
    question: 'What should I include in my message?',
    answer: 'A short note about what you would like to discuss is enough. You do not need to have everything figured out before getting in touch.',
  },
  {
    question: 'Which time zone should I use?',
    answer: 'Please select your preferred time in Queensland local time (AEST, UTC+10). Queensland does not change clocks for daylight saving.',
  },
];

export default function ContactPage() {
  return (
    <main>
      <section className="page-hero page-hero-contact">
        <div className="page-hero-inner">
          <h1>Make the first<br /><em>move.</em></h1>
          <p>Request a conversation with John. Choose a time that suits you and he will get back to you to confirm the details.</p>
        </div>
      </section>
      <section className="section-wrap contact-layout" id="booking">
        <div className="contact-aside">
          <h2>Start where <em>you are.</em></h2>
          <p>This is a request, not an automatically confirmed appointment. John will review your preferred time and contact you directly to confirm.</p>
          <p>Online conversations are available across Australia.</p>
        </div>
        <ContactForm />
      </section>
      <section className="booking-faq-section" aria-labelledby="booking-faq-title">
        <div className="booking-faq-intro">
          <span className="home-kicker">A few helpful details</span>
          <h2 id="booking-faq-title">Before you <em>reach out.</em></h2>
          <p>Some quick answers about requesting a conversation.</p>
        </div>
        <div className="booking-faq-list">
          {bookingFaqs.map((item) => (
            <details className="booking-faq-item" key={item.question}>
              <summary>
                <span>{item.question}</span>
                <ChevronDown size={19} aria-hidden="true" />
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
