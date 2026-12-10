import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { getEntry, formatDate, EntryType } from '@/lib/content';

const types:Record<string,EntryType>={events:'event',specials:'special',insights:'article'};
type Props={params:Promise<{section:string;slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {section,slug}=await params;const type=types[section];if(!type)return {};
 const entry=await getEntry(type,slug);if(!entry)return {title:'Page not found'};
 const description=entry.seo_description||entry.summary||entry.title;
 return {title:entry.seo_title||entry.title,description,openGraph:{title:entry.seo_title||entry.title,description,images:entry.image_url?[entry.image_url]:[]}};
}
export default async function EntryDetail({params}:Props){
 const {section,slug}=await params;const type=types[section];if(!type)notFound();
 const entry=await getEntry(type,slug);if(!entry)notFound();
 return <main className="detail-page"><div className="detail-top"><Link href={'/'+section} className="back-link"><ArrowLeft size={15}/> Back to {section}</Link><span className="eyebrow">{type==='event'?'EVENT / EXPERIENCE':type==='special'?'CURRENT OPPORTUNITY':'INSIGHTS'}</span></div>
 <article className="detail-article"><h1>{entry.title}</h1>{entry.summary&&<p className="detail-summary">{entry.summary}</p>}
 {entry.image_url&&<img className="detail-cover" src={entry.image_url} alt={entry.title}/>}
 {type==='event'&&<div className="detail-facts"><span><CalendarDays size={15}/> {formatDate(entry.starts_at,{weekday:'long',hour:'numeric',minute:'2-digit'})}</span>{entry.location&&<span><MapPin size={15}/> {entry.location}</span>}</div>}
 <div className="detail-prose">{(entry.body||'').split('\n').filter(Boolean).map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div>
 {entry.cta_url&&<a className="button button-dark" href={entry.cta_url}>{entry.cta_label||'Find out more'} <ArrowUpRight size={16}/></a>}</article></main>;
}
