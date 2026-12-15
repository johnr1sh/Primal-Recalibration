import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { isOptimizableSiteImage } from "@/lib/image-urls";
import { ArrowDownToLine, ArrowUpRight, FileText } from "lucide-react";
import { PageHero, EditorialCTA } from "@/components/editorial";
import { getSitePageContent } from "@/lib/content";
import { AboutOwnerStory } from "@/components/owner-content";
import { localizePublicImage, siteMedia } from "@/lib/site-media";

const fallback={
  hero_title:"For the Dad, the Man,\nand the Leader You’re Becoming.",
  hero_description:"The story behind The Primal Recalibration, the experiences that shaped it and the rebuilding that gave the work its purpose.",
  hero_image_url:siteMedia.mountain,
  founder_heading:"My story, in brief.",
  founder_paragraphs:[
    "I grew up in country Queensland with all the right values—hard work, loyalty, grit—and built a life most men would be proud of.",
    "But behind the strong exterior was a silent war I’d been fighting my whole life: the pressure, the buried emotions, the childhood patterns that shaped me, the collapse of my marriage and the family law battle that broke me open.",
    "I hit rock bottom mentally, emotionally, spiritually and had to rebuild myself from the inside out.",
    "Now I stand as a completely different man: clear, grounded, disciplined, and driven by purpose. The Primal Recalibration was born from that transformation."
  ],
  portrait_image_url:siteMedia.founder,
  values_heading:"What matters\nin the work.",
  values:[
    {title:"Honesty",body:"A place to look clearly at what is happening, without pretending to have it all sorted."},
    {title:"Responsibility",body:"Notice the choices you can make and the way they shape your everyday life."},
    {title:"Direction",body:"Reconnect with what matters and decide on a next step that feels real and workable."}
  ],
  pdf_title:"",pdf_description:"",pdf_url:"",pdf_name:""
};
type AboutContent=typeof fallback;
function heading(value:string){
  const lines=value.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  return <>{lines.map((line,index)=><span key={index}>{index>0&&<br/>}{index===lines.length-1?<em>{line}</em>:line}</span>)}</>;
}
export const metadata:Metadata={title:"About John England",description:"Meet John England and learn about the thinking behind The Primal Recalibration."};
export default async function AboutPage(){
  const saved=await getSitePageContent<Partial<AboutContent>>("about");
  const page:AboutContent={...fallback,...(saved||{}),
    founder_paragraphs:Array.isArray(saved?.founder_paragraphs)?saved.founder_paragraphs:fallback.founder_paragraphs,
    values:Array.isArray(saved?.values)&&saved.values.length?saved.values:fallback.values
  };
  return <main className="editorial-page">
    <PageHero title={heading(page.hero_title)} description={page.hero_description} image={localizePublicImage(page.hero_image_url,siteMedia.mountain)}/>
    <section className="editorial-founder">
      <figure className="editorial-founder-photo">
        {isOptimizableSiteImage(page.portrait_image_url)
          ? <Image src={localizePublicImage(page.portrait_image_url,siteMedia.founder)} alt="John England outdoors in Queensland" width={900} height={1600} sizes="(max-width: 760px) 100vw, (max-width: 1200px) 50vw, 38vw" quality={75} loading="lazy"/>
          : <img src={localizePublicImage(page.portrait_image_url,siteMedia.founder)} alt="John England outdoors in Queensland" loading="lazy" decoding="async"/>}
        <figcaption>John England · Queensland, Australia</figcaption>
      </figure>
      <div className="editorial-founder-copy">
        <h2>{heading(page.founder_heading)}</h2>
        {page.founder_paragraphs.map((paragraph,index)=><p key={index}>{paragraph}</p>)}
        <Link className="reference-button reference-button-dark" href="/contact#booking">Talk with John <ArrowUpRight size={16}/></Link>
        {page.pdf_url&&(()=>{
          const downloadUrl=page.pdf_url+(page.pdf_url.includes("?")?"&":"?")+"download="+encodeURIComponent(page.pdf_name||"about-the-primal-recalibration.pdf");
          return <aside className="about-pdf-resource" aria-label="Downloadable introduction">
            <div className="about-pdf-resource-icon"><FileText size={25}/></div>
            <div className="about-pdf-resource-copy">
              <h3>{page.pdf_title||"A personal introduction"}</h3>
              <p>{page.pdf_description||"Read or save this introduction to The Primal Recalibration."}</p>
              <div className="about-pdf-resource-actions">
                <a className="reference-button reference-button-dark" href={page.pdf_url} target="_blank" rel="noreferrer">Read PDF <ArrowUpRight size={15}/></a>
                <a className="about-pdf-download" href={downloadUrl}>Download <ArrowDownToLine size={15}/></a>
              </div>
            </div>
            <details className="about-pdf-preview">
              <summary>Preview document</summary>
              <iframe src={page.pdf_url} title={page.pdf_title||"The Primal Recalibration PDF"} loading="lazy"/>
              <a href={page.pdf_url} target="_blank" rel="noreferrer">Open the PDF in a new tab <ArrowUpRight size={13}/></a>
            </details>
          </aside>;
        })()}
      </div>
    </section>
    <AboutOwnerStory />
    <section className="editorial-values"><div className="editorial-values-inner">
      <h2>{heading(page.values_heading)}</h2>
      <div className="editorial-values-grid">{page.values.slice(0,3).map((value,index)=><article key={index}><span>{String(index+1).padStart(2,"0")}</span><h3>{value.title}</h3><p>{value.body}</p></article>)}</div>
    </div></section>
    <EditorialCTA title={<>Begin with where<br/><em>you are.</em></>} description="A first conversation is a chance to talk through what matters and see whether coaching feels like the right next step."/>
  </main>;
}
