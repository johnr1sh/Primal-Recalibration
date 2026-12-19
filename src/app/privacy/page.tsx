import type { Metadata } from 'next';
import { PageHero } from '@/components/editorial';
import { JsonLd } from '@/components/structured-data';
import { createBreadcrumbSchema, createPageMetadata, createWebPageSchema } from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Privacy Policy',
  description: 'Read how information submitted through The Primal Recalibration website is collected, used and handled.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <main className="editorial-page">
      <JsonLd data={createWebPageSchema({name:"Privacy Policy",description:"How information submitted through The Primal Recalibration website is handled.",path:"/privacy"})} />
      <JsonLd data={createBreadcrumbSchema([{name:"Home",path:"/"},{name:"Privacy",path:"/privacy"}])} />
      <PageHero
        title={<>Your privacy<br /><em>matters.</em></>}
        description="A clear explanation of the information this website receives when you contact us or use the AI receptionist."
      />
      <article className="privacy-content">
        <h2>Information you provide</h2>
        <p>When you submit a conversation request, the website asks for your name, email address, preferred date and time, and a short description of what you would like to discuss. A phone number is optional.</p>
        <p>That request is stored in the website database so the site administrator can review it and contact you. The selected date and time are a request only; they do not reserve or confirm an appointment.</p>
        <h2>Optional website analytics cookies</h2>
        <p>With your permission, this website uses first-party analytics to understand how the public website is used. Analytics may record pages viewed, pseudonymous visitor and browser-session identifiers, referring website domains, campaign tags, broad device categories, browser language, clicks on selected website links, content links opened, and scroll-depth and active-engagement milestones.</p>
        <p>The visitor identifier is stored in a first-party cookie for up to 180 days. A separate session identifier is held in session storage for the browser tab session. Analytics records the page path, not form values or private query-string contents. Campaign reporting uses only the source, medium and campaign tags.</p>
        <p>Analytics does not collect names, email addresses, phone numbers, form messages, preferred appointment times, IP addresses, full user-agent strings, precise location, advertising identifiers or chatbot conversations. It is not used to identify a person or follow them across other websites. Admin routes and admin visits are excluded.</p>
        <p>Optional analytics are not enabled unless you choose “Allow analytics” in the cookie notice. You can reject optional cookies or change your choice at any time using <button type="button" data-cookie-settings className="privacy-cookie-settings">Cookie settings</button>. If you reject analytics, the website continues to work and no analytics events are recorded.</p>
        <p>Analytics reports are used to understand website performance and improve information, navigation and booking journeys. Aggregated reports may be exported for AI-assisted business planning. Exports contain totals and trends rather than individual visitor histories.</p>
        <h2>Using the AI receptionist</h2>
        <p>Messages sent through the AI receptionist are sent to Google's Gemini service so it can generate a response. The chatbot feature does not write those messages into the website's Supabase enquiry database. Do not share passwords, payment details, government identifiers or sensitive health information in chat.</p>
        <h2>Website administration and retention</h2>
        <p>Website administrators sign in through Supabase Authentication. Published events, offers and articles are managed through the password-protected administration area. The website is hosted on Vercel. Analytics event records are stored in the website database and should be reviewed periodically and deleted when they are no longer needed for website improvement.</p>
        <h2>Questions about privacy</h2>
        <p>For questions about a conversation request or information submitted through this website, please use the contact page to reach John England. The business owner should review this page, confirm the applicable retention period and add any required business contact details and jurisdiction-specific disclosures before launch.</p>
      </article>
    </main>
  );
}
