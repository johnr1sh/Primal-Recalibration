import type { Metadata, Viewport } from 'next';
import { PublicSiteFooter, PublicSiteHeader } from '@/components/site-chrome';
import { DeferredEnhancements } from '@/components/deferred-enhancements';
import { CookieAnalytics } from '@/components/cookie-analytics';
import { SiteStructuredData } from '@/components/structured-data';
import { SITE_DESCRIPTION, SITE_LOGO_URL, SITE_NAME, SITE_URL } from '@/lib/seo';
import './globals.css';
import './reference-ui.css';
import './chatbot.css';

const brandTitle = 'Coaching Conversations for Men | John England';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: '%s | ' + SITE_NAME },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : {}),
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } }
      : {}),
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: 'en_AU',
    title: brandTitle,
    description: SITE_DESCRIPTION,
    images: [{ url: SITE_LOGO_URL, width: 800, height: 800, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title: brandTitle,
    description: SITE_DESCRIPTION,
    images: [SITE_LOGO_URL],
  },
  icons: {
    icon: [{ url: SITE_LOGO_URL }],
    apple: [{ url: SITE_LOGO_URL }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#102536',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU">
      <body id="top">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <SiteStructuredData />
        <PublicSiteHeader />
        <div id="main-content" tabIndex={-1}>{children}</div>
        <PublicSiteFooter />
        <DeferredEnhancements />
        <CookieAnalytics />
      </body>
    </html>
  );
}
