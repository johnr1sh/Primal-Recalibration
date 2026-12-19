import type { Metadata } from 'next';

const DEFAULT_SITE_URL = 'https://theprimalrecalibration.com.au';

function resolveSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  try {
    const parsed = new URL(configured);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.origin;
  } catch {
    // Keep metadata, canonical URLs and sitemaps on the verified production origin.
  }
  return DEFAULT_SITE_URL;
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = 'The Primal Recalibration';
export const SITE_DESCRIPTION =
  'Purposeful coaching conversations for men with John England. Explore coaching, upcoming events and reflections on purpose, responsibility and direction.';
export const SITE_LOGO_URL = 'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png';
export const SITE_SOCIAL_IMAGE_URL = 'https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg';
export const JOHN_ENGLAND_URL = 'https://theprimalrecalibration.com.au/about';
export const JOHN_ENGLAND_IMAGE_URL = 'https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg';

export function absoluteUrl(path = '/') {
  return new URL(path.startsWith('/') ? path : '/' + path, SITE_URL).toString();
}

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  image?: string;
  openGraphType?: 'website' | 'article';
  publishedTime?: string | null;
  modifiedTime?: string | null;
};

export function createPageMetadata({
  title,
  description,
  path,
  image = SITE_SOCIAL_IMAGE_URL,
  openGraphType = 'website',
  publishedTime,
  modifiedTime,
}: PageMetadataOptions): Metadata {
  const canonical = absoluteUrl(path);
  const socialImage = { url: image, alt: SITE_NAME };
  const openGraph = openGraphType === 'article'
    ? {
        type: 'article' as const,
        url: canonical,
        siteName: SITE_NAME,
        locale: 'en_AU',
        title,
        description,
        images: [socialImage],
        ...(publishedTime ? { publishedTime } : {}),
        ...(modifiedTime ? { modifiedTime } : {}),
      }
    : {
        type: 'website' as const,
        url: canonical,
        siteName: SITE_NAME,
        locale: 'en_AU',
        title,
        description,
        images: [socialImage],
      };

  return {
    title,
    description,
    alternates: { canonical },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export function createWebPageSchema({
  name,
  description,
  path,
  type = 'WebPage',
  mainEntity,
}: {
  name: string;
  description: string;
  path: string;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  mainEntity?: Record<string, unknown>;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': absoluteUrl(path) + '#webpage',
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: 'en-AU',
    isPartOf: { '@id': absoluteUrl('/#website') },
    about: { '@id': absoluteUrl('/#organization') },
    ...(mainEntity ? { mainEntity } : {}),
  };
}

export function createBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
