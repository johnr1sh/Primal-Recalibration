import type { Metadata, Viewport } from 'next';
import { SiteHeader, SiteFooter } from '@/components/site-shell';
import './globals.css';

const siteUrl=process.env.NEXT_PUBLIC_SITE_URL||'https://theprimalrecalibration.com.au';
export const metadata:Metadata={
  metadataBase:new URL(siteUrl),
  title:{default:'The Primal Recalibration | Men’s Purpose & Masculine Leadership Coach',template:'%s | The Primal Recalibration'},
  description:'Men’s purpose and masculine leadership coaching in Australia. Reclaim your fire, rebuild direction and lead with greater clarity and intention.',
  applicationName:'The Primal Recalibration',
  alternates:{canonical:'/'},
  openGraph:{type:'website',url:siteUrl,siteName:'The Primal Recalibration',title:'The Primal Recalibration | Men’s Purpose & Masculine Leadership Coach',description:'Men’s purpose and masculine leadership coaching in Australia. Reclaim your fire, rebuild direction and lead with greater clarity and intention.',images:[{url:'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png',width:800,height:800,alt:'The Primal Recalibration gold lion crest'}]},
  twitter:{card:'summary_large_image',title:'The Primal Recalibration',description:'Men’s purpose and masculine leadership.',images:[{url:'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png',alt:'The Primal Recalibration gold lion crest'}]},
  icons:{icon:[{url:'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png'}],apple:[{url:'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png'}]},
  robots:{index:true,follow:true},
};
export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:'#082c30'};
export default function RootLayout({children}:{children:React.ReactNode}){
 const schema={'@context':'https://schema.org','@type':'Organization',name:'The Primal Recalibration',url:siteUrl,description:'Men’s purpose and masculine leadership.'};
 return <html lang="en-AU"><body><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/><SiteHeader/>{children}<SiteFooter/></body></html>;
}
