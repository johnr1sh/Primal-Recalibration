import type { Metadata } from 'next';
import { ContactForm } from './contact-form';
export const metadata:Metadata={title:'Contact',description:'Start a conversation with The Primal Recalibration about coaching, events or current opportunities.'};
export default function ContactPage(){
 return <main>
  <section className="page-hero page-hero-contact"><div className="page-hero-inner"><span className="eyebrow">START A CONVERSATION</span><h1>Make the first<br/><em>move.</em></h1><p>You do not need to have every detail worked out. Share what brings you here and start with a conversation.</p></div></section>
  <section className="section-wrap contact-layout"><div className="contact-aside"><span className="eyebrow">GET IN TOUCH</span><h2>There is room to <em>start where you are.</em></h2><p>Use the form to ask about coaching, upcoming events or current opportunities. The site owner can respond using the contact details you provide.</p><span className="contact-aside-note">THE PRIMAL RECALIBRATION / AUSTRALIA</span></div><ContactForm/></section>
 </main>;
}
