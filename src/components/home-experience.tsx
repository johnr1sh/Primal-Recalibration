'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowUpRight, MoveDown } from 'lucide-react';

const media = {
  hero: 'https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg',
  portrait: 'https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg',
  dusk: 'https://theprimalrecalibration.com.au/_assets/media/c34648cd9d4470b1b05eab46a5856c72.jpg',
  landscape: 'https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg',
};

const chapters = [
  {
    number: '01',
    label: 'AWARENESS',
    title: <>Pause.<br /><em>Notice what is there.</em></>,
    copy: 'Make room to recognise what has been taking your energy, attention and time.',
  },
  {
    number: '02',
    label: 'UNDERSTANDING',
    title: <>Look beneath<br /><em>the pattern.</em></>,
    copy: 'Explore the habits, expectations and reactions shaping the way you move through life.',
  },
  {
    number: '03',
    label: 'DIRECTION',
    title: <>Choose your<br /><em>next step.</em></>,
    copy: 'Reconnect with what matters and turn a clearer sense of direction into deliberate action.',
  },
];

const storySteps = [
  ['01 / THE PRESSURE', 'Carrying a lot.', 'Responsibilities can keep arriving until there is little space left to consider what you need.'],
  ['02 / THE PATTERN', 'Running on habit.', 'Old responses can quietly shape decisions, relationships and the way you lead yourself.'],
  ['03 / THE PAUSE', 'Make room to notice.', 'A grounded conversation gives you space to name what is happening without needing a perfect explanation.'],
  ['04 / THE NEXT STEP', 'Move with intention.', 'Reconnect with what matters and consider a practical way forward that fits your circumstances.'],
];

const conversationSteps = [
  ['01', 'Be heard', 'Start with what is happening now. There is no need to arrive with a polished story or all the answers.'],
  ['02', 'Explore what matters', 'Talk through the patterns, pressures and priorities you would like to understand more clearly.'],
  ['03', 'Consider your next step', 'Decide whether further support makes sense and what a useful next step could look like.'],
];

