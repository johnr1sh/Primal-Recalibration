import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { ContactForm } from './contact-form';
import { PageHero } from '@/components/editorial';
import { siteMedia } from '@/lib/site-media';

export const metadata: Metadata = {
  title: 'Free 20-Minute Clarity Call',
  description: 'Book a free 20-minute clarity call with John England and talk through what is happening and what comes next.',
};

const bookingFaqs = [
  { question: 'Is my selected time automatically confirmed?', answer: 'No. This form sends a booking request. John will review your preferred date and time and contact you directly to confirm the conversation.' },
  { question: 'Can I request an online conversation?', answer: 'Yes. Online conversations are available across Australia. You can mention your preference in the form.' },
  { question: 'What should I include in my message?', answer: 'A short note about what you would like to discuss is enough. You do not need to have everything figured out before getting in touch.' },
  { question: 'What if I am not ready to book?', answer: 'Choose Ask a question in the form instead. You can send a general enquiry without selecting a date or time.' },
  { question: 'Which time zone should I use?', answer: 'Please select your preferred time in Queensland local time (AEST, UTC+10). Queensland does not change clocks for daylight saving.' },
];

export default function ContactPage() {
  return (
    <main className="editorial-page">
      <PageHero
        title={<>The 20-Minute<br /><em>Clarity Call.</em></>}
        description="You don’t need to have it all figured out. Start with a conversation."
        image={siteMedia.mountain}
        imageAlt="A person looking towards the sunrise over mountains"
      />
      <section className="owner-clarity-call">
        <div className="owner-clarity-call-inner">
          <div className="owner-clarity-call-copy">
            <p className="owner-eyebrow owner-eyebrow-dark">A first conversation</p>
            <h2>You don’t need to<br /><em>have it all figured out.</em></h2>
            <p>If you’re mentally overloaded, exhausted, and stuck in your head—you’re not broken.</p>
            <p>You’re likely just surviving every day.</p>
            <p>This call is designed to help you slow things down and get clear.</p>
            <ul>
              <li>No pressure</li>
              <li>No judgement</li>
              <li>No fixing or analysing you</li>
              <li>No obligation to continue</li>
            </ul>
            <blockquote>The goal is simple: help you feel calmer and leave with clear direction.</blockquote>
            <p>We don’t start by digging into your past. We start by settling your nervous system so you can think clearly again. When that happens, change becomes possible.</p>
            <div className="owner-clarity-call-actions">
              <Link className="owner-button owner-button-gold" href="#booking">Book Your Free 20-Minute Clarity Call <ArrowUpRight size={17} /></Link>
            </div>
          </div>
          <div className="owner-booking-panel" id="booking">
            <div className="booking-copy">
              <h2>Choose a time<br /><em>to talk.</em></h2>
              <p>This is a booking request. John will review your preferred time and contact you directly to confirm the conversation.</p>
              <p>All coaching is delivered online via Zoom, so men anywhere in Australia can join.</p>
              <div className="booking-note"><span>You don’t need to know what to say.</span><p>A short note about what you would like to discuss is enough.</p></div>
            </div>
            <ContactForm />
          </div>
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
