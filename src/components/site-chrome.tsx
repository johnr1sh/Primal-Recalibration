'use client';

import { usePathname } from 'next/navigation';
import { SiteFooter, SiteHeader } from '@/components/site-shell';

/**
 * Public-site chrome must never appear inside the owner workspace.
 * Keep this route-aware because the root layout is shared by every page.
 */
export function SiteChrome() {
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) return null;

  return (
    <>
      <SiteHeader />
      <SiteFooter />
    </>
  );
}
