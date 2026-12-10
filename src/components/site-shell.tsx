'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, MessageCircle, X } from 'lucide-react';

const nav = [
  { href: '/about', label: 'About' },
  { href: '/coaching', label: 'Coaching' },
  { href: '/events', label: 'Events' },
  { href: '/specials', label: 'Offers' },
  { href: '/insights', label: 'Insights' },
];

function BrandMark() {
  return (
    <span className="brand-mark">
      <img src="https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png" alt="" />
    </span>
  );
}

function BrandLockup({ footer = false }: { footer?: boolean }) {
  return (
    <span className={footer ? 'brand-lockup footer-lockup' : 'brand-lockup'}>
      <BrandMark />
      <span className="brand-wordmark">
        <b>The Primal Recalibration</b>
        <small>Born of Fire. Forged in Purpose.</small>
      </span>
    </span>
  );
}

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    }
    function closeEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeEscape);
    };
  }, [open]);

  return (
    <header className="topbar">
      <Link className="brand" href="/" aria-label="The Primal Recalibration home" onClick={() => setOpen(false)}>
        <BrandLockup />
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {nav.map((item) => (
          <Link className={path === item.href || path.startsWith(item.href + '/') ? 'nav-active' : ''} href={item.href} key={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="top-actions">
        <Link className="button button-dark top-cta" href="/contact">Let’s talk <ArrowUpRight size={15} /></Link>
        <button ref={triggerRef} type="button" className="icon-button mobile-menu" onClick={() => setOpen(!open)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="mobile-navigation">
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
      {open && (
        <div className="mobile-nav" id="mobile-navigation" ref={menuRef}>
          {nav.map((item) => (
            <Link onClick={() => setOpen(false)} href={item.href} key={item.href}>{item.label}</Link>
          ))}
          <Link onClick={() => setOpen(false)} href="/contact">Let’s talk <ArrowUpRight size={15} /></Link>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-block">
          <Link className="brand footer-brand" href="/">
            <BrandLockup footer />
          </Link>
          <p>Coaching with John England in Queensland, Australia and online.</p>
        </div>
        <nav className="footer-links" aria-label="Explore">
          <span className="footer-label">Explore</span>
          <Link href="/about">About</Link>
          <Link href="/coaching">Coaching</Link>
          <Link href="/events">Events</Link>
          <Link href="/specials">Offers</Link>
          <Link href="/insights">Insights</Link>
        </nav>
        <nav className="footer-links" aria-label="Contact">
          <span className="footer-label">Get in touch</span>
          <Link href="/contact">Contact John</Link>
          <Link href="/privacy">Privacy</Link>
          <a href="https://calendly.com/admin-theprimalrecalibration/30min" target="_blank" rel="noreferrer">Book a conversation</a>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} The Primal Recalibration</span>
        <span>Queensland, Australia</span>
      </div>
    </footer>
  );
}
