import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { siteMedia } from "@/lib/site-media";

const silentCollapse = [
  "You wake up tired even after a full night’s sleep",
  "You look in the mirror and don’t recognise the man staring back",
  "You’re in a room with people you love but still feel alone",
  "You’re present… but not here",
  "You’re doing everything right, but feel nothing",
  "The smallest things set you off and you don’t know why",
  "You’re carrying pain you never learned how to talk about",
];

const recalibrationSteps = [
  { number: "01", title: "Identity Reset", body: "Cut the old patterns, stories, and versions of yourself that keep you small." },
  { number: "02", title: "Nervous System Recalibration", body: "Shift out of survival mode so you stop reacting like a wounded boy and start responding like a grounded man." },
  { number: "03", title: "Emotional Control", body: "Learn the ability to stay steady, focused, and unshakable even under pressure." },
  { number: "04", title: "Purpose Activation", body: "Lock in clarity, direction, and the mission you’re here to lead." },
  { number: "05", title: "Masculine Structure", body: "Discipline. Boundaries. Leadership. The framework that turns potential into power." },
];

export function HomeOwnerContent() {
  return (
    <>
      <section className="owner-hero">
        <Image src={siteMedia.homeHero} alt="John England standing outdoors in Queensland" fill priority sizes="100vw" className="owner-hero-image" />
        <div className="owner-hero-shade" />
        <div className="owner-hero-inner">
          <p className="owner-eyebrow">Men’s Purpose &amp; Masculine Leadership Coach Australia</p>
          <h1>Reclaim Your Fire.<br /><em>Reclaim Your Direction.</em></h1>
          <p className="owner-hero-subtitle">For the Dad, the Man, and the Leader You’re Becoming.</p>
          <div className="owner-actions">
            <Link className="owner-button owner-button-gold" href="/contact#booking">Let’s Talk <ArrowUpRight size={17} /></Link>
            <Link className="owner-button owner-button-outline" href="/coaching">Explore the work <ArrowDownRight size={17} /></Link>
          </div>
          <span className="owner-hero-signature">John England</span>
        </div>
      </section>

      <section className="owner-section owner-silent" aria-labelledby="owner-silent-title">
        <div className="owner-section-inner owner-two-column">
          <div className="owner-section-intro">
            <p className="owner-eyebrow owner-eyebrow-dark">The silent collapse</p>
            <h2 id="owner-silent-title">The part nobody<br /><em>else sees.</em></h2>
            <p className="owner-lead">You know the feeling. That silent collapse nobody else sees.</p>
            <p>Or the worst one:</p>
            <blockquote className="owner-strong-quote">You know you’re capable of more, but you can’t seem to access it.</blockquote>
            <p>That’s the one that breaks men.</p>
          </div>
          <div className="owner-silent-list">
            <p className="owner-list-intro">It’s when:</p>
            <ul>{silentCollapse.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>
        <div className="owner-truth-band">
          <div>
            <p>Here’s the truth you already feel:</p>
            <p className="owner-truth-copy">You didn’t lose your fire. You buried it trying to survive, trying to hold it all together, trying to be the rock for everyone else.</p>
          </div>
          <blockquote>“Brother… it’s time to rise again.”<small>This is the moment your recalibration begins.</small></blockquote>
        </div>
      </section>

      <section className="owner-section owner-transformation">
        <Image src={siteMedia.nightSky} alt="" fill sizes="100vw" className="owner-section-image" />
        <div className="owner-section-shade" />
        <div className="owner-section-inner owner-transformation-inner">
          <p className="owner-eyebrow">The transformation</p>
          <h2>Stop surviving.<br /><em>Start becoming.</em></h2>
          <p className="owner-lead">There’s a moment every man reaches… when he realises he’s been slowly dying on the inside.</p>
          <p>When a man recalibrates, everything shifts.</p>
          <p>The fog lifts. The anger settles. The numbness fades. Your confidence snaps back into place.</p>
          <p className="owner-transformation-statement">You stop breaking under pressure and start leading under it.</p>
          <p>Your mind sharpens. Your emotions obey you. Your direction becomes undeniable.</p>
          <p className="owner-transformation-statement">This is the moment you stop surviving… and start becoming the man you were built to be.</p>
          <div className="owner-traits"><span>Clear.</span><span>Grounded.</span><span>Driven.</span><span>Powerful.</span></div>
          <p className="owner-transformation-caption">This is the transformation.</p>
        </div>
      </section>

      <section className="owner-section owner-rebuild" aria-labelledby="owner-rebuild-title">
        <div className="owner-section-inner">
          <div className="owner-section-heading">
            <p className="owner-eyebrow owner-eyebrow-dark">The work</p>
            <h2 id="owner-rebuild-title">How we rebuild men<br /><em>from the inside out.</em></h2>
            <p>No fluff. No theory. Just the work that actually changes men.</p>
          </div>
          <div className="owner-step-grid">
            {recalibrationSteps.map((item) => (
              <article className="owner-step-card" key={item.number}>
                <span>{item.number}</span><h3>{item.title}</h3><p>{item.body}</p>
              </article>
            ))}
          </div>
          <p className="owner-rebuild-footer">This is The Primal Recalibration.</p>
        </div>
      </section>

      <section className="owner-calling">
        <Image src={siteMedia.mountain} alt="" fill sizes="100vw" className="owner-section-image" />
        <div className="owner-section-shade" />
        <div className="owner-calling-inner">
          <p className="owner-eyebrow">A calling</p>
          <h2>It is no accident<br />that you are <em>here.</em></h2>
          <p>Men like you don’t just “find” this work. You’re pulled to it.</p>
          <p>You’re the man who carries more than he admits. The man who’s been tested harder than most. The man who protects everyone but himself. The man who knows he’s meant for more and feels it burning.</p>
          <blockquote>I don’t work with everyone. I work with the ones who are called. And if this hits you… you’re one of them.</blockquote>
        </div>
      </section>

      <section className="owner-section owner-story-preview">
        <div className="owner-section-inner owner-story-layout">
          <div className="owner-story-image">
            <Image src={siteMedia.story} alt="John England travelling" width={900} height={1200} sizes="(max-width: 760px) 100vw, 42vw" />
            <span>John England</span>
          </div>
          <div className="owner-story-copy">
            <p className="owner-eyebrow owner-eyebrow-dark">My story</p>
            <h2>Built through<br /><em>rebuilding.</em></h2>
            <p>I grew up in country Queensland with all the right values—hard work, loyalty, grit—and built a life most men would be proud of.</p>
            <p>But behind the strong exterior was a silent war I’d been fighting my whole life:</p>
            <ul className="owner-story-list">
              <li>The pressure.</li><li>The buried emotions.</li><li>The childhood patterns that shaped me.</li><li>The collapse of my marriage.</li><li>The family law battle that broke me open.</li>
            </ul>
            <p>I hit rock bottom mentally, emotionally, spiritually and had to rebuild myself from the inside out.</p>
            <p>What came after changed everything.</p>
            <p>Now I stand as a completely different man: clear, grounded, disciplined, and driven by purpose. And <strong>The Primal Recalibration</strong> was born from that transformation.</p>
            <Link className="owner-text-link" href="/about">Read my full story <ArrowUpRight size={17} /></Link>
          </div>
        </div>
      </section>

      <section className="owner-section owner-programs-preview">
        <div className="owner-section-inner">
          <div className="owner-section-heading">
            <p className="owner-eyebrow owner-eyebrow-dark">Services &amp; programs</p>
            <h2>Choose the work<br /><em>that meets you here.</em></h2>
          </div>
          <div className="owner-program-grid">
            <article><span>01 / INDIVIDUAL</span><h3>1-on-1 Transformation Coaching</h3><p>6 &amp; 12-week programs available.</p><Link href="/coaching">Explore coaching <ArrowUpRight size={15} /></Link></article>
            <article><span>02 / BROTHERHOOD</span><h3>Private Group Online Coaching</h3><p>8-week group men’s breakthrough program. Maximum of 8 men per program.</p><Link href="/coaching">Explore group coaching <ArrowUpRight size={15} /></Link></article>
            <article><span>03 / IN PERSON</span><h3>In-Person Group Workshops</h3><p>Coming 2027.</p><Link href="/events">Explore events <ArrowUpRight size={15} /></Link></article>
          </div>
        </div>
      </section>

      <section className="owner-guide">
        <div className="owner-guide-inner">
          <div><p className="owner-eyebrow">For separated dads</p><h2>A free guide for<br /><em>the next chapter.</em></h2></div>
          <div><p>The original website copy lists a Free Guide for Separated Dads. Ask John about receiving the guide.</p><Link className="owner-button owner-button-gold" href="/contact#booking">Request the free guide <ArrowUpRight size={17} /></Link></div>
        </div>
      </section>

      <section className="owner-clarity">
        <div className="owner-clarity-inner">
          <p className="owner-eyebrow">Your first step</p>
          <h2>You don’t need to<br /><em>have it all figured out.</em></h2>
          <p>If you’re mentally overloaded, exhausted, and stuck in your head, start with a free 20-minute clarity call.</p>
          <Link className="owner-button owner-button-gold" href="/contact#booking">Book your free 20-minute clarity call <ArrowUpRight size={17} /></Link>
        </div>
      </section>
    </>
  );
}

const fullStory = [
  "I grew up in country Queensland, the kind of place where the sun hits the dirt early, where everyone survives on hard work, loyalty, and grit.",
  "On paper, I had a “good childhood.” The kind you point to as an adult and say, “Yeah, I had it pretty good.” And I did.",
  "There was love. There was support. There was safety.",
  "But there were other things too—things I didn’t understand until much later. Things that carved themselves into me quietly.",
  "I learned early that emotions weren’t something you brought to the table.",
  "You didn’t break down. You didn’t explore your feelings. You didn’t question anything. You just… kept moving.",
  "We didn’t talk about heaviness. We didn’t sit in joy either. Life was about responsibility, not expression. Doing, not feeling.",
  "I grew up with strength around me, but not a lot of emotional language. People who loved deeply, but didn’t always know how to show it in the ways that reached the heart.",
  "As a kid, you don’t notice it. As a teenager, you ignore it. But as a man… it shows up in ways you can’t outrun.",
  "I carried those quiet scars into adulthood without ever realising they were scars.",
  "Beliefs. Patterns. Stories. The way I handled pressure. The way I hid pain. The way I kept myself together so tightly that eventually, there was no room left to breathe.",
  "On the outside, I became the man everyone admired. Reliable. Capable. Unshakeable.",
  "A young dad, a solid partner, a high-income earner in my early twenties. The guy who could handle anything.",
  "Inside, I was a storm waiting for the right crack in the armour.",
  "When my marriage collapsed, that crack became a split right down the centre of my world.",
  "The family law system, the silence of an empty home, the sudden loss of identity… it all collided at once.",
  "All the pain I’d buried for decades—childhood patterns, unspoken emotions, the pressure of “being the strong one”—came roaring to the surface.",
  "There were mornings I couldn’t get out of bed. Afternoons where motivation didn’t exist. Nights where I couldn’t tell if I was grieving my family, myself, or the version of me I’d been forced to abandon.",
  "That was the breaking point—not because life fell apart, but because everything I’d avoided finally caught up.",
];

export function AboutOwnerStory() {
  return (
    <section className="owner-full-story">
      <div className="owner-full-story-inner">
        <div className="owner-full-story-heading">
          <p className="owner-eyebrow owner-eyebrow-dark">The full story</p>
          <h2>Learning to<br /><em>rise again.</em></h2>
          <Image src={siteMedia.eventPortrait} alt="John England at an event" width={700} height={900} sizes="(max-width: 760px) 100vw, 32vw" />
          <p className="owner-image-caption">The journey is ongoing.</p>
        </div>
        <div className="owner-full-story-prose">
          {fullStory.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <blockquote>And here’s the truth I learned the hard way: You can only survive on silence and strength for so long before your body, your heart, and your spirit demand something more.</blockquote>
          <p>My rebuilding didn’t start with motivation. It didn’t start with a “new mindset.” It didn’t start with some breakthrough moment.</p>
          <p>It started with a whisper inside me — one that felt ancient, primal, undeniable:</p>
          <h3>“Get up.”</h3>
          <p>Not to fix everything. Not to become anything. Just to rise.</p>
          <p>From there, the journey wasn’t pretty. It was raw, slow, ego-crushing, and humbling. I had to unlearn decades of patterns. I had to face parts of myself I didn’t even know existed. I had to rebuild my identity, layer by layer, from the inside out.</p>
          <p>That journey changed me more than anything in my life. Not because it made me stronger, but because it made me real.</p>
        </div>
      </div>
    </section>
  );
}
