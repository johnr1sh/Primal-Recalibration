'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const navigation = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About John' },
  { href: '/coaching', label: 'Coaching' },
  { href: '/events', label: 'Events' },
  { href: '/specials', label: 'Offers' },
  { href: '/insights', label: 'Insights' },
  { href: '/contact', label: 'Contact' },
];

const crest = 'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png';

function Brand() {
  return (
    <span className="reference-brand">
      <span className="reference-brand-mark"><img src={crest} alt="" /></span>
      <span className="reference-brand-type">
        <b>THE PRIMAL RECALIBRATION</b>
        <small>BORN OF FIRE. FORGED IN PURPOSE.</small>
      </span>
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <header className="reference-nav">
      <Link className="reference-brand-link" href="/" aria-label="The Primal Recalibration home">
        <Brand />
      </Link>
      <button
        className="reference-menu-toggle"
        type="button"
        ref={toggleRef}
        aria-expanded={open}
        aria-controls="reference-site-menu"
        aria-label={open ? 'Close site menu' : 'Open site menu'}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{open ? 'CLOSE' : 'MENU'}</span>
        {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
      </button>

      {open && (
        <div className="reference-menu-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}>
          <div className="reference-menu" id="reference-site-menu" role="dialog" aria-modal="true" aria-label="Site navigation">
            <div className="reference-menu-top">
              <span className="reference-menu-label">EXPLORE THE SITE</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu"><X size={21} /></button>
            </div>
            <nav aria-label="Main navigation">
              {navigation.map((item, index) => (
                <Link
                  href={item.href}
                  key={item.href}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span>{item.label}</span><small>{String(index + 1).padStart(2, '0')}</small>
                </Link>
              ))}
            </nav>
            <Link className="reference-menu-cta" href="/contact#booking" onClick={() => setOpen(false)}>
              Start a conversation <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="reference-footer">
      <div className="reference-footer-main">
        <div className="reference-footer-brand">
          <Link href="/" aria-label="The Primal Recalibration home"><Brand /></Link>
          <p>Purposeful conversations about direction, responsibility and the choices that shape everyday life.</p>
          <Link className="reference-footer-cta" href="/contact#booking">Start with a conversation <ArrowUpRight size={15} /></Link>
        </div>
        <nav className="reference-footer-links" aria-label="Explore">
          <span>EXPLORE</span>
          {navigation.slice(1, 6).map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}
        </nav>
        <nav className="reference-footer-links" aria-label="Contact">
          <span>GET IN TOUCH</span>
          <Link href="/contact">Contact John</Link>
          <Link href="/contact#booking">Request a conversation</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </div>
      <div className="reference-footer-bottom">
        <span>© {new Date().getFullYear()} THE PRIMAL RECALIBRATION</span>
        <span>QUEENSLAND · AUSTRALIA</span>
        <a href="#top" onClick={(event) => {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }}>Back to the beginning ↑</a>
      </div>
    </footer>
  );
}
