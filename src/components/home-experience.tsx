'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

const media = {
  hero: 'https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg',
  portrait: 'https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg',
  dusk: 'https://theprimalrecalibration.com.au/_assets/media/c34648cd9d4470b1b05eab46a5856c72.jpg',
  landscape: 'https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg',
};

const storySteps = [
  ['01', 'When everything keeps moving.', 'Work, family, relationships and responsibilities can leave very little room to hear what matters to you.'],
  ['02', 'You can lose your own direction.', 'Old patterns and expectations can quietly begin to make your decisions for you.'],
  ['03', 'Make room to slow down.', 'A grounded conversation gives you space to look honestly at what is happening, without needing every answer first.'],
  ['04', 'Choose what comes next.', 'Reconnect with your values and take a practical step towards the life you want to lead.'],
];

const journey = [
  {
    number: '01',
    title: <>Pause.<br /><em>Notice what is there.</em></>,
    copy: 'Make room to recognise what has been taking your energy, attention and time.',
  },
  {
    number: '02',
    title: <>Look beneath<br /><em>the pattern.</em></>,
    copy: 'Explore the habits, expectations and reactions shaping the way you move through life.',
  },
  {
    number: '03',
    title: <>Choose your<br /><em>next step.</em></>,
    copy: 'Reconnect with what matters and turn a clearer sense of direction into deliberate action.',
  },
];

function ScrambleText({ text }: { text: string }) {
  const [display, setDisplay] = useState(text);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const frames = 14;
    let frame = 0;
    const timer = window.setInterval(() => {
      frame += 1;
      const settled = Math.floor((frame / frames) * text.length);
      setDisplay(text.split('').map((character, index) => {
        if (character === ' ' || index < settled) return character;
        return characters[Math.floor(Math.random() * characters.length)];
      }).join(''));
      if (frame >= frames) { window.clearInterval(timer); setDisplay(text); }
    }, 32);
    return () => window.clearInterval(timer);
  }, [text]);
  return <span aria-hidden="true">{display}</span>;
}

