import type { Metadata, Viewport } from 'next';
import { SiteHeader, SiteFooter } from '@/components/site-shell';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://theprimalrecalibration.com.au';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default:'The Primal Recalibration | Men’s Purpose & Masculine Leadership', template:'%s | The Primal Recalibration' },
  description:'The Primal Recalibration supports men to reconnect with purpose, lead themselves with intention and create a more grounded way forward.',
  applicationName:'The Primal Recalibration',
  alternates:{ canonical:'/' },
  openGraph:{ type:'website', url:siteUrl, siteName:'The Primal Recalibration', title:'The Primal Recalibration | Men’s Purpose & Masculine Leadership', description:'Reconnect with purpose. Lead with intention. Move forward with clarity.' },
  twitter:{ card:'summary_large_image', title:'The Primal Recalibration', description:'Men’s purpose and masculine leadership coaching.' },
  robots:{ index:true, follow:true },
};
export const viewport: Viewport = { width:'device-width', initialScale:1, themeColor:'#202923' };

export default function RootLayout({ children }: Readonly<{children:React.ReactNode}>) {
  const schema = { '@context':'https://schema.org', '@type':'Organization', name:'The Primal Recalibration', url:siteUrl, description:'Men’s purpose and masculine leadership coaching.' };
  return <html lang="en-AU"><body>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
    <SiteHeader/>{children}<SiteFooter/>
  </body></html>;
}
