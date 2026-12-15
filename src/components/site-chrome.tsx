'use client';

import { usePathname } from 'next/navigation';
import { SiteFooter, SiteHeader } from '@/components/site-shell';

export function PublicSiteHeader() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;
  return <SiteHeader />;
}

export function PublicSiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;
  return <SiteFooter />;
}
