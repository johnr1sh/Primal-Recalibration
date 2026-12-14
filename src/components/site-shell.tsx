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
];

const crest = 'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png';

function Brand() {
  return (
    <span className="reference-brand">
      <span className="reference-brand-mark"><img src={crest} alt="" /></span>
      <span className="reference-brand-type">
        <b>The Primal Recalibration</b>
        <small>Born of Fire. Forged in Purpose.</small>
      </span>
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (event.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node &&
          !panelRef.current?.contains(event.target) &&
          !toggleRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    window.requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('a')?.focus());
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  useEffect(() => { setOpen(false); }, [pathname]);

  const active = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(href + '/'));

  return (
    <header className="reference-nav">
      <Link className="reference-brand-link" href="/" aria-label="The Primal Recalibration home">
        <Brand />
      </Link>

      <nav className="reference-desktop-nav" aria-label="Main navigation">
        {navigation.map((item) => (
          <Link href={item.href} key={item.href} aria-current={active(item.href) ? 'page' : undefined}>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="reference-nav-actions">
        <Link className="reference-nav-cta" href="/contact#booking">
          Start a conversation <ArrowUpRight size={15} />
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
          <span>{open ? 'Close' : 'Menu'}</span>
          {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>
      </div>

      {open && (
        <div className="reference-menu-backdrop">
          <div className="reference-menu" id="reference-site-menu" ref={panelRef} role="dialog" aria-modal="true" aria-label="Site navigation">
            <div className="reference-menu-top">
              <Brand />
              <button type="button" onClick={() => { setOpen(false); toggleRef.current?.focus(); }} aria-label="Close menu">
                <X size={21} />
              </button>
            </div>
            <nav aria-label="Main navigation">
              <Link href="/" aria-current={pathname === '/' ? 'page' : undefined} onClick={() => setOpen(false)}>
                <span>Home</span><small>01</small>
              </Link>
              {navigation.slice(1).map((item, index) => (
                <Link href={item.href} key={item.href} aria-current={active(item.href) ? 'page' : undefined} onClick={() => setOpen(false)}>
                  <span>{item.label}</span><small>{String(index + 2).padStart(2, '0')}</small>
                </Link>
              ))}
              <Link href="/contact" aria-current={active('/contact') ? 'page' : undefined} onClick={() => setOpen(false)}>
                <span>Contact</span><small>07</small>
              </Link>
            </nav>
            <Link className="reference-menu-cta" href="/contact#booking" onClick={() => setOpen(false)}>
              Request a conversation <ArrowUpRight size={17} />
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
          <p>Purposeful coaching conversations with John England in Queensland, Australia and online.</p>
          <Link className="reference-footer-cta" href="/contact#booking">Begin with a conversation <ArrowUpRight size={15} /></Link>
        </div>
        <nav className="reference-footer-links" aria-label="Explore">
          <span>Explore</span>
          {navigation.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}
        </nav>
        <nav className="reference-footer-links" aria-label="Get in touch">
          <span>Get in touch</span>
          <Link href="/contact">Contact John</Link>
          <Link href="/contact#booking">Request a conversation</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </div>
      <div className="reference-footer-bottom">
        <span>© {new Date().getFullYear()} The Primal Recalibration</span>
        <span>Queensland · Australia</span>
        <a href="#plf-top" onClick={(event) => {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }}>Back to the beginning ↑</a>
      </div>
    </footer>
  );
}
