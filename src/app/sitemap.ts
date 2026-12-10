import type { MetadataRoute } from 'next';
import { getEntries } from '@/lib/content';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base=process.env.NEXT_PUBLIC_SITE_URL||'https://theprimalrecalibration.com.au';
 const paths=['','about','coaching','events','specials','insights','contact','privacy'];
 const fixed=paths.map(path=>({url:path?base+'/'+path:base,lastModified:new Date(),changeFrequency:'weekly' as const,priority:path===''?1:0.7}));
 const [events,specials,articles]=await Promise.all([getEntries('event',500),getEntries('special',500),getEntries('article',500)]);
 const dynamic=[
  ...events.map(entry=>({url:base+'/events/'+entry.slug,lastModified:new Date(entry.updated_at),changeFrequency:'monthly' as const,priority:0.6})),
  ...specials.map(entry=>({url:base+'/specials/'+entry.slug,lastModified:new Date(entry.updated_at),changeFrequency:'monthly' as const,priority:0.6})),
  ...articles.map(entry=>({url:base+'/insights/'+entry.slug,lastModified:new Date(entry.updated_at),changeFrequency:'monthly' as const,priority:0.6}))
 ];
 return [...fixed,...dynamic];
}
