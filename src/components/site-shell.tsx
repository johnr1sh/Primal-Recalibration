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

const crest = 'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png';

function BrandLockup({ footer = false }: { footer?: boolean }) {
  return (
    <span className={footer ? 'brand-lockup footer-lockup' : 'brand-lockup'}>
      <span className="brand-mark"><img src={crest} alt="" /></span>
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
  const active = (href: string) => path === href || path.startsWith(href + '/');

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function closeEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    function closeOutside(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    }

    document.addEventListener('keydown', closeEscape);
    document.addEventListener('pointerdown', closeOutside);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeEscape);
      document.removeEventListener('pointerdown', closeOutside);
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

      <nav className="header-nav" aria-label="Main navigation">
        {nav.slice(0, 5).map((item) => (
          <Link href={item.href} key={item.href} aria-current={active(item.href) ? 'page' : undefined}>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="header-actions">
        <Link className="header-cta" href="/contact#booking">
          Explore your path <ArrowUpRight size={15} />
        </Link>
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
          {open ? <X size={22} strokeWidth={1.5} /> : <span className="menu-lines" aria-hidden="true"><i /><i /></span>}
        </button>
      </div>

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
                  <Link href={item.href} key={item.href} onClick={() => setOpen(false)} aria-current={active(item.href) ? 'page' : undefined}>
                    <span>{item.label}</span><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  </Link>
                ))}
              </nav>
              <aside className="menu-aside">
                <div className="menu-aside-block"><small>BASED IN</small><p>Queensland, Australia</p></div>
                <div className="menu-aside-block"><small>SESSIONS</small><p>Online conversations available across Australia.</p></div>
                <div className="menu-aside-block"><small>START HERE</small><p>You do not need a polished plan to begin. Start with what is happening now.</p></div>
                <div className="menu-booking">
                  <Link href="/contact#booking" onClick={() => setOpen(false)}>
                    Book a conversation <ArrowUpRight size={16} />
                  </Link>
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
          <p>Purposeful coaching conversations with John England in Queensland, Australia and online.</p>
          <Link className="footer-booking" href="/contact#booking">Begin with a conversation <ArrowUpRight size={15} /></Link>
        </div>
        <nav className="footer-links" aria-label="Explore">
          <span className="footer-label">Explore</span>
          <Link href="/about">About John</Link>
          <Link href="/coaching">Coaching</Link>
          <Link href="/events">Events</Link>
          <Link href="/specials">Offers</Link>
          <Link href="/insights">Insights</Link>
        </nav>
        <nav className="footer-links" aria-label="Get in touch">
          <span className="footer-label">Get in touch</span>
          <Link href="/contact">Contact John</Link>
          <Link href="/contact#booking">Request a conversation</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} The Primal Recalibration</span>
        <span>Queensland, Australia</span>
        <a href="#top" onClick={(event) => {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }}>Back to the beginning ↑</a>
      </div>
    </footer>
  );
}
