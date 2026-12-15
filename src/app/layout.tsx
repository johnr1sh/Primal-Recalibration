import type { Metadata, Viewport } from 'next';
import { PublicSiteFooter, PublicSiteHeader } from '@/components/site-chrome';
import { DeferredEnhancements } from '@/components/deferred-enhancements';
import { CookieAnalytics } from '@/components/cookie-analytics';
import './globals.css';
import './reference-ui.css';
import './chatbot.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://theprimalrecalibration.com.au';
const brandTitle = 'The Primal Recalibration | Born of Fire. Forged in Purpose.';
const brandDescription = 'Purposeful coaching conversations with John England for men ready to get clear about what matters and how they want to move forward.';
const crest = 'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: brandTitle, template: '%s | The Primal Recalibration' },
  description: brandDescription,
  applicationName: 'The Primal Recalibration',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'The Primal Recalibration',
    title: brandTitle,
    description: brandDescription,
    images: [{ url: crest, width: 800, height: 800, alt: 'The Primal Recalibration lion crest' }],
  },
  twitter: { card: 'summary_large_image', title: 'The Primal Recalibration', description: 'Born of Fire. Forged in Purpose.', images: [crest] },
  icons: { icon: [{ url: crest }], apple: [{ url: crest }] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#102536',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'The Primal Recalibration',
    url: siteUrl,
    description: brandDescription,
  };
  return (
    <html lang="en-AU">
      <body id="top">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <PublicSiteHeader />
        <div id="main-content" tabIndex={-1}>{children}</div>
        <PublicSiteFooter />
        <DeferredEnhancements />
        <CookieAnalytics />
      </body>
    </html>
  );
}
