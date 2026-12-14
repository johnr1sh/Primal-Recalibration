import type { Metadata } from 'next';
import { PageHero } from '@/components/editorial';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'How information submitted through The Primal Recalibration website is handled.',
};

export default function PrivacyPage() {
  return (
    <main className="editorial-page">
      <PageHero
        title={<>Your privacy<br /><em>matters.</em></>}
        description="A clear explanation of the information this website receives when you contact us or use the AI receptionist."
      />
      <article className="privacy-content">
        <h2>Information you provide</h2>
        <p>When you submit a conversation request, the website asks for your name, email address, preferred date and time, and a short description of what you would like to discuss. A phone number is optional.</p>
        <p>That request is stored in the website database so the site administrator can review it and contact you. The selected date and time are a request only; they do not reserve or confirm an appointment.</p>
        <h2>Using the AI receptionist</h2>
        <p>Messages sent through the AI receptionist are sent to Google's Gemini service so it can generate a response. The chatbot feature does not write those messages into the website's Supabase enquiry database. Do not share passwords, payment details, government identifiers or sensitive health information in chat.</p>
        <h2>Website administration</h2>
        <p>Website administrators sign in through Supabase Authentication. Published events, offers and articles are managed through the password-protected administration area. The website is hosted on Vercel.</p>
        <h2>Questions about privacy</h2>
        <p>For questions about a conversation request or information submitted through this website, please use the contact page to reach John England. The business owner should review this page and add any required business contact details, data-retention periods and jurisdiction-specific disclosures before launch.</p>
      </article>
    </main>
  );
}