export function HomeExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const openingRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const heroEndRef = useRef<HTMLDivElement>(null);
  const journeyRef = useRef<HTMLElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const founderImageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const opening = openingRef.current;
    const hero = heroRef.current;
    const portrait = portraitRef.current;
    const heroCopy = heroCopyRef.current;
    const heroEnd = heroEndRef.current;
    const journeySection = journeyRef.current;
    const marquee = marqueeRef.current;
    const founderImage = founderImageRef.current;
    if (!root || !opening || !hero || !portrait || !heroCopy || !heroEnd || !journeySection || !marquee) return;

    const stage = journeySection.querySelector<HTMLElement>('.plf-stage');
    if (!stage) return;

    const cliff = root.querySelector<HTMLElement>('.plf-cliff');
    const beach = root.querySelector<HTMLElement>('.plf-beach');
    const horizon = root.querySelector<HTMLElement>('.plf-horizon');
    const beachImage = beach?.querySelector<HTMLElement>('img');
    const orbit = root.querySelector<HTMLElement>('.plf-orbits');
    const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]'));
    const storySteps = Array.from(root.querySelectorAll<HTMLElement>('.plf-story-step'));
    const cards = Array.from(root.querySelectorAll<HTMLElement>('.plf-card'));
    const reveals = Array.from(root.querySelectorAll<HTMLElement>('.plf-reveal'));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const clamp = (value: number) => Math.max(0, Math.min(1, value));
    const smooth = (value: number) => {
      const progress = clamp(value);
      return progress * progress * (3 - 2 * progress);
    };
    const sectionProgress = (section: HTMLElement, pin: HTMLElement) => {
      const rect = section.getBoundingClientRect();
      return clamp(-rect.top / Math.max(1, section.offsetHeight - pin.offsetHeight));
    };

    const paint = () => {
      frame = 0;
      if (!root.isConnected) return;

      const viewport = window.innerHeight;
      const pageRect = root.getBoundingClientRect();
      root.style.setProperty('--page-progress', String(clamp(-pageRect.top / Math.max(1, root.offsetHeight - viewport))));

      if (!reduceMotion.matches) {
        const openingProgress = sectionProgress(opening, hero);
        const heroExit = smooth((openingProgress - 0.08) / 0.55);
        const heroArrival = smooth((openingProgress - 0.53) / 0.36);

        portrait.style.transform =
          'translate3d(' + (-openingProgress * 6) + '%,0,0) scale(' + (1 + openingProgress * 0.28) +
          ') rotateZ(' + (-openingProgress * 3) + 'deg)';
        heroCopy.style.transform =
          'translate3d(0,' + (-heroExit * 110) + 'px,' + (-heroExit * 180) +
          'px) rotateX(' + (heroExit * 12) + 'deg)';
        heroCopy.style.opacity = String(1 - heroExit);
        heroCopy.style.visibility = heroExit > 0.99 ? 'hidden' : 'visible';
        heroEnd.style.opacity = String(heroArrival);
        heroEnd.style.transform = 'translateY(' + ((1 - heroArrival) * 100) + 'px)';

        const journeyProgress = sectionProgress(journeySection, stage);
        const reveal = smooth((journeyProgress - 0.28) / 0.52);
        journeySection.style.setProperty('--journey-progress', String(journeyProgress));

        if (cliff) {
          cliff.style.transform =
            'perspective(1200px) translateZ(' + (journeyProgress * 180) + 'px) scale(' +
            (1.08 + journeyProgress * 0.35) + ') translateX(' + (-journeyProgress * 5) + '%) rotateZ(' +
            (-journeyProgress * 2) + 'deg)';
          cliff.style.opacity = String(1 - smooth((journeyProgress - 0.48) / 0.18));
        }
        if (beach) {
          beach.style.clipPath = 'circle(' + (reveal * 150) + '% at 70% 50%)';
          beach.style.opacity = String(1 - smooth((journeyProgress - 0.66) / 0.17));
        }
        if (beachImage) {
          beachImage.style.transform =
            'perspective(1200px) scale(' + (1.65 - reveal * 0.6) + ') rotateY(' +
            ((1 - reveal) * -12) + 'deg) rotateZ(' + ((1 - reveal) * 4) + 'deg)';
        }
        if (horizon) {
          horizon.style.opacity = String(smooth((journeyProgress - 0.62) / 0.2));
          horizon.style.transform =
            'scale(' + (1.2 - smooth((journeyProgress - 0.62) / 0.3) * 0.12) + ') translateY(' +
            ((1 - smooth((journeyProgress - 0.62) / 0.2)) * 2) + '%)';
        }
        if (orbit) {
          orbit.style.transform =
            'translate(-50%,-50%) rotateX(' + (journeyProgress * 35) +
            'deg) rotateY(' + (journeyProgress * 180) +
            'deg) rotateZ(' + (journeyProgress * 140) + 'deg)';
        }

        chapters.forEach((chapter, index) => {
          const opacity = index === 0
            ? 1 - smooth((journeyProgress - 0.18) / 0.14)
            : index === 1
              ? smooth((journeyProgress - 0.27) / 0.13) * (1 - smooth((journeyProgress - 0.58) / 0.13))
              : smooth((journeyProgress - 0.67) / 0.14);
          const center = [0.08, 0.46, 0.88][index] ?? 0.5;
          const travel = (journeyProgress - center) * -220;
          chapter.style.opacity = String(clamp(opacity));
          chapter.style.transform =
            'translateY(calc(-50% + ' + travel + 'px)) perspective(1000px) rotateX(' +
            ((journeyProgress - center) * 18) + 'deg)';
          chapter.setAttribute('aria-hidden', opacity < 0.1 ? 'true' : 'false');
        });

        const bandRect = marquee.getBoundingClientRect();
        const bandProgress = clamp((viewport - bandRect.top) / (viewport + bandRect.height));
        const track = marquee.querySelector<HTMLElement>('.plf-word-track');
        if (track) track.style.transform = 'translateX(' + (-bandProgress * 260) + 'px)';

        cards.forEach((card, index) => {
          const rect = card.getBoundingClientRect();
          const distance = 1 - clamp((viewport - rect.top) / (viewport * 0.8));
          card.style.transform =
            'translateY(' + (distance * 70) + 'px) rotateY(' + ((index ? -1 : 1) * distance * 10) + 'deg)';
        });

        if (founderImage) {
          const imageRect = founderImage.getBoundingClientRect();
          const imageProgress = clamp((viewport - imageRect.top) / (viewport + imageRect.height));
          founderImage.style.transform = 'translateY(' + ((imageProgress - 0.5) * 48) + 'px)';
        }
      } else {
        portrait.style.transform = 'none';
        heroCopy.style.transform = 'none';
        heroCopy.style.opacity = '1';
        heroCopy.style.visibility = 'visible';
        heroEnd.style.opacity = '0';
        if (cliff) { cliff.style.transform = 'none'; cliff.style.opacity = '1'; }
        if (beach) { beach.style.clipPath = 'none'; beach.style.opacity = '0'; }
        if (beachImage) beachImage.style.transform = 'none';
        if (horizon) { horizon.style.opacity = '0'; horizon.style.transform = 'none'; }
        if (orbit) orbit.style.transform = 'translate(-50%,-50%)';
        chapters.forEach((chapter) => {
          chapter.style.opacity = '1';
          chapter.style.transform = 'none';
          chapter.setAttribute('aria-hidden', 'false');
        });
        cards.forEach((card) => { card.style.transform = 'none'; });
        if (founderImage) founderImage.style.transform = 'none';
      }

      const focusLine = viewport * 0.55;
      let activeIndex = -1;
      let nearestDistance = Number.POSITIVE_INFINITY;
      storySteps.forEach((item, index) => {
        const rect = item.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - focusLine);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          activeIndex = index;
        }
      });
      storySteps.forEach((item, index) => {
        const active = index === activeIndex;
        item.classList.toggle('plf-step-active', active);
        if (active) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
      });
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };

    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      reveals.forEach((element) => element.classList.add('plf-seen'));
    } else {
      const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('plf-seen');
            currentObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      reveals.forEach((element) => observer.observe(element));
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    reduceMotion.addEventListener?.('change', schedule);
    const onImageLoad = schedule;
    root.querySelectorAll('img').forEach((img) => img.addEventListener('load', onImageLoad, { once: true }));
    schedule();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', schedule);
      reduceMotion.removeEventListener?.('change', schedule);
      root.querySelectorAll('img').forEach((img) => img.removeEventListener('load', onImageLoad));
    };
  }, []);

  return (
    <div id="plf-motion" ref={rootRef}>
      <section className="plf-opening" id="plf-top" ref={openingRef} aria-labelledby="plf-home-title">
        <div className="plf-opening-stage" ref={heroRef}>
          <div className="plf-portrait" ref={portraitRef}>
            <Image src={media.hero} alt="John England outdoors in Queensland" fill sizes="100vw" priority style={{ objectFit: "cover" }} />
          </div>
          <div className="plf-shade" aria-hidden="true" />
          <div className="plf-hero-copy" ref={heroCopyRef}>
            <h1 id="plf-home-title" aria-label="Reclaim your fire."><ScrambleText text="Reclaim your" /><br /><em><ScrambleText text="fire." /></em></h1>
            <p>Purposeful coaching conversations for men ready to take an honest look at where they are and decide what comes next.</p>
            <div className="plf-hero-actions">
              <Link className="plf-button" href="/contact#booking">Start a conversation <ArrowUpRight size={18} /></Link>
              <Link className="plf-secondary-link" href="/coaching">Explore coaching <ArrowDownRight size={17} /></Link>
            </div>
          </div>
          <div className="plf-hero-end" ref={heroEndRef} aria-hidden="true">
            Find your<br /><em>direction.</em>
          </div>
          <a className="plf-scroll-cue" href="#plf-intro" aria-label="Continue down the page">
            <span className="plf-scroll-line" aria-hidden="true" />
            <ArrowDownRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="plf-intro plf-pad plf-story-layout" id="plf-intro" aria-labelledby="plf-intro-title">
        <div className="plf-story-heading plf-reveal">
          <h2 id="plf-intro-title">Meet the moment<br /><em>you are in.</em></h2>
          <p>Life can move quickly. Work, family, relationships and responsibilities keep asking for your attention. Over time, it can become difficult to hear what matters to you.</p>
        </div>
        <ol className="plf-story-steps" aria-label="A path towards a deliberate next step">
          {storySteps.map(([number, title, copy]) => (
            <li className="plf-story-step" key={number}>
              <span className="plf-step-number" aria-hidden="true">{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="plf-journey" id="plf-journey" ref={journeyRef} aria-label="Awareness, understanding and deliberate action">
        <div className="plf-stage">
          <div className="plf-landscape plf-cliff" data-scene="0">
            <Image src={media.landscape} alt="" fill sizes="100vw" loading="lazy" style={{ objectFit: "cover" }} />
          </div>
          <div className="plf-landscape plf-beach" data-scene="1">
            <Image src={media.dusk} alt="" fill sizes="100vw" loading="lazy" style={{ objectFit: "cover" }} />
          </div>
          <div className="plf-landscape plf-horizon" data-scene="2">
            <Image src={media.portrait} alt="" fill sizes="100vw" loading="lazy" style={{ objectFit: "cover" }} />
          </div>
          <div className="plf-shade" aria-hidden="true" />
          <div className="plf-orbits" aria-hidden="true"><i /><i /><i /></div>
          <div className="plf-chapter-progress" aria-hidden="true"><span /></div>
          {journey.map((item, index) => (
            <article className="plf-chapter" data-chapter={index} key={item.number} aria-hidden={index !== 0}>
              <span className="plf-chapter-number" aria-hidden="true">{item.number}</span>
              <h2>{item.title}</h2>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="plf-marquee" ref={marqueeRef} aria-hidden="true">
        <div className="plf-word-track">
          <div className="plf-word-set"><span>AWARENESS</span><em>→</em><span>CONNECTION</span><em>→</em><span>SELF-TRUST</span><em>→</em><span>DIRECTION</span><em>→</em></div>
          <div className="plf-word-set"><span>AWARENESS</span><em>→</em><span>CONNECTION</span><em>→</em><span>SELF-TRUST</span><em>→</em><span>DIRECTION</span><em>→</em></div>
        </div>
      </div>

      <section className="plf-pad plf-paths" id="plf-paths" aria-labelledby="plf-paths-title">
        <div className="plf-section-head plf-reveal">
          <h2 id="plf-paths-title">Start where<br /><em>you are.</em></h2>
          <p>There is no single right way to begin. Choose the next step that feels useful now.</p>
        </div>
        <div className="plf-cards">
          <Link className="plf-card" href="/coaching">
            <Image src={media.landscape} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" loading="lazy" style={{ objectFit: "cover" }} />
            <div>
              <h3>Explore coaching.</h3>
              <p>Understand the approach, the conversations and the areas you may want to explore with John.</p>
              <span className="plf-card-link">Explore coaching <ArrowUpRight size={17} /></span>
            </div>
          </Link>
          <Link className="plf-card" href="/contact#booking">
            <Image src={media.dusk} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" loading="lazy" style={{ objectFit: "cover" }} />
            <div>
              <h3>Talk with John.</h3>
              <p>Start with what is happening now. You do not need to arrive with a polished plan.</p>
              <span className="plf-card-link">Request a conversation <ArrowUpRight size={17} /></span>
            </div>
          </Link>
        </div>
      </section>

      <section className="plf-about plf-pad" aria-labelledby="plf-about-title">
        <figure className="plf-about-photo plf-reveal">
          <img ref={founderImageRef} src={media.portrait} alt="John England outdoors in Queensland" loading="lazy" decoding="async" />
          <figcaption>John England · Queensland, Australia</figcaption>
        </figure>
        <div className="plf-about-copy plf-reveal">
          <h2 id="plf-about-title">A space to<br /><em>be real.</em></h2>
          <p>Purpose, presence and responsibility. The Primal Recalibration creates room to look at the patterns shaping your choices and reconnect with the values you want your life to reflect.</p>
          <p>You do not need a perfect plan before starting. A first conversation is simply a chance to talk through where you are and what you would like to change.</p>
          <Link className="plf-button plf-button-light" href="/about">Meet John <ArrowUpRight size={17} /></Link>
        </div>
      </section>

      <section className="plf-quote plf-pad" aria-label="A thought about beginning">
        <p className="plf-quote-copy plf-reveal">You do not need to have it all figured out to begin.</p>
      </section>

      <section className="plf-reset plf-pad" aria-labelledby="plf-reset-title">
        <div className="plf-reset-rings" aria-hidden="true"><i /><i /><i /></div>
        <div className="plf-reset-copy plf-reveal">
          <h2 id="plf-reset-title">Take a breath.<br /><em>Begin again.</em></h2>
          <p>Make a little space to talk through what is happening and what you would like to change.</p>
          <div className="plf-reset-actions">
            <Link className="plf-button" href="/contact#booking">Start a conversation <ArrowUpRight size={17} /></Link>
            <Link className="plf-secondary-link" href="/coaching">Explore coaching <ArrowDownRight size={17} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
