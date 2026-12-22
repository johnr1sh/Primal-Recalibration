import type { Metadata } from 'next';

const DEFAULT_SITE_URL = 'https://primal-recalibration.johnrish.site';

function resolveSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  try {
    const parsed = new URL(configured);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.origin;
  } catch {
    // Keep metadata and sitemap URLs on the configured demo origin.
  }
  return DEFAULT_SITE_URL;
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = 'Northline Coaching Studio';
export const SITE_DESCRIPTION =
  'A fictional coaching studio website demo exploring practical conversations about clarity, priorities and deliberate next steps.';
export const SITE_LOGO_URL = `${SITE_URL}/demo-mark.svg`;
export const SITE_SOCIAL_IMAGE_URL = `${SITE_URL}/demo-landscape.svg`;
export const SITE_COACH_URL = `${SITE_URL}/about`;
export const SITE_COACH_IMAGE_URL = `${SITE_URL}/demo-portrait.svg`;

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
        locale: 'en',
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
        locale: 'en',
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
    inLanguage: 'en',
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