export function HomeExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const openingRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const heroEndRef = useRef<HTMLDivElement>(null);
  const journeyRef = useRef<HTMLElement>(null);
  const chapterCountRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const opening = openingRef.current;
    const hero = heroRef.current;
    const portrait = portraitRef.current;
    const heroCopy = heroCopyRef.current;
    const heroEnd = heroEndRef.current;
    const journey = journeyRef.current;
    if (!root || !opening || !hero || !portrait || !heroCopy || !heroEnd || !journey) return;

    const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-scene]'));
    const chapterNodes = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]'));
    const storyNodes = Array.from(root.querySelectorAll<HTMLElement>('.plf-story-step'));
    const pathCards = Array.from(root.querySelectorAll<HTMLElement>('.plf-card'));
    const reveals = Array.from(root.querySelectorAll<HTMLElement>('.plf-reveal'));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const clamp = (value: number) => Math.min(1, Math.max(0, value));
    const smooth = (value: number) => {
      const t = clamp(value);
      return t * t * (3 - 2 * t);
    };

    const paint = () => {
      frame = 0;
      const viewport = window.innerHeight;

      if (!reduceMotion.matches) {
        const openingDistance = Math.max(1, opening.offsetHeight - hero.offsetHeight);
        const openingProgress = clamp(-opening.getBoundingClientRect().top / openingDistance);
        const leave = smooth((openingProgress - 0.08) / 0.55);
        const arrive = smooth((openingProgress - 0.53) / 0.36);

        portrait.style.transform =
          'translate3d(' + (-openingProgress * 6) + '%,0,0) scale(' + (1 + openingProgress * 0.28) +
          ') rotateZ(' + (-openingProgress * 3) + 'deg)';
        heroCopy.style.transform =
          'translate3d(0,' + (-leave * 110) + 'px,' + (-leave * 180) + 'px) rotateX(' + (leave * 12) + 'deg)';
        heroCopy.style.opacity = String(1 - leave);
        heroCopy.style.visibility = leave > 0.99 ? 'hidden' : 'visible';
        heroEnd.style.opacity = String(arrive);
        heroEnd.style.transform = 'translateY(' + ((1 - arrive) * 100) + 'px)';

        const journeyDistance = Math.max(1, journey.offsetHeight - journey.querySelector<HTMLElement>('.plf-stage')!.offsetHeight);
        const progress = clamp(-journey.getBoundingClientRect().top / journeyDistance);
        const wipe = smooth((progress - 0.28) / 0.52);
        journey.style.setProperty('--journey-progress', String(progress));

        const sceneBands = [[-0.16, 0.43], [0.2, 0.8], [0.58, 1.18]];
        scenes.forEach((scene, index) => {
          const [start, end] = sceneBands[index] || [0, 1];
          const enter = smooth((progress - start) / 0.2);
          const exit = smooth((progress - end) / 0.18);
          scene.style.opacity = String(clamp(enter * (1 - exit)));
          scene.style.transform =
            'perspective(1200px) translateZ(' + (progress * 140) + 'px) scale(' +
            (1.08 + progress * 0.22 + (1 - wipe) * 0.04) + ') translate3d(0,' + (progress * -2) + '%,0)';
        });

        chapterNodes.forEach((chapter, index) => {
          const alpha = index === 0
            ? 1 - smooth((progress - 0.2) / 0.18)
            : index === 1
              ? smooth((progress - 0.2) / 0.18) * (1 - smooth((progress - 0.57) / 0.18))
              : smooth((progress - 0.57) / 0.18);
          const center = [0.08, 0.46, 0.88][index] ?? 0.5;
          const travel = (progress - center) * -150;
          chapter.style.opacity = String(clamp(alpha));
          chapter.style.transform =
            'translateY(calc(-50% + ' + travel + 'px)) perspective(1000px) rotateX(' +
            ((progress - center) * 14) + 'deg)';
          chapter.setAttribute('aria-hidden', alpha < 0.1 ? 'true' : 'false');
        });

        if (chapterCountRef.current) {
          chapterCountRef.current.textContent = (progress < 0.3 ? '01' : progress < 0.68 ? '02' : '03') + ' / 03';
        }
      } else {
        portrait.style.transform = 'none';
        heroCopy.style.transform = 'none';
        heroCopy.style.opacity = '1';
        heroCopy.style.visibility = 'visible';
        heroEnd.style.opacity = '0';
        scenes.forEach((scene, index) => {
          scene.style.opacity = index === 0 ? '1' : '0';
          scene.style.transform = 'none';
        });
        chapterNodes.forEach((chapter) => {
          chapter.style.opacity = '1';
          chapter.style.transform = 'none';
          chapter.setAttribute('aria-hidden', 'false');
        });
      }

      const center = viewport * 0.55;
      let activeStep = -1;
      let nearest = Number.POSITIVE_INFINITY;
      storyNodes.forEach((item, index) => {
        const rect = item.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - center);
        if (distance < nearest) {
          nearest = distance;
          activeStep = index;
        }
      });
      storyNodes.forEach((item, index) => {
        item.classList.toggle('plf-step-active', index === activeStep);
        if (index === activeStep) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
      });

      pathCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        card.classList.toggle('plf-card-lit', rect.top < viewport * 0.76 && rect.bottom > viewport * 0.24);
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
    reduceMotion.addEventListener?.('change', schedule);
    schedule();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduceMotion.removeEventListener?.('change', schedule);
    };
  }, []);

  return (
    <div id="primal-reference-home" ref={rootRef}>
      <section className="plf-opening" id="plf-top" ref={openingRef} aria-labelledby="plf-home-title">
        <div className="plf-opening-stage" ref={heroRef}>
          <div className="plf-portrait" ref={portraitRef}>
            <img src={media.hero} alt="John England outdoors in Queensland" fetchPriority="high" />
          </div>
          <div className="plf-shade" aria-hidden="true" />
          <div className="plf-hero-copy" ref={heroCopyRef}>
            <p className="plf-label">COACHING · PURPOSE · PERSONAL LEADERSHIP</p>
            <h1 id="plf-home-title">Come back<br />to <em>yourself.</em></h1>
            <p>Beyond the pressure. Beneath the noise.<br />Make space for the man you want to become.</p>
            <Link className="plf-button" href="/contact#booking">Begin the conversation <span>↘</span></Link>
          </div>
          <div className="plf-hero-end" ref={heroEndRef} aria-hidden="true">
            Find your<br /><em>next step.</em>
          </div>
          <a className="plf-scroll-cue" href="#plf-journey" aria-label="Scroll to explore">
            <i aria-hidden="true" /> SCROLL TO EXPLORE <MoveDown size={13} />
          </a>
          <span className="plf-side-note" aria-hidden="true">THE PRIMAL RECALIBRATION / JOHN ENGLAND</span>
        </div>
      </section>

      <section className="plf-intro plf-pad plf-story-layout" aria-labelledby="plf-intro-title">
        <div className="plf-story-heading plf-reveal">
          <p className="plf-label">THERE IS ANOTHER WAY TO LIVE</p>
          <h2 id="plf-intro-title">You can hold<br /><span className="plf-align-word" aria-label="everything">e v e r y t h i n g</span> together.<br /><em>And still feel<br />far from yourself.</em></h2>
        </div>
        <ol className="plf-story-steps" aria-label="A path from pressure to a deliberate next step">
          {storySteps.map(([label, title, copy]) => (
            <li className="plf-story-step" key={label}>
              <small>{label}</small>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="plf-journey" id="plf-journey" ref={journeyRef} aria-label="The journey: awareness, understanding and direction">
        <div className="plf-stage">
          <div className="plf-landscape plf-cliff" data-scene="0">
            <img src={media.landscape} alt="" loading="lazy" />
          </div>
          <div className="plf-landscape plf-beach" data-scene="1">
            <img src={media.dusk} alt="" loading="lazy" />
          </div>
          <div className="plf-landscape plf-horizon" data-scene="2">
            <img src={media.portrait} alt="" loading="lazy" />
          </div>
          <div className="plf-shade" aria-hidden="true" />
          <div className="plf-orbits" aria-hidden="true"><i /><i /><i /></div>
          <div className="plf-chapter-bar">
            <span>THE WORK, STEP BY STEP</span>
            <span className="plf-chapter-number" ref={chapterCountRef}>01 / 03</span>
          </div>
          {chapters.map((item, index) => (
            <article className="plf-chapter" data-chapter={index} key={item.number} aria-hidden={index !== 0}>
              <p className="plf-label">{item.number} / {item.label}</p>
              <h2>{item.title}</h2>
              <p>{item.copy}</p>
            </article>
          ))}
          <div className="plf-chapter-footer" aria-hidden="true">
            <span>CLARITY</span><i><b /></i><span>DELIBERATE ACTION</span>
          </div>
        </div>
      </section>

      <div className="plf-marquee" aria-hidden="true">
        <div className="plf-word-track">
          <div className="plf-word-set"><span>AWARENESS</span><em>→</em><span>CONNECTION</span><em>→</em><span>SELF-TRUST</span><em>→</em><span>DIRECTION</span><em>→</em></div>
          <div className="plf-word-set" aria-hidden="true"><span>AWARENESS</span><em>→</em><span>CONNECTION</span><em>→</em><span>SELF-TRUST</span><em>→</em><span>DIRECTION</span><em>→</em></div>
        </div>
      </div>

      <section className="plf-pad plf-paths" id="plf-paths" aria-labelledby="plf-paths-title">
        <div className="plf-section-head plf-reveal">
          <p className="plf-label">TWO WAYS TO BEGIN</p>
          <h2 id="plf-paths-title">Meet yourself<br /><em>where you are.</em></h2>
        </div>
        <div className="plf-cards">
          <Link className="plf-card" href="/coaching">
            <img src={media.landscape} alt="" loading="lazy" />
            <div>
              <p className="plf-label">01 / EXPLORE THE WORK</p>
              <h3>Coaching with John</h3>
              <p>Understand the approach, the conversations and the areas you may want to explore.</p>
              <span className="plf-card-link">Explore coaching <span aria-hidden="true">↗</span></span>
            </div>
          </Link>
          <Link className="plf-card" href="/contact#booking">
            <img src={media.dusk} alt="" loading="lazy" />
            <div>
              <p className="plf-label">02 / TAKE THE FIRST STEP</p>
              <h3>Talk with John</h3>
              <p>Start with what is happening now. A conversation can help you consider what comes next.</p>
              <span className="plf-card-link">Request a conversation <span aria-hidden="true">↗</span></span>
            </div>
          </Link>
        </div>
      </section>

      <section className="plf-about plf-pad" aria-labelledby="plf-about-title">
        <figure className="plf-about-photo plf-reveal">
          <img src={media.portrait} alt="John England outdoors in Queensland" loading="lazy" />
          <figcaption>JOHN ENGLAND · THE PRIMAL RECALIBRATION</figcaption>
        </figure>
        <div className="plf-about-copy plf-reveal">
          <p className="plf-label">THE PERSON BEHIND THE WORK</p>
          <h2 id="plf-about-title">A space to<br /><em>be real.</em></h2>
          <p>Purpose, presence and responsibility. The Primal Recalibration creates room to look at the patterns shaping your choices and reconnect with the values you want your life to reflect.</p>
          <p>You do not need a perfect plan before starting. A first conversation is simply a chance to talk through where you are and what you would like to change.</p>
          <Link className="plf-button plf-button-light" href="/about">Meet John <span>↗</span></Link>
        </div>
      </section>

      <section className="plf-quote plf-pad" aria-label="A principle of the work">
        <p className="plf-label">A PRINCIPLE OF THE WORK</p>
        <p className="plf-quote-copy plf-reveal">Change starts with honesty. Direction grows when you make room to listen to what matters.</p>
      </section>

      <section className="plf-conversation plf-pad" aria-labelledby="plf-conversation-title">
        <div className="plf-conversation-head plf-reveal">
          <p className="plf-label">A GROUNDED PLACE TO BEGIN</p>
          <h2 id="plf-conversation-title">A first conversation.<br /><em>No need to have it figured out.</em></h2>
          <p>Use the first conversation to talk through where you are, what matters and whether further support feels right.</p>
        </div>
        <div className="plf-conversation-grid">
          {conversationSteps.map(([number, title, copy]) => (
            <article className="plf-conversation-card" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="plf-reset plf-pad" aria-labelledby="plf-reset-title">
        <div className="plf-reset-rings" aria-hidden="true"><i /><i /><i /></div>
        <div className="plf-reveal">
          <p className="plf-label">YOUR NEXT STEP CAN BE SIMPLE</p>
          <h2 id="plf-reset-title">Take a breath.<br /><em>Begin again.</em></h2>
          <p>Make a little space to talk through what is happening and what you want to change.</p>
          <Link className="plf-button" href="/contact#booking">Start a conversation <span>↗</span></Link>
        </div>
      </section>
    </div>
  );
}
