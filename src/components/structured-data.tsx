import {
  absoluteUrl,
  JOHN_ENGLAND_IMAGE_URL,
  SITE_DESCRIPTION,
  SITE_LOGO_URL,
  SITE_NAME,
  SITE_URL,
} from '@/lib/seo';

export function JsonLd({ data }: { data: unknown }) {
  const json = (JSON.stringify(data) ?? '{}')
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export function SiteStructuredData() {
  const organizationId = absoluteUrl('/#organization');
  const personId = absoluteUrl('/#john-england');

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
            logo: {
              '@type': 'ImageObject',
              url: SITE_LOGO_URL,
            },
            areaServed: [
              { '@type': 'AdministrativeArea', name: 'Queensland' },
              { '@type': 'Country', name: 'Australia' },
            ],
            founder: { '@id': personId },
          },
          {
            '@type': 'Person',
            '@id': personId,
            name: 'John England',
            jobTitle: 'Coach',
            url: absoluteUrl('/about'),
            image: JOHN_ENGLAND_IMAGE_URL,
            worksFor: { '@id': organizationId },
            knowsAbout: [
              'Purpose and personal direction',
              'Responsibility',
              'Self-reflection',
              'Personal leadership',
              'Deliberate action',
            ],
          },
          {
            '@type': 'WebSite',
            '@id': absoluteUrl('/#website'),
            name: SITE_NAME,
            url: SITE_URL,
            description: SITE_DESCRIPTION,
            inLanguage: 'en-AU',
            publisher: { '@id': organizationId },
          },
        ],
      }}
    />
  );
}
