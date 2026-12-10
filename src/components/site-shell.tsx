'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight, BookOpenText, CalendarDays, Compass, Menu, MessageCircle,
  Tag, UserRound, X,
} from 'lucide-react';

const nav = [
  { href:'/about', label:'About', icon:UserRound },
  { href:'/coaching', label:'Coaching', icon:Compass },
  { href:'/events', label:'Events', icon:CalendarDays },
  { href:'/specials', label:'Specials', icon:Tag },
  { href:'/insights', label:'Insights', icon:BookOpenText },
];

function BrandMark(){
  return <span className="brand-mark" aria-hidden="true">
    <svg viewBox="0 0 40 40" fill="none">
      <rect x=".5" y=".5" width="39" height="39" rx="11.5" fill="#1C4A3B"/>
      <circle cx="20" cy="20" r="10.2" stroke="#D9F36A" strokeWidth="1.7"/>
      <path d="M20 7.8v4.3M20 27.9v4.3M7.8 20h4.3M27.9 20h4.3" stroke="#D9F36A" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="m17 23 3-11 3 11-3-2.1L17 23Z" fill="#D9F36A"/>
      <circle cx="20" cy="20" r="2" fill="#1C4A3B" stroke="#D9F36A" strokeWidth="1.2"/>
    </svg>
  </span>;
}

export function SiteHeader(){
  const path=usePathname();
  const [open,setOpen]=useState(false);
  const menuRef=useRef<HTMLDivElement>(null);
  const triggerRef=useRef<HTMLButtonElement>(null);

  useEffect(()=>{
    if(!open)return;
    function closeOutside(event:PointerEvent){
      const target=event.target;
      if(!(target instanceof Node))return;
      if(menuRef.current?.contains(target)||triggerRef.current?.contains(target))return;
      setOpen(false);
    }
    function closeEscape(event:KeyboardEvent){
      if(event.key==='Escape'){setOpen(false);triggerRef.current?.focus();}
    }
    document.addEventListener('pointerdown',closeOutside);
    document.addEventListener('keydown',closeEscape);
    return ()=>{
      document.removeEventListener('pointerdown',closeOutside);
      document.removeEventListener('keydown',closeEscape);
    };
  },[open]);

  return <header className="topbar">
    <Link className="brand" href="/" aria-label="The Primal Recalibration home" onClick={()=>setOpen(false)}>
      <BrandMark/>
      <span className="brand-wordmark"><b>PRIMAL</b><small>RECALIBRATION</small></span>
    </Link>
    <nav className="desktop-nav" aria-label="Main navigation">
      {nav.map(item=><Link className={path.startsWith(item.href)?'nav-active':''} href={item.href} key={item.href}>
        <item.icon size={15} strokeWidth={1.8}/>{item.label}
      </Link>)}
    </nav>
    <div className="top-actions">
      <Link className="button button-dark top-cta" href="/contact"><MessageCircle size={15}/> Start a conversation</Link>
      <button ref={triggerRef} type="button" className="icon-button mobile-menu" onClick={()=>setOpen(!open)} aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="mobile-navigation">
        {open?<X size={21}/>:<Menu size={21}/>}
      </button>
    </div>
    {open&&<div className="mobile-nav" id="mobile-navigation" ref={menuRef}>
      {nav.map(item=><Link onClick={()=>setOpen(false)} href={item.href} key={item.href}><item.icon size={17}/>{item.label}</Link>)}
      <Link onClick={()=>setOpen(false)} href="/contact"><MessageCircle size={17}/>Start a conversation</Link>
    </div>}
  </header>;
}

export function SiteFooter(){
  return <footer className="site-footer">
    <div className="footer-inner">
      <div className="footer-brand-block">
        <Link className="brand footer-brand" href="/"><BrandMark/><span className="brand-wordmark"><b>PRIMAL</b><small>RECALIBRATION</small></span></Link>
        <p>Men’s purpose and masculine leadership.<br/>Make space for a more intentional way forward.</p>
      </div>
      <div className="footer-links">
        <span className="footer-label">EXPLORE</span>
        <Link href="/about">About</Link><Link href="/coaching">Coaching</Link><Link href="/events">Events</Link><Link href="/specials">Specials</Link><Link href="/insights">Insights</Link>
      </div>
      <div className="footer-links">
        <span className="footer-label">CONNECT</span>
        <Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link>
      </div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} The Primal Recalibration</span><span>Purpose · Presence · Direction</span></div>
  </footer>;
}
