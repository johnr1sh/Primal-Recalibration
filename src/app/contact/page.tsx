import type { Metadata } from 'next';
import { ContactForm } from './contact-form';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Talk with John England about coaching or an upcoming event.',
};

export default function ContactPage() {
  return (
    <main>
      <section className="page-hero page-hero-contact">
        <div className="page-hero-inner">
          <h1>Make the first<br /><em>move.</em></h1>
          <p>You do not need to have every detail worked out. Share what brings you here and start with a conversation.</p>
        </div>
      </section>
      <section className="section-wrap contact-layout">
        <div className="contact-aside">
          <h2>Start where <em>you are.</em></h2>
          <p>Use the form to ask about coaching or an upcoming event. Share only what you are comfortable sharing.</p>
        </div>
        <ContactForm />
      </section>
    </main>
  );
}
