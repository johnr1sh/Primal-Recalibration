"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const links = [
  { href:'/about', label:'About' }, { href:'/coaching', label:'Coaching' },
  { href:'/events', label:'Events' }, { href:'/specials', label:'Specials' },
  { href:'/insights', label:'Insights' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <Link href="/" className="brand" aria-label="The Primal Recalibration home" onClick={() => setOpen(false)}>
      <span className="brand-symbol">PR</span><span className="brand-name">THE PRIMAL <b>RECALIBRATION</b></span>
    </Link>
    <nav className="desktop-nav" aria-label="Main navigation">
      {links.map(link => <Link key={link.href} href={link.href} className={pathname.startsWith(link.href) ? 'nav-active' : ''}>{link.label}</Link>)}
    </nav>
    <Link className="header-cta" href="/contact">Start a conversation <ArrowUpRight size={15}/></Link>
    <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X size={22}/> : <Menu size={22}/>}</button>
    {open && <nav className="mobile-nav" aria-label="Mobile navigation">
      {links.map(link => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}
      <Link href="/contact" onClick={() => setOpen(false)}>Start a conversation <ArrowUpRight size={15}/></Link>
    </nav>}
  </header>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-main">
      <div><Link href="/" className="brand footer-brand"><span className="brand-symbol">PR</span><span className="brand-name">THE PRIMAL <b>RECALIBRATION</b></span></Link><p className="footer-thought">Purpose is not found in the noise.<br/>It is built in the choices you make.</p></div>
      <div className="footer-column"><span className="footer-label">EXPLORE</span><Link href="/about">About</Link><Link href="/coaching">Coaching</Link><Link href="/events">Events</Link><Link href="/specials">Specials</Link><Link href="/insights">Insights</Link></div>
      <div className="footer-column"><span className="footer-label">CONNECT</span><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/admin">Admin</Link></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} The Primal Recalibration</span><span>Purpose · Presence · Responsibility</span></div>
  </footer>;
}
