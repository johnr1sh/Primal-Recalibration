import type { Metadata, Viewport } from 'next';
import { SiteHeader, SiteFooter } from '@/components/site-shell';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://theprimalrecalibration.com.au';
const brandTitle = 'The Primal Recalibration | Born of Fire. Forged in Purpose.';
const brandDescription = 'Purposeful coaching conversations with John England for men ready to get clear about what matters and how they want to move forward.';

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
    images: [{
      url: 'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png',
      width: 800,
      height: 800,
      alt: 'The Primal Recalibration lion crest',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Primal Recalibration',
    description: 'Born of Fire. Forged in Purpose.',
    images: ['https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png'],
  },
  icons: {
    icon: [{ url: 'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png' }],
    apple: [{ url: 'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png' }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#082c30',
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
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
