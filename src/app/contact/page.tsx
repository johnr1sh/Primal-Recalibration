import type { Metadata } from 'next';
import { ContactForm } from './contact-form';

export const metadata: Metadata = {
  title: 'Book a Conversation',
  description: 'Request an introductory coaching conversation with John England.',
};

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
    </main>
  );
}
