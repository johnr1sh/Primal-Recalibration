import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { isOptimizableSiteImage, localizeSiteImage } from "@/lib/image-urls";
import { ArrowDownToLine, ArrowLeft, ArrowUpRight, CalendarDays, Clock3, MapPin } from "lucide-react";
import { getEntry, formatDate, EntryType } from "@/lib/content";
import { ArticleActions } from "@/components/article-actions";

const types:Record<string,EntryType>={events:"event",specials:"special",insights:"article"};
type Props={params:Promise<{section:string;slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {section,slug}=await params;const type=types[section];if(!type)return {};
  const entry=await getEntry(type,slug);if(!entry)return {title:"Page not found"};
  const title=entry.seo_title||entry.title;const description=entry.seo_description||entry.summary||entry.title;
  return {title,description,alternates:{canonical:"/"+section+"/"+slug},openGraph:{
    type:"article",title,description,images:entry.image_url?[entry.image_url]:[],
    ...(entry.published_at?{publishedTime:entry.published_at}:{}),...(entry.updated_at?{modifiedTime:entry.updated_at}:{})
  }};
}
export default async function EntryDetail({params}:Props){
  const {section,slug}=await params;const type=types[section];if(!type)notFound();
  const entry=await getEntry(type,slug);if(!entry)notFound();
  const paragraphs=(entry.body||"").split("\n").filter(Boolean);
  const wordCount=(entry.body||"").trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes=Math.max(1,Math.ceil(wordCount/220));
  const detailImage=localizeSiteImage(entry.image_url,"/7abb7f7039c399a096d02814d36706be.jpg");
  const sectionName=section==="specials"?"Offers":section.charAt(0).toUpperCase()+section.slice(1);
  return <main className="detail-page">
    <nav className="detail-top" aria-label="Breadcrumb"><Link href={"/"+section} className="back-link"><ArrowLeft size={15}/> Back to {sectionName}</Link></nav>
    <article className="detail-article">
      <h1>{entry.title}</h1>{entry.summary&&<p className="detail-summary">{entry.summary}</p>}
      {type==="article"&&<><div className="article-meta"><span><CalendarDays size={14}/>{entry.published_at?formatDate(entry.published_at):"Insight"}</span><span><Clock3 size={14}/>{readingMinutes} min read</span></div><ArticleActions title={entry.title}/></>}
      {entry.image_url&&(isOptimizableSiteImage(detailImage)?<Image className="detail-cover" src={detailImage} alt={entry.title} width={1600} height={1000} sizes="(max-width: 768px) 100vw, 1000px" loading="lazy"/>:<img className="detail-cover" src={detailImage} alt={entry.title} loading="lazy" decoding="async"/>)}
      {type==="event"&&<div className="detail-facts"><span><CalendarDays size={15}/>{formatDate(entry.starts_at,{weekday:"long",hour:"numeric",minute:"2-digit"})}</span>{entry.location&&<span><MapPin size={15}/>{entry.location}</span>}</div>}
      <div className="detail-prose">{paragraphs.map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div>
      {entry.pdf_url&&<a className="reference-button reference-button-dark detail-pdf-link" href={entry.pdf_url} target="_blank" rel="noreferrer"><ArrowDownToLine size={16}/>{entry.pdf_name?"Open "+entry.pdf_name:"Download PDF"}</a>}
      {entry.cta_url&&<a className="reference-button reference-button-dark" href={entry.cta_url}>{entry.cta_label||"Find out more"} <ArrowUpRight size={16}/></a>}
    </article>
  </main>;
}
