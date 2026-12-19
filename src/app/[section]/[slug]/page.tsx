import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { isOptimizableSiteImage } from "@/lib/image-urls";
import { ArrowDownToLine, ArrowLeft, ArrowUpRight, CalendarDays, Clock3, MapPin } from "lucide-react";
import { getEntry, formatDate, EntryType } from "@/lib/content";
import { ArticleActions } from "@/components/article-actions";
import { cleanDisplayText } from "@/lib/input";
import { JsonLd } from "@/components/structured-data";
import { absoluteUrl, createBreadcrumbSchema, createPageMetadata, createWebPageSchema } from "@/lib/seo";

const types:Record<string,EntryType>={events:"event",specials:"special",insights:"article"};
type Props={params:Promise<{section:string;slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {section,slug}=await params;
  const type=types[section];
  if(!type)return {robots:{index:false,follow:true}};
  const entry=await getEntry(type,slug);
  if(!entry)return {title:"Page not found",robots:{index:false,follow:true}};
  const title=entry.seo_title||entry.title;
  const description=entry.seo_description||entry.summary||entry.title;
  return createPageMetadata({
    title,
    description,
    path:"/"+section+"/"+slug,
    image:entry.image_url||undefined,
    openGraphType:type==="article"?"article":"website",
    publishedTime:entry.published_at,
    modifiedTime:entry.updated_at,
  });
}
export default async function EntryDetail({params}:Props){
  const {section,slug}=await params;const type=types[section];if(!type)notFound();
  const entry=await getEntry(type,slug);if(!entry)notFound();
  const paragraphs=cleanDisplayText(entry.body||"").split("\n").filter(Boolean);
  const wordCount=(entry.body||"").trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes=Math.max(1,Math.ceil(wordCount/220));
  const sectionName=section==="specials"?"Offers":section.charAt(0).toUpperCase()+section.slice(1);
  const canonicalPath="/"+section+"/"+slug;
  const structuredDate=(value:string|null)=>{
    if(!value)return undefined;
    const parsed=new Date(value);
    return Number.isNaN(parsed.getTime())?undefined:parsed.toISOString();
  };
  const articleSchema=type==="article"?{
    "@context":"https://schema.org",
    "@type":"Article",
    "headline":cleanDisplayText(entry.title),
    "description":cleanDisplayText(entry.summary||entry.title),
    "mainEntityOfPage":{"@type":"WebPage","@id":absoluteUrl(canonicalPath)},
    "publisher":{"@id":absoluteUrl("/#organization")},
    "inLanguage":"en-AU",
    ...(entry.image_url?{"image":[entry.image_url]}:{}),
    ...(structuredDate(entry.published_at)?{"datePublished":structuredDate(entry.published_at)}:{}),
    ...(structuredDate(entry.updated_at)?{"dateModified":structuredDate(entry.updated_at)}:{}),
    ...(entry.body?{"articleBody":cleanDisplayText(entry.body)}:{}),
  }:null;
  const eventSchema=type==="event"&&structuredDate(entry.starts_at)&&entry.location?{
    "@context":"https://schema.org",
    "@type":"Event",
    "name":cleanDisplayText(entry.title),
    "description":cleanDisplayText(entry.summary||entry.title),
    "startDate":structuredDate(entry.starts_at),
    "location":{"@type":"Place","name":entry.location},
    "organizer":{"@id":absoluteUrl("/#organization")},
    "url":absoluteUrl(canonicalPath),
    ...(entry.image_url?{"image":[entry.image_url]}:{}),
  }:null;
  return <main className="detail-page">
    <JsonLd data={createWebPageSchema({name:cleanDisplayText(entry.title),description:cleanDisplayText(entry.summary||entry.title),path:canonicalPath})} />
    <JsonLd data={createBreadcrumbSchema([{name:"Home",path:"/"},{name:sectionName,path:"/"+section},{name:cleanDisplayText(entry.title),path:canonicalPath}])} />
    {articleSchema&&<JsonLd data={articleSchema}/>}
    {eventSchema&&<JsonLd data={eventSchema}/>}

    <nav className="detail-top" aria-label="Breadcrumb"><Link href={"/"+section} className="back-link"><ArrowLeft size={15}/> Back to {sectionName}</Link></nav>
    <article className="detail-article">
      <h1>{cleanDisplayText(entry.title)}</h1>{entry.summary&&<p className="detail-summary">{cleanDisplayText(entry.summary)}</p>}
      {type==="article"&&<><div className="article-meta"><span><CalendarDays size={14}/>{entry.published_at?formatDate(entry.published_at):"Insight"}</span><span><Clock3 size={14}/>{readingMinutes} min read</span></div><ArticleActions title={entry.title}/></>}
      {entry.image_url&&(isOptimizableSiteImage(entry.image_url)?<Image className="detail-cover" src={entry.image_url} alt={entry.title} width={1600} height={1000} sizes="(max-width: 768px) 100vw, 1000px" loading="lazy"/>:<img className="detail-cover" src={entry.image_url} alt={entry.title} loading="lazy" decoding="async"/>)}
      {type==="event"&&<div className="detail-facts"><span><CalendarDays size={15}/>{formatDate(entry.starts_at,{weekday:"long",hour:"numeric",minute:"2-digit"})}</span>{entry.location&&<span><MapPin size={15}/>{entry.location}</span>}</div>}
      <div className="detail-prose">{paragraphs.map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div>
      {entry.pdf_url&&<a className="reference-button reference-button-dark detail-pdf-link" href={entry.pdf_url} target="_blank" rel="noreferrer"><ArrowDownToLine size={16}/>{entry.pdf_name?"Open "+entry.pdf_name:"Download PDF"}</a>}
      {entry.cta_url&&<a className="reference-button reference-button-dark" href={entry.cta_url}>{entry.cta_label||"Find out more"} <ArrowUpRight size={16}/></a>}
    </article>
  </main>;
}
