'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, X } from 'lucide-react';

const nav = [
  { href: '/about', label: 'About John' },
  { href: '/coaching', label: 'Coaching' },
  { href: '/events', label: 'Events' },
  { href: '/specials', label: 'Offers' },
  { href: '/insights', label: 'Insights' },
  { href: '/contact', label: 'Contact' },
];

function BrandLockup({ footer = false }: { footer?: boolean }) {
  return (
    <span className={footer ? 'brand-lockup footer-lockup' : 'brand-lockup'}>
      <span className="brand-mark"><img src="https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png" alt="" /></span>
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
  const [mounted, setMounted] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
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
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeEscape);
    };
  }, [open]);

  useEffect(() => { setOpen(false); }, [path]);

  return (
    <header className="topbar">
      <div className="brand-area">
        <Link className="brand" href="/" aria-label="The Primal Recalibration home">
          <BrandLockup />
        </Link>
      </div>
      <div className="header-middle">
        <strong>Coaching with John England</strong>
        <span />
        <p>Queensland, Australia · Online sessions available</p>
      </div>
      <button
        ref={triggerRef}
        type="button"
        className="header-menu-button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={open}
        aria-controls="primal-navigation"
        aria-haspopup="dialog"
      >
        <span>{open ? 'CLOSE' : 'MENU'}</span>
        {open ? <X size={25} strokeWidth={1.5} /> : <span className="menu-lines" aria-hidden="true"><i /><i /><i /></span>}
      </button>

      {mounted && open && createPortal(
        <div className="menu-backdrop" onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
        <div className="menu-panel" id="primal-navigation" ref={menuRef} role="dialog" aria-modal="true" aria-label="Main navigation">
          <div className="menu-panel-head">
            <Link className="brand" href="/" onClick={() => setOpen(false)}><BrandLockup /></Link>
            <button className="menu-close" type="button" onClick={() => setOpen(false)}><span>Close</span><X size={21} /></button>
          </div>
          <div className="menu-panel-content">
            <nav className="menu-list" aria-label="Main navigation">
              {nav.map((item, index) => (
                <Link href={item.href} key={item.href} onClick={() => setOpen(false)} aria-current={path === item.href ? 'page' : undefined}>
                  <span>{item.label}</span><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                </Link>
              ))}
            </nav>
            <aside className="menu-aside">
              <div className="menu-aside-block"><small>BASED IN</small><p>Queensland, Australia</p></div>
              <div className="menu-aside-block"><small>SESSIONS</small><p>Online coaching across Australia.</p></div>
              <div className="menu-aside-block"><small>START HERE</small><p>Have a question or want to talk through your next step?</p></div>
              <div className="menu-booking">
                <a href="https://calendly.com/admin-theprimalrecalibration/30min" target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
                  Book a conversation <ArrowUpRight size={16} />
                </a>
              </div>
            </aside>
          </div>
        </div>
        </div>,
        document.body
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-block">
          <Link className="brand footer-brand" href="/"><BrandLockup footer /></Link>
          <p>Coaching with John England in Queensland, Australia and online. Born of Fire. Forged in Purpose.</p>
        </div>
        <nav className="footer-links" aria-label="Explore">
          <span className="footer-label">Explore</span>
          <Link href="/about">About John</Link>
          <Link href="/coaching">Coaching</Link>
          <Link href="/events">Events</Link>
          <Link href="/specials">Offers</Link>
          <Link href="/insights">Insights</Link>
        </nav>
        <nav className="footer-links" aria-label="Contact">
          <span className="footer-label">Get in touch</span>
          <Link href="/contact">Contact John</Link>
          <Link href="/privacy">Privacy</Link>
          <a href="https://calendly.com/admin-theprimalrecalibration/30min" target="_blank" rel="noreferrer">Book a conversation <ArrowUpRight size={13} /></a>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} The Primal Recalibration</span>
        <span>Queensland, Australia</span>
      </div>
    </footer>
  );
}
