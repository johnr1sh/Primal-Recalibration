import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/editorial";
import { siteMedia } from "@/lib/site-media";

export const metadata: Metadata = {
  title: "Coaching",
  description: "1-on-1 transformation coaching, private online group coaching and workshops with John England.",
};

const faqs = [
  {
    question: "What does a men’s purpose coach do?",
    answer: "A men’s purpose coach helps you reconnect with clarity, direction, and identity. I guide Australian men through rebuilding confidence, emotional regulation, masculine strength, and long-term purpose, especially after burnout or major life changes.",
  },
  {
    question: "Who do you work with?",
    answer: "I work with Australian men who feel lost, overwhelmed, disconnected, or stuck. Many are fathers navigating separation, men who want structure and discipline, or men who know they are capable of more.",
  },
  {
    question: "Do you support separated dads?",
    answer: "Yes. This is a major part of my work. I help separated Australian dads stabilise emotionally, rebuild identity, and show up as strong, grounded leaders for themselves and their children.",
  },
  {
    question: "How do sessions run?",
    answer: "All coaching is delivered online via Zoom, so men anywhere in Australia can join. QLD, NSW, VIC, WA, SA, TAS, NT — you’re covered.",
  },
  {
    question: "What results can I expect?",
    answer: "Most men experience stronger emotional regulation, renewed confidence and purpose, clear direction in life, better boundaries, healthier relationships, and a grounded masculine identity. Change begins from the first session.",
  },
  {
    question: "How long does coaching take?",
    answer: "I offer short intensives (2–3 hours), short group programs, and deeper 1-on-1 transformational programs. The length depends on how far you want to go and how quickly you want to shift.",
  },
  {
    question: "Is this counselling or therapy?",
    answer: "No. This is practical, masculine-focused coaching using neuro-transformational tools, identity work, breathwork, and emotional strength training. It complements therapy but moves you forward rapidly.",
  },
  {
    question: "Do I need to be in Queensland?",
    answer: "No. I’m based in QLD, but I work with men Australia-wide.",
  },
  {
    question: "How do I know if this is right for me?",
    answer: "If you feel stuck, overwhelmed, disconnected, or ready for change, this is for you. The best way to know is to book a session and experience it first hand.",
  },
  {
    question: "How do I get started?",
    answer: "Click LET’S TALK or Book Now and begin your Primal Recalibration journey!",
  },
];

export default function CoachingPage() {
  return (
    <main className="editorial-page">
      <PageHero
        title={<>Services &amp;<br /><em>Programs.</em></>}
        description="The work is about unlocking and using the tools you already have to create the life you want to live."
        image={siteMedia.nightSky}
        imageAlt="A figure beneath a wide night sky"
      />

      <section className="owner-coaching-programs">
        <div className="owner-coaching-programs-inner">
          <div className="owner-coaching-programs-heading">
            <p className="owner-eyebrow owner-eyebrow-dark">Ways to work together</p>
            <h2>Choose your path<br /><em>to transformation.</em></h2>
          </div>
          <div className="owner-coaching-grid">
            <article className="owner-coaching-card">
              <span>01 / ONE TO ONE</span>
              <h3>1-on-1 Transformation Coaching</h3>
              <p className="owner-card-kicker">6 &amp; 12-week programs available.</p>
              <p>Deep transformational work. Together, we dive deep into healing your traumas and releasing the limiting beliefs that have been holding YOU back. I create an action plan with you to ensure that you create the greatest life that you want—not just to feel great, but to live it!</p>
              <Link className="owner-text-link" href="/contact#booking">Let’s Talk <ArrowUpRight size={16} /></Link>
            </article>
            <article className="owner-coaching-card">
              <span>02 / PRIVATE GROUP</span>
              <h3>Private Group Online Coaching</h3>
              <p className="owner-card-kicker">8-week group men’s breakthrough program.</p>
              <p>An experience like no other, to grow and be supported alongside your brothers, with the greatest lesson to be learnt and felt on day one:</p>
              <blockquote>“You are not alone.”</blockquote>
              <p className="owner-card-status">Maximum of 8 men per program. Spaces are very limited.</p>
              <Link className="owner-text-link" href="/contact#booking">Ask about the next group <ArrowUpRight size={16} /></Link>
            </article>
            <article className="owner-coaching-card">
              <span>03 / IN PERSON</span>
              <h3>In-Person Group Workshops</h3>
              <p className="owner-card-status">Coming 2027</p>
              <p>In-person group workshops are planned for 2027. Get in touch to register your interest.</p>
              <Link className="owner-text-link" href="/contact#booking">Register your interest <ArrowUpRight size={16} /></Link>
            </article>
          </div>
        </div>
      </section>

      <section className="owner-ready">
        <div className="owner-ready-inner">
          <p className="owner-eyebrow">Are you ready?</p>
          <h2>Then LET’S <em>GO!!!</em></h2>
          <div className="owner-ready-copy">
            <ul>
              <li>Sick of wasting your life, living on autopilot?</li>
              <li>What if you had the tools to create, to have, to be anything that you want in this world?</li>
            </ul>
            <p>The truth is, YOU already do. The work is in unlocking and using these tools.</p>
            <p>This is where the deep transformation work happens.</p>
          </div>
          <Link className="owner-button owner-button-gold" href="/contact#booking">Let’s Talk <ArrowUpRight size={17} /></Link>
        </div>
      </section>

      <section className="owner-women">
        <div className="owner-women-inner">
          <div className="owner-women-copy">
            <p className="owner-eyebrow owner-eyebrow-dark">For women</p>
            <h2>1-on-1 Transformation<br /><em>Coaching.</em></h2>
            <p>I don’t just work with men—I also work with women. Neuro Transformation Therapy works with anybody; man, woman, or child. My programs are designed to help anybody unlock their true potential, with some key differences around masculine and feminine energy dynamics.</p>
            <p>Often, when a client is in a relationship, their growth journey will spark their partner to seek out their own greater potential as well.</p>
            <h3>Women, this is your time to shine—what are you waiting for?</h3>
            <Link className="owner-text-link" href="/contact#booking">Let’s Talk <ArrowUpRight size={16} /></Link>
          </div>
          <figure className="owner-women-photo">
            <Image src={siteMedia.eventPortrait} alt="John England at an event" width={700} height={900} sizes="(max-width: 680px) 100vw, 40vw" />
          </figure>
        </div>
      </section>

      <section className="owner-faq">
        <div className="owner-faq-inner">
          <div className="owner-faq-heading">
            <p className="owner-eyebrow">The Primal Recalibration · Men’s Coaching Australia</p>
            <h2>Questions worth<br /><em>asking.</em></h2>
          </div>
          <div className="owner-faq-list">
            {faqs.map((item) => (
              <details className="owner-faq-item" key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="owner-clarity">
        <div className="owner-clarity-inner">
          <p className="owner-eyebrow">Your first step</p>
          <h2>Start with a<br /><em>conversation.</em></h2>
          <p>You don’t need to know what to say. Just bring what is happening now, and we can take it from there.</p>
          <Link className="owner-button owner-button-gold" href="/contact#booking">Book your free 20-minute clarity call <ArrowUpRight size={17} /></Link>
        </div>
      </section>
    </main>
  );
}
