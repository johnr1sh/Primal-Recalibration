import type { MetadataRoute } from 'next';
import { getEntries } from '@/lib/content';
import { absoluteUrl } from '@/lib/seo';

const staticPaths = [
  '/',
  '/about',
  '/coaching',
  '/events',
  '/specials',
  '/insights',
  '/contact',
  '/privacy',
];

function contentUrl(path: string, slug: string, updatedAt: string): MetadataRoute.Sitemap[number] {
  const parsed = new Date(updatedAt);
  const lastModified = Number.isNaN(parsed.getTime()) ? undefined : parsed;
  return {
    url: absoluteUrl(path + '/' + slug),
    ...(lastModified ? { lastModified } : {}),
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, specials, articles] = await Promise.all([
    getEntries('event', 500),
    getEntries('special', 500),
    getEntries('article', 500),
  ]);

  const staticUrls: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: absoluteUrl(path),
  }));

  const contentUrls: MetadataRoute.Sitemap = [
    ...events.map((entry) => contentUrl('/events', entry.slug, entry.updated_at)),
    ...specials.map((entry) => contentUrl('/specials', entry.slug, entry.updated_at)),
    ...articles.map((entry) => contentUrl('/insights', entry.slug, entry.updated_at)),
  ];

  // Only canonical, published public URLs belong in the sitemap.
  const uniqueUrls = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const item of [...staticUrls, ...contentUrls]) uniqueUrls.set(item.url, item);
  return [...uniqueUrls.values()];
}
