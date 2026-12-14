'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, MoveDown } from 'lucide-react';

const media = {
  hero: 'https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg',
  john: 'https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg',
  night: 'https://theprimalrecalibration.com.au/_assets/media/c34648cd9d4470b1b05eab46a5856c72.jpg',
  mountain: 'https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg',
};

const journey = [
  {
    number: '01',
    label: 'AWARENESS',
    title: 'Get clear.',
    copy: 'Name what feels out of step and what you would like to change. Start with what is happening in your life now.',
  },
  {
    number: '02',
    label: 'UNDERSTANDING',
    title: 'Find your footing.',
    copy: 'Look at the patterns, pressures and reactions shaping your days, without needing to have every answer first.',
  },
  {
    number: '03',
    label: 'DELIBERATE ACTION',
    title: 'Choose your direction.',
    copy: 'Reconnect with what matters to you and turn that clarity into realistic choices you can put into practice.',
  },
];

export function HomeExperience() {
  const journeyRef = useRef<HTMLElement | null>(null);
  const activeLabelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const section = journeyRef.current;
    const opening = document.querySelector<HTMLElement>('.primal-opening');
    const openingImage = opening?.querySelector<HTMLElement>('.primal-opening-image');
    const openingCopy = opening?.querySelector<HTMLElement>('.primal-opening-content');
    if (!section) return;

    const stage = section.querySelector<HTMLElement>('.primal-journey-stage');
    const scenes = Array.from(section.querySelectorAll<HTMLElement>('[data-journey-scene]'));
    const chapters = Array.from(section.querySelectorAll<HTMLElement>('[data-journey-chapter]'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const clamp = (value: number) => Math.min(1, Math.max(0, value));
    const smooth = (value: number) => {
      const t = clamp(value);
      return t * t * (3 - 2 * t);
    };

    const paint = () => {
      frame = 0;

      if (opening && openingImage && openingCopy) {
        const distance = Math.max(1, opening.offsetHeight - window.innerHeight);
        const progress = clamp(-opening.getBoundingClientRect().top / distance);
        if (reducedMotion.matches) {
          openingImage.style.transform = 'none';
          openingCopy.style.opacity = '1';
          openingCopy.style.transform = 'none';
        } else {
          openingImage.style.transform =
            'translate3d(0, ' + progress * -6 + '%, 0) scale(' + (1 + progress * 0.16) +
            ') rotate(' + progress * 0.25 + 'deg)';
          openingCopy.style.opacity = String(Math.max(0.08, 1 - progress * 1.25));
          openingCopy.style.transform =
            'translate3d(0, calc(var(--opening-base-shift, -47%) + ' + progress * -52 + 'px), 0) scale(' + (1 - progress * 0.035) + ')';
        }
      }

      if (!stage) return;
      const available = Math.max(1, section.offsetHeight - stage.offsetHeight);
      const progress = clamp(-section.getBoundingClientRect().top / available);
      stage.style.setProperty('--journey-progress', String(progress));

      const activeIndex = Math.min(2, Math.floor(progress * 3));
      if (activeLabelRef.current) {
        activeLabelRef.current.textContent = '0' + (activeIndex + 1) + ' / 03';
      }

      scenes.forEach((scene, index) => {
        if (reducedMotion.matches) {
          scene.style.opacity = index === 0 ? '1' : '0';
          scene.style.transform = 'none';
          return;
        }
        const start = index / 3;
        const enter = index === 0 ? 1 : smooth((progress - start + 0.08) / 0.24);
        const leave = smooth((progress - (start + 0.72)) / 0.2);
        const opacity = Math.max(0, Math.min(1, enter * (1 - leave)));
        const scale = 1.06 + progress * 0.12 + (1 - opacity) * 0.035;
        scene.style.opacity = String(opacity);
        scene.style.transform =
          'scale(' + scale + ') translate3d(0, ' + progress * -1.5 + '%, 0)';
      });

      chapters.forEach((chapter, index) => {
        if (reducedMotion.matches) {
          chapter.style.opacity = '1';
          chapter.style.transform = 'none';
          chapter.setAttribute('aria-hidden', 'false');
          return;
        }
        const start = index / 3;
        const end = (index + 1) / 3;
        const enter = index === 0 ? 1 : smooth((progress - start + 0.08) / 0.16);
        const leave = index === 2 ? 0 : smooth((progress - (end - 0.11)) / 0.16);
        const opacity = clamp(enter * (1 - leave));
        const translate = (progress - (start + 0.08)) * -68;
        chapter.style.opacity = String(opacity);
        chapter.style.transform =
          'translate3d(0, calc(-50% + ' + translate + 'px), 0)';
        chapter.setAttribute('aria-hidden', opacity < 0.1 ? 'true' : 'false');
      });
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };

    if (reducedMotion.matches) paint();
    else schedule();

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    reducedMotion.addEventListener?.('change', schedule);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reducedMotion.removeEventListener?.('change', schedule);
    };
  }, []);

  return (
    <>
      <section className="primal-opening" aria-labelledby="primal-opening-title">
        <div className="primal-opening-stage">
          <img
            className="primal-opening-image"
            src={media.hero}
            alt="John England outdoors in Queensland"
            fetchPriority="high"
          />
          <div className="primal-opening-shade" aria-hidden="true" />
          <div className="primal-opening-content">
            <span className="primal-kicker">COACHING WITH JOHN ENGLAND · QUEENSLAND, AUSTRALIA</span>
            <h1 id="primal-opening-title">Reclaim your <em>fire.</em><br />Find your direction.</h1>
            <p>Purposeful coaching conversations for men who are ready to take an honest look at where they are and decide what comes next.</p>
            <div className="primal-opening-actions">
              <Link className="primal-button" href="/contact#booking">
                Start a conversation <ArrowUpRight size={16} />
              </Link>
              <Link className="primal-text-link" href="/coaching">
                Explore coaching <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          <div className="primal-opening-foot">
            <span>THE PRIMAL RECALIBRATION</span>
            <a href="#primal-intro">SCROLL TO EXPLORE <MoveDown size={13} /></a>
            <span>01 — 04</span>
          </div>
          <span className="primal-opening-mark" aria-hidden="true">PR</span>
        </div>
      </section>

      <section className="primal-intro" id="primal-intro" aria-labelledby="primal-intro-title">
        <div className="primal-intro-heading">
          <span className="primal-kicker primal-kicker-dark">A GROUNDED PLACE TO BEGIN</span>
          <h2 id="primal-intro-title">Meet the moment<br />you are in.</h2>
        </div>
        <div className="primal-intro-copy">
          <p className="primal-intro-lead">Choose what happens next.</p>
          <p>Life can move quickly. Work, family, relationships and responsibilities keep asking for your attention. Over time, it can become difficult to hear what matters to you.</p>
          <p>This is space to pause, look honestly at your direction and reconnect with the values you want your life to reflect.</p>
          <Link className="primal-dark-link" href="/about">
            A little about this work <ArrowUpRight size={15} />
          </Link>
        </div>
        <span className="primal-intro-index" aria-hidden="true">01 / THE PAUSE</span>
      </section>

      <section className="primal-journey" ref={journeyRef} aria-label="The coaching journey">
        <div className="primal-journey-stage">
          <div className="primal-journey-scenes" aria-hidden="true">
            <img data-journey-scene="0" src={media.john} alt="" />
            <img data-journey-scene="1" src={media.night} alt="" />
            <img data-journey-scene="2" src={media.mountain} alt="" />
          </div>
          <div className="primal-journey-shade" aria-hidden="true" />
          <div className="primal-journey-copy">
            <div className="primal-journey-heading">
              <span className="primal-kicker">THE WORK, STEP BY STEP</span>
              <span className="primal-journey-count" ref={activeLabelRef}>01 / 03</span>
            </div>
            <div className="primal-journey-chapters">
              {journey.map((item, index) => (
                <article
                  className="primal-journey-chapter"
                  data-journey-chapter={index}
                  key={item.number}
                  aria-hidden={index !== 0}
                >
                  <span className="primal-chapter-label">{item.number} / {item.label}</span>
                  <h2>{item.title}</h2>
                  <p>{item.copy}</p>
                </article>
              ))}
            </div>
            <div className="primal-journey-footer">
              <span>CLARITY · UNDERSTANDING · ACTION</span>
              <div className="primal-journey-track" aria-hidden="true"><span /></div>
            </div>
          </div>
        </div>
      </section>

      <div className="primal-marquee" aria-hidden="true">
        <div>AWARENESS <em>✳</em> CONNECTION <em>✳</em> SELF-TRUST <em>✳</em> DIRECTION <em>✳</em></div>
        <div>AWARENESS <em>✳</em> CONNECTION <em>✳</em> SELF-TRUST <em>✳</em> DIRECTION <em>✳</em></div>
      </div>

      <section className="primal-paths" aria-labelledby="primal-paths-title">
        <div className="primal-section-heading">
          <span className="primal-kicker">TWO WAYS TO TAKE THE FIRST STEP</span>
          <h2 id="primal-paths-title">Start where<br /><em>you are.</em></h2>
        </div>
        <div className="primal-path-cards">
          <article className="primal-path-card">
            <img src={media.john} alt="John England outdoors" loading="lazy" />
            <div className="primal-path-card-shade" />
            <div className="primal-path-card-copy">
              <span>01 / THE WORK</span>
              <h3>Explore coaching.</h3>
              <p>Understand what coaching with John can offer and how the conversations are shaped around your circumstances.</p>
              <Link href="/coaching">Explore coaching <ArrowUpRight size={16} /></Link>
            </div>
          </article>
          <article className="primal-path-card">
            <img src={media.night} alt="Night sky" loading="lazy" />
            <div className="primal-path-card-shade" />
            <div className="primal-path-card-copy">
              <span>02 / THE FIRST STEP</span>
              <h3>Talk with John.</h3>
              <p>No polished plan needed. Simply share what is happening and what you would like to explore.</p>
              <Link href="/contact#booking">Book a conversation <ArrowUpRight size={16} /></Link>
            </div>
          </article>
        </div>
      </section>

      <section className="primal-about" aria-labelledby="primal-about-title">
        <figure className="primal-about-photo">
          <img src={media.john} alt="John England outdoors in Queensland" loading="lazy" />
          <figcaption>JOHN ENGLAND · QUEENSLAND, AUSTRALIA</figcaption>
        </figure>
        <div className="primal-about-copy">
          <span className="primal-kicker primal-kicker-dark">THE PERSON BEHIND THE WORK</span>
          <h2 id="primal-about-title">A space to<br /><em>be real.</em></h2>
          <p>Purpose, presence and responsibility. The Primal Recalibration creates room to look at the patterns shaping your choices and reconnect with the values you want your life to reflect.</p>
          <p>You do not need a perfect plan before starting. A first conversation is simply a chance to talk through where you are and what you would like to change.</p>
          <Link className="primal-dark-link" href="/about">Meet John <ArrowUpRight size={15} /></Link>
        </div>
      </section>
    </>
  );
}
