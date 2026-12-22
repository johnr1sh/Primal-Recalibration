import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { isOptimizableSiteImage } from "@/lib/image-urls";
import { ArrowDownToLine, ArrowUpRight, FileText } from "lucide-react";
import { PageHero, EditorialCTA } from "@/components/editorial";
import { getSitePageContent } from "@/lib/content";
import { JsonLd } from "@/components/structured-data";
import { absoluteUrl, createBreadcrumbSchema, createPageMetadata, createWebPageSchema } from "@/lib/seo";

const fallback={
  hero_title:"A clearer way to\\nmove forward.",
  hero_description:"Northline Coaching Studio is a fictional business concept for this website demo, built around thoughtful conversations and practical next steps.",
  hero_image_url:"/demo-studio.svg",
  founder_heading:"Meet Alex Morgan.",
  founder_paragraphs:[
    "Alex Morgan is a fictional coach profile created for this website demonstration.",
    "Northline Coaching Studio represents a simple coaching practice where people can pause, reflect on their priorities and consider a practical way forward.",
    "The sample content is illustrative only. No real coach, client results, qualifications or service guarantees are represented."
  ],
  portrait_image_url:"/demo-portrait.svg",
  values_heading:"What guides\\nthe work.",
  values:[
    {title:"Clarity",body:"Make room to understand what matters and what needs attention."},
    {title:"Perspective",body:"Look at familiar situations from a different point of view."},
    {title:"Action",body:"Choose a practical next step that can be carried into everyday life."}
  ],
  pdf_title:"",pdf_description:"",pdf_url:"",pdf_name:""
};
type AboutContent=typeof fallback;
function heading(value:string){
  const lines=value.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  return <>{lines.map((line,index)=><span key={index}>{index>0&&<br/>}{index===lines.length-1?<em>{line}</em>:line}</span>)}</>;
}
export const metadata:Metadata=createPageMetadata({
  title:"About Northline Coaching Studio",
  description:"Meet Alex Morgan and learn about Northline Coaching Studio, a space for men to reflect on purpose, responsibility and the direction they want their lives to take.",
  path:"/about",
});
export default async function AboutPage(){
  const saved=await getSitePageContent<Partial<AboutContent>>("about");
  const page:AboutContent={...fallback,...(saved||{}),
    founder_paragraphs:Array.isArray(saved?.founder_paragraphs)?saved.founder_paragraphs:fallback.founder_paragraphs,
    values:Array.isArray(saved?.values)&&saved.values.length?saved.values:fallback.values
  };
  return <main className="editorial-page">
    <JsonLd data={createWebPageSchema({name:"About Northline Coaching Studio",description:"Meet Alex Morgan and learn about Northline Coaching Studio.",path:"/about",type:"AboutPage",mainEntity:{"@id":absoluteUrl("/#john-england")}})} />
    <JsonLd data={createBreadcrumbSchema([{name:"Home",path:"/"},{name:"About Northline Coaching Studio",path:"/about"}])} />
    <PageHero title={heading(page.hero_title)} description={page.hero_description} image={page.hero_image_url}/>
    <section className="editorial-founder">
      <figure className="editorial-founder-photo">
        {isOptimizableSiteImage(page.portrait_image_url)
          ? <Image src={page.portrait_image_url} alt="Illustrative landscape artwork" width={900} height={1600} sizes="(max-width: 760px) 100vw, (max-width: 1200px) 50vw, 38vw" quality={75} loading="lazy"/>
          : <img src={page.portrait_image_url} alt="Illustrative landscape artwork" loading="lazy" decoding="async"/>}
        <figcaption>Alex Morgan · fictional demo profile</figcaption>
      </figure>
      <div className="editorial-founder-copy">
        <h2>{heading(page.founder_heading)}</h2>
        {page.founder_paragraphs.map((paragraph,index)=><p key={index}>{paragraph}</p>)}
        <Link className="reference-button reference-button-dark" href="/contact#booking">Explore a conversation <ArrowUpRight size={16}/></Link>
        {page.pdf_url&&(()=>{
          const downloadUrl=page.pdf_url+(page.pdf_url.includes("?")?"&":"?")+"download="+encodeURIComponent(page.pdf_name||"about-the-primal-recalibration.pdf");
          return <aside className="about-pdf-resource" aria-label="Downloadable introduction">
            <div className="about-pdf-resource-icon"><FileText size={25}/></div>
            <div className="about-pdf-resource-copy">
              <h3>{page.pdf_title||"A personal introduction"}</h3>
              <p>{page.pdf_description||"Read or save this introduction to Northline Coaching Studio."}</p>
              <div className="about-pdf-resource-actions">
                <a className="reference-button reference-button-dark" href={page.pdf_url} target="_blank" rel="noreferrer">Read PDF <ArrowUpRight size={15}/></a>
                <a className="about-pdf-download" href={downloadUrl}>Download <ArrowDownToLine size={15}/></a>
              </div>
            </div>
            <details className="about-pdf-preview">
              <summary>Preview document</summary>
              <iframe src={page.pdf_url} title={page.pdf_title||"Northline Coaching Studio PDF"} loading="lazy"/>
              <a href={page.pdf_url} target="_blank" rel="noreferrer">Open the PDF in a new tab <ArrowUpRight size={13}/></a>
            </details>
          </aside>;
        })()}
      </div>
    </section>
    <section className="editorial-values"><div className="editorial-values-inner">
      <h2>{heading(page.values_heading)}</h2>
      <div className="editorial-values-grid">{page.values.slice(0,3).map((value,index)=><article key={index}><span>{String(index+1).padStart(2,"0")}</span><h3>{value.title}</h3><p>{value.body}</p></article>)}</div>
    </div></section>
    <EditorialCTA title={<>Begin with where<br/><em>you are.</em></>} description="A first conversation is a chance to talk through what matters and see whether coaching feels like the right next step."/>
  </main>;
}
