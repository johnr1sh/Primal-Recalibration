import {
  absoluteUrl,
  SITE_COACH_IMAGE_URL,
  SITE_DESCRIPTION,
  SITE_LOGO_URL,
  SITE_NAME,
  SITE_URL,
} from '@/lib/seo';

export function JsonLd({ data }: { data: unknown }) {
  const json = (JSON.stringify(data) ?? '{}')
    .replace(/</g, '\\u003c')
    .replace(/\\u2028/g, '\\u2028')
    .replace(/\\u2029/g, '\\u2029');

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export function SiteStructuredData() {
  const organizationId = absoluteUrl('/#organization');
  const personId = absoluteUrl('/#demo-coach');

  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': organizationId,
            name: SITE_NAME,
            url: SITE_URL,
            description: SITE_DESCRIPTION,
            logo: { '@type': 'ImageObject', url: SITE_LOGO_URL },
            founder: { '@id': personId },
          },
          {
            '@type': 'Person',
            '@id': personId,
            name: 'Alex Morgan',
            description: 'Fictional coach profile used for this website demonstration.',
            jobTitle: 'Coach',
            url: absoluteUrl('/about'),
            image: SITE_COACH_IMAGE_URL,
            worksFor: { '@id': organizationId },
            knowsAbout: ['Personal direction', 'Priorities', 'Reflection', 'Deliberate action'],
          },
          {
            '@type': 'WebSite',
            '@id': absoluteUrl('/#website'),
            name: SITE_NAME,
            url: SITE_URL,
            description: SITE_DESCRIPTION,
            inLanguage: 'en',
            publisher: { '@id': organizationId },
          },
        ],
      }}
    />
  );
}
