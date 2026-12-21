"use client";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownToLine, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, CheckCircle2, Code2, FilePlus2, FileText, Gift, ImagePlus, Inbox, Home, LayoutDashboard, LogOut, Mail, Menu, MessageCircle, Pencil, Plus, Search, Trash2, Upload, X, BarChart3, Activity } from "lucide-react";
import { AnalyticsPanel } from '@/components/analytics-panel';
import { AdminWelcome } from '@/components/admin-welcome';
import { AdminAiChatbot } from '@/components/admin-ai-chatbot';
import { AdminCalendar } from '@/components/admin-calendar';
import { SystemHealthPage } from '@/components/admin-system-health';
import { supabaseBrowser } from "@/lib/supabase/browser";
import { assertMaxLength, cleanMultilineText, cleanText, cleanUrl } from "@/lib/input";

type Kind = "event" | "special" | "article";
type View = "overview" | "calendar" | "analytics" | "bookings" | "messages" | "content" | "about" | "developer" | "health";
type BookingStatus = "pending" | "confirmed" | "declined" | "completed";
type MessageStatus = "new" | "in_progress" | "closed";
type Entry = {
  id:string; entry_type:Kind; title:string; slug:string; summary:string|null; body:string|null;
  image_url:string|null; pdf_url:string|null; pdf_name:string|null; location:string|null;
  starts_at:string|null; ends_at:string|null; cta_label:string|null; cta_url:string|null;
  seo_title:string|null; seo_description:string|null; published:boolean; published_at:string|null;
  created_at:string; updated_at:string;
};
type Enquiry = {
  id:string; name:string; email:string; phone:string|null; message:string; status:MessageStatus;
  enquiry_type?:"booking"|"message"; preferred_at?:string|null; booking_status?:BookingStatus|null;
  timezone?:string|null; admin_note?:string|null; created_at:string;
};
type AboutContent = {
  hero_title:string; hero_description:string; hero_image_url:string; founder_heading:string;
  founder_paragraphs:string[]; portrait_image_url:string; values_heading:string;
  values:{title:string;body:string}[]; pdf_title:string; pdf_description:string; pdf_url:string; pdf_name:string;
};
const DEFAULT_ABOUT:AboutContent = {
  hero_title:"A little space to\nrethink what matters.",
  hero_description:"Purpose, presence and responsibility. A chance to look at where you are and decide how you want to move forward.",
  hero_image_url:"https://theprimalrecalibration.com.au/_assets/media/7abb7f7039c399a096d02814d36706be.jpg",
  founder_heading:"Start with the life\nyou have now.",
  founder_paragraphs:[
    "Life can set its own pace. Work, family, relationships and responsibilities keep asking for your attention. Over time, it can become difficult to hear what matters to you.",
    "The Primal Recalibration creates room to look honestly at your direction, understand the patterns shaping your choices and reconnect with the values you want your life to reflect.",
    "You do not need a perfect plan before starting. A first conversation is simply a chance to talk through where you are and what you would like to change."
  ],
  portrait_image_url:"https://theprimalrecalibration.com.au/_assets/media/315e81e4c3dc2b8e2908946c90d4514e.jpg",
  values_heading:"What matters\nin the work.",
  values:[
    {title:"Honesty",body:"A place to look clearly at what is happening, without pretending to have it all sorted."},
    {title:"Responsibility",body:"Notice the choices you can make and the way they shape your everyday life."},
    {title:"Direction",body:"Reconnect with what matters and decide on a next step that feels real and workable."}
  ],
  pdf_title:"",pdf_description:"",pdf_url:"",pdf_name:""
};
const KIND_NAMES:Record<Kind,string>={event:"Events",special:"Offers",article:"Insights"};
const EMPTY_ENTRY=()=>({title:"",summary:"",body:"",location:"",starts_at:"",ends_at:"",image_url:"",pdf_url:"",pdf_name:"",cta_label:"",cta_url:"",seo_title:"",seo_description:"",published:true});
const ADMIN_PAGE_SIZE=20;
function AdminPagination({page,pageCount,totalItems,onChange,label}:{page:number;pageCount:number;totalItems:number;onChange:(next:number)=>void;label:string}){
  if(pageCount<=1)return null;
  const first=(page-1)*ADMIN_PAGE_SIZE+1;
  const last=Math.min(page*ADMIN_PAGE_SIZE,totalItems);
  return <nav className="admin-pagination" aria-label={label}>
    <span>Showing {first}–{last} of {totalItems}</span>
    <div><button type="button" className="admin-secondary-action" onClick={()=>onChange(Math.max(1,page-1))} disabled={page<=1}>Previous</button><span className="admin-pagination-count">Page {page} of {pageCount}</span><button type="button" className="admin-secondary-action" onClick={()=>onChange(Math.min(pageCount,page+1))} disabled={page>=pageCount}>Next</button></div>
  </nav>;
}
function AdminListSkeleton({rows=3}:{rows?:number}){
  return <div className="admin-skeleton-list" aria-hidden="true">{Array.from({length:rows},(_,index)=><div className="admin-skeleton-card" key={index}><span className="admin-skeleton-avatar"/><div><i/><i/></div><b/></div>)}</div>;
}
function normalizeAbout(value:unknown):AboutContent {
  const source=value&&typeof value==="object"?value as Partial<AboutContent>:{};
  return {...DEFAULT_ABOUT,...source,
    founder_paragraphs:Array.isArray(source.founder_paragraphs)?source.founder_paragraphs:DEFAULT_ABOUT.founder_paragraphs,
    values:Array.isArray(source.values)&&source.values.length?source.values.map(item=>({title:String(item?.title||""),body:String(item?.body||"")})):DEFAULT_ABOUT.values};
}
function slugify(value:string){return value.toLowerCase().trim().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,120);}
function brisbaneInput(value:string|null|undefined){
  if(!value)return ""; const date=new Date(value); if(!Number.isFinite(date.getTime()))return "";
  const parts=new Intl.DateTimeFormat("en-AU",{timeZone:"Australia/Brisbane",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(date);
  const part=(type:string)=>parts.find(item=>item.type===type)?.value||"";
  return part("year")+"-"+part("month")+"-"+part("day")+"T"+part("hour")+":"+part("minute");
}
function brisbaneIso(value:string){
  const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if(!m)throw new Error("Choose a valid Queensland date and time.");
  const [,y,mo,d,h,mi]=m; const date=new Date(Date.UTC(+y,+mo-1,+d,+h-10,+mi));
  if(!Number.isFinite(date.getTime()))throw new Error("Choose a valid Queensland date and time.");
  return date.toISOString();
}
function formatBrisbane(value:string|null|undefined,withTime=true){
  if(!value)return "Time not provided"; const date=new Date(value); if(!Number.isFinite(date.getTime()))return "Time not provided";
  return new Intl.DateTimeFormat("en-AU",{timeZone:"Australia/Brisbane",weekday:"short",day:"numeric",month:"short",year:"numeric",...(withTime?{hour:"numeric",minute:"2-digit"}:{})}).format(date)+(withTime?" AEST":"");
}
function isBooking(item:Enquiry){return item.enquiry_type==="booking"||item.message.startsWith("BOOKING REQUEST");}
function legacyValue(message:string,label:string){return message.split(/\r?\n/).find(line=>line.startsWith(label))?.slice(label.length).trim()||"";}
function bookingTime(item:Enquiry){
  if(item.preferred_at)return item.preferred_at;
  if(!item.message.startsWith("BOOKING REQUEST"))return null;
  const date=legacyValue(item.message,"Preferred date:");
  const time=legacyValue(item.message,"Preferred time:").match(/\d{2}:\d{2}/)?.[0];
  if(!date||!time)return null; try{return brisbaneIso(date+"T"+time);}catch{return null;}
}
function bookingMessage(item:Enquiry){
  if(!item.message.startsWith("BOOKING REQUEST"))return item.message;
  const marker="What they would like to discuss:";
  return item.message.includes(marker)?item.message.slice(item.message.indexOf(marker)+marker.length).trim():item.message;
}
function statusLabel(value:BookingStatus){return ({pending:"Awaiting review",confirmed:"Confirmed",declined:"Declined",completed:"Completed"})[value];}
function csvCell(value:unknown){let text=String(value??"");if(/^[=+\-@]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';}
const IMAGE_CONTENT_TYPES:Record<string,string>={
  jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp"
};
function validateMediaFile(file:File){
  const ext=(file.name.split(".").pop()||"").toLowerCase();
  const contentType=ext==="pdf"?"application/pdf":IMAGE_CONTENT_TYPES[ext];
  if(!contentType)throw new Error("Choose a JPG, PNG, WebP image or PDF file.");
  // Some Android document providers report a generic or non-standard PDF MIME
  // type. The PDF header is verified before upload, so the extension is enough
  // to identify a PDF here. Keep strict MIME matching for images.
  if(contentType!=="application/pdf"&&file.type&&file.type!=="application/octet-stream"&&file.type!==contentType){
    throw new Error("The selected image type does not match its filename. Choose a JPG, PNG or WebP image.");
  }
  if(file.size<=0)throw new Error("The selected file is empty.");
  if(contentType==="application/pdf"&&file.size>15*1024*1024)throw new Error("PDF files must be 15 MB or smaller.");
  if(contentType!=="application/pdf"&&file.size>6*1024*1024)throw new Error("Images must be 6 MB or smaller.");
  return {ext,contentType};
}
function formatFileSize(bytes:number){
  if(bytes<1024*1024)return Math.max(1,Math.round(bytes/1024))+" KB";
  return (bytes/(1024*1024)).toFixed(1)+" MB";
}
function useFilePreview(file:File|null){
  const [preview,setPreview]=useState("");
  useEffect(()=>{
    if(!file){setPreview("");return;}
    const url=URL.createObjectURL(file);
    setPreview(url);
    return()=>URL.revokeObjectURL(url);
  },[file]);
  return preview;
}
async function compressImageFile(file:File):Promise<File>{
  if(!file.type.startsWith("image/")||typeof createImageBitmap!=="function")return file;
  let bitmap:ImageBitmap|null=null;
  try{
    bitmap=await createImageBitmap(file);
    const scale=Math.min(1,2200/Math.max(bitmap.width,bitmap.height));
    const width=Math.max(1,Math.round(bitmap.width*scale));
    const height=Math.max(1,Math.round(bitmap.height*scale));
    const canvas=document.createElement("canvas");
    canvas.width=width;canvas.height=height;
    const context=canvas.getContext("2d");
    if(!context)return file;
    context.drawImage(bitmap,0,0,width,height);
    const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",0.84));
    if(!blob||blob.size>=file.size)return file;
    const baseName=file.name.replace(/\.[^.]+$/,"")||"image";
    return new File([blob],baseName+".webp",{type:"image/webp",lastModified:Date.now()});
  }catch{
    return file;
  }finally{
    bitmap?.close();
  }
}
async function uploadMedia(file:File,folder:string){
  if(!supabaseBrowser)throw new Error("The website connection is unavailable.");
  const {ext,contentType}=validateMediaFile(file);
  if(contentType==="application/pdf"){
    const header=new TextDecoder().decode(await file.slice(0,1024).arrayBuffer());
    if(!header.includes("%PDF-"))throw new Error("This file does not appear to be a valid PDF. Re-download the document and choose the .pdf file.");
  }
  const optimisedFile=contentType==="application/pdf"?file:await compressImageFile(file);
  const finalExtension=optimisedFile===file?ext:"webp";
  const finalContentType=optimisedFile===file?contentType:"image/webp";
  const path=folder+"/"+crypto.randomUUID()+"."+finalExtension;
  const {error}=await supabaseBrowser.storage.from("site-media").upload(path,optimisedFile,{upsert:false,contentType:finalContentType,cacheControl:"3600"});
  if(error){
    const message=error.message||"Unknown storage error";
    const status=String(error.statusCode||"");
    if(status==="413"||/payload too large|file size limit|exceeded.*size/i.test(message)){
      throw new Error(contentType==="application/pdf"?"The PDF is larger than the storage service allows. Choose a smaller file (maximum 15 MB).":"The image is too large to upload.");
    }
    if(/row-level security|not authorized|permission denied/i.test(message)){
      throw new Error("Storage blocked this upload. Refresh the Admin page and sign in again. If it still fails, the site's storage permission needs attention.");
    }
    if(/failed to fetch|network|timeout/i.test(message)){
      throw new Error("The upload connection was interrupted. Check your connection and try again; your existing About page has not been changed.");
    }
    throw new Error("The file could not be uploaded: "+message);
  }
  return supabaseBrowser.storage.from("site-media").getPublicUrl(path).data.publicUrl;
}

export default function AdminPage(){
  const [session,setSession]=useState(false);
  const [authorized,setAuthorized]=useState<boolean|null>(null);
  const [checking,setChecking]=useState(true);
  const [authCheckError,setAuthCheckError]=useState("");
  const [view,setView]=useState<View>("overview");
  const [mobileNavOpen,setMobileNavOpen]=useState(false);
  const [contentKind,setContentKind]=useState<Kind>("event");
  const [entries,setEntries]=useState<Entry[]>([]);
  const [enquiries,setEnquiries]=useState<Enquiry[]>([]);
  const [about,setAbout]=useState<AboutContent>(DEFAULT_ABOUT);
  const [aboutLoaded,setAboutLoaded]=useState(false);
  const [aboutFileInputKey,setAboutFileInputKey]=useState(0);
  const [aboutStep,setAboutStep]=useState(0);
  const [dataLoading,setDataLoading]=useState(false);
  const [dataError,setDataError]=useState("");
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [search,setSearch]=useState("");
  const [debouncedSearch,setDebouncedSearch]=useState("");
  const [entryPage,setEntryPage]=useState(1);
  const [bookingPage,setBookingPage]=useState(1);
  const [messagePage,setMessagePage]=useState(1);
  const [entryFilter,setEntryFilter]=useState<"all"|"published"|"draft">("all");
  const [bookingFilter,setBookingFilter]=useState<"all"|BookingStatus>("pending");
  const [messageFilter,setMessageFilter]=useState<"all"|MessageStatus>("new");
  const [entryFormOpen,setEntryFormOpen]=useState(false);
  const [editingEntry,setEditingEntry]=useState<string|null>(null);
  const [entryForm,setEntryForm]=useState(EMPTY_ENTRY());
  const [imageFile,setImageFile]=useState<File|null>(null);
  const [pdfFile,setPdfFile]=useState<File|null>(null);
  const [deleteEntryId,setDeleteEntryId]=useState<string|null>(null);
  const [aboutForm,setAboutForm]=useState<AboutContent>(DEFAULT_ABOUT);
  const [aboutHeroFile,setAboutHeroFile]=useState<File|null>(null);
  const [aboutPortraitFile,setAboutPortraitFile]=useState<File|null>(null);
  const [aboutPdfFile,setAboutPdfFile]=useState<File|null>(null);
  const [selectedMessage,setSelectedMessage]=useState<Enquiry|null>(null);
  const aboutHeroPreview=useFilePreview(aboutHeroFile);
  const aboutPortraitPreview=useFilePreview(aboutPortraitFile);

  useEffect(()=>{
    const timeout=window.setTimeout(()=>setDebouncedSearch(search),250);
    return()=>window.clearTimeout(timeout);
  },[search]);

  const verify=useCallback(async()=>{
    setChecking(true);
    setAuthCheckError("");
    if(!supabaseBrowser){setSession(false);setAuthorized(false);setChecking(false);return;}
    try{
      const {data:userData,error:userError}=await supabaseBrowser.auth.getUser();
      if(userError){
        setSession(false);
        setAuthorized(null);
        setAuthCheckError("Your saved sign-in could not be restored. Please sign in again.");
        return;
      }
      if(!userData.user){setSession(false);setAuthorized(null);return;}
      setSession(true);
      const {data:allowed,error:accessError}=await supabaseBrowser.rpc("is_site_admin");
      if(accessError){
        setAuthorized(null);
        setAuthCheckError("You're signed in, but we couldn't verify your admin permissions. Check your connection and try again.");
        return;
      }
      setAuthorized(allowed===true);
    }catch{
      setAuthCheckError("We couldn't complete the security check. Check your connection and try again.");
      setAuthorized(null);
    }finally{
      setChecking(false);
    }
  },[]);
  const loadData=useCallback(async()=>{
    if(!supabaseBrowser||!authorized)return;
    setDataLoading(true);setDataError("");setAboutLoaded(false);
    const [contentResult,enquiryResult,aboutResult]=await Promise.all([
      supabaseBrowser.from("content_entries").select("*").order("created_at",{ascending:false}).limit(300),
      supabaseBrowser.from("contact_enquiries").select("*").order("created_at",{ascending:false}).limit(300),
      supabaseBrowser.from("site_pages").select("content").eq("page_key","about").maybeSingle()
    ]);
    if(contentResult.error)setDataError("We could not load website posts. Refresh and try again.");else setEntries((contentResult.data||[]) as Entry[]);
    if(enquiryResult.error)setDataError("We could not load bookings and messages. Refresh and try again.");else setEnquiries((enquiryResult.data||[]) as Enquiry[]);
    if(aboutResult.error){
      setAboutLoaded(false);
      setDataError("We could not load the saved About page. The editor is locked to protect existing content.");
    }else{
      const next=normalizeAbout(aboutResult.data?.content);setAbout(next);setAboutForm(next);setAboutLoaded(true);
    }
    setDataLoading(false);
  },[authorized]);
  useEffect(()=>{
    void verify(); if(!supabaseBrowser)return;
    const {data:{subscription}}=supabaseBrowser.auth.onAuthStateChange(()=>{void Promise.resolve().then(verify);});
    return()=>subscription.unsubscribe();
  },[verify]);
  useEffect(()=>{if(authorized)void loadData();},[authorized,loadData]);

  async function signIn(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!supabaseBrowser||busy)return;
    const values=new FormData(event.currentTarget);
    const email=cleanText(String(values.get("email")||"")).toLowerCase();
    const password=String(values.get("password")||"");
    if(email.length<3||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      setError("Enter a valid email address.");
      return;
    }
    if(!password||password.length>1024){
      setError("Enter your password to continue.");
      return;
    }
    setBusy(true);setError("");setAuthCheckError("");
    try{
      const {error:signInError}=await supabaseBrowser.auth.signInWithPassword({email,password});
      if(signInError){
        setError("That email and password did not match. Please try again.");
        return;
      }
      await verify();
    }catch{
      setError("Sign-in is temporarily unavailable. Please try again.");
    }finally{
      setBusy(false);
    }
  }
  function newEntry(){
    setEditingEntry(null);setEntryForm(EMPTY_ENTRY());setImageFile(null);setPdfFile(null);setEntryFormOpen(true);setError("");setNotice("");
  }
  function editEntry(entry:Entry){
    setEditingEntry(entry.id);
    setEntryForm({title:entry.title||"",summary:entry.summary||"",body:entry.body||"",location:entry.location||"",
      starts_at:brisbaneInput(entry.starts_at),ends_at:brisbaneInput(entry.ends_at),image_url:entry.image_url||"",
      pdf_url:entry.pdf_url||"",pdf_name:entry.pdf_name||"",cta_label:entry.cta_label||"",cta_url:entry.cta_url||"",
      seo_title:entry.seo_title||"",seo_description:entry.seo_description||"",published:entry.published});
    setImageFile(null);setPdfFile(null);setEntryFormOpen(true);setError("");setNotice("");
  }
  async function saveEntry(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(!supabaseBrowser)return;
    if(!entryForm.title.trim()){setError("Add a title before saving.");return;}
    setBusy(true);setError("");setNotice("");
    try{
      let imageUrl=entryForm.image_url||null;let pdfUrl=entryForm.pdf_url||null;let pdfName=entryForm.pdf_name||null;
      if(imageFile)imageUrl=await uploadMedia(imageFile,"images/"+contentKind);
      if(pdfFile){pdfUrl=await uploadMedia(pdfFile,"documents/"+contentKind);pdfName=pdfFile.name;}
      const startsAt=contentKind==="event"&&entryForm.starts_at?brisbaneIso(entryForm.starts_at):null;
      const endsAt=contentKind==="event"&&entryForm.ends_at?brisbaneIso(entryForm.ends_at):null;
      if(startsAt&&endsAt&&Date.parse(endsAt)<Date.parse(startsAt))throw new Error("The finish time must be after the start time.");
      const existing=entries.find(item=>item.id===editingEntry);
      const title=assertMaxLength(cleanText(entryForm.title),"Title",160);
      if(!title)throw new Error("Add a title before saving.");
      const summary=assertMaxLength(cleanText(entryForm.summary),"Summary",500);
      const body=assertMaxLength(cleanMultilineText(entryForm.body),"Post body",12000);
      const location=assertMaxLength(cleanText(entryForm.location),"Location",160);
      const ctaLabel=assertMaxLength(cleanText(entryForm.cta_label),"Button text",60);
      const seoTitle=assertMaxLength(cleanText(entryForm.seo_title),"Search title",70);
      const seoDescription=assertMaxLength(cleanText(entryForm.seo_description),"Search description",160);
      imageUrl=imageUrl?cleanUrl(imageUrl,{httpsOnly:true}):null;
      pdfUrl=pdfUrl?cleanUrl(pdfUrl,{httpsOnly:true}):null;
      const safeCtaUrl=cleanUrl(entryForm.cta_url,{allowRelative:true,httpsOnly:true});
      const safePdfName=pdfName?assertMaxLength(cleanText(pdfName),"PDF filename",255):null;
      const payload={
        entry_type:contentKind,title,slug:slugify(title),
        summary:summary||null,body:body||null,image_url:imageUrl,
        pdf_url:pdfUrl,pdf_name:safePdfName,location:contentKind==="event"?(location||null):null,
        starts_at:startsAt,ends_at:endsAt,cta_label:ctaLabel||null,cta_url:safeCtaUrl||null,
        seo_title:seoTitle||null,seo_description:seoDescription||null,
        published:entryForm.published,published_at:entryForm.published?(existing?.published_at||new Date().toISOString()):null
      };
      const result=editingEntry?await supabaseBrowser.from("content_entries").update(payload).eq("id",editingEntry):await supabaseBrowser.from("content_entries").insert(payload);
      if(result.error){if(result.error.code==="23505")throw new Error("A post with this title already exists in this section. Change the title slightly.");throw result.error;}
      setEntryFormOpen(false);setEditingEntry(null);setImageFile(null);setPdfFile(null);
      setNotice(entryForm.published?"Saved and published. Visitors can now see it.":"Saved as a draft. Visitors cannot see it yet.");await loadData();
    }catch(caught){setError(caught instanceof Error?caught.message:"We could not save this post. Please try again.");}
    finally{setBusy(false);}
  }
  async function togglePublished(entry:Entry){
    if(!supabaseBrowser)return;setBusy(true);setError("");setNotice("");
    const published=!entry.published;
    const {error:updateError}=await supabaseBrowser.from("content_entries").update({published,published_at:published?(entry.published_at||new Date().toISOString()):null}).eq("id",entry.id);
    setBusy(false);if(updateError)setError("We could not change this post's visibility. Please try again.");
    else{setNotice(published?"Post published.":"Post moved back to drafts.");await loadData();}
  }
  async function deleteEntry(id:string){
    if(!supabaseBrowser)return;setBusy(true);setError("");
    const {error:deleteError}=await supabaseBrowser.from("content_entries").delete().eq("id",id);
    setBusy(false);if(deleteError)setError("We could not delete this post. Please try again.");
    else{setDeleteEntryId(null);setNotice("Post deleted.");await loadData();}
  }
  async function updateBooking(item:Enquiry,status:BookingStatus){
    if(!supabaseBrowser)return;
    const preferredAt=item.preferred_at||bookingTime(item);
    if(status==="confirmed"&&!preferredAt){
      setError("This request has no saved preferred time. Contact the person to agree on a time before confirming.");
      return;
    }
    setBusy(true);setError("");setNotice("");
    const {error:updateError}=await supabaseBrowser.from("contact_enquiries")
      .update({enquiry_type:"booking",booking_status:status,preferred_at:preferredAt,timezone:item.timezone||"Australia/Brisbane"})
      .eq("id",item.id);
    setBusy(false);
    if(updateError?.code==="23505")setError("That time has already been confirmed for someone else. Choose another time before confirming.");
    else if(updateError)setError("We could not update this booking. Please try again.");
    else{setNotice("Booking marked as "+statusLabel(status).toLowerCase()+".");await loadData();}
  }
  async function updateMessage(item:Enquiry,status:MessageStatus){
    if(!supabaseBrowser)return;setBusy(true);setError("");setNotice("");
    const {error:updateError}=await supabaseBrowser.from("contact_enquiries").update({status}).eq("id",item.id);
    setBusy(false);if(updateError)setError("We could not update this message. Please try again.");else{setNotice("Message status updated.");await loadData();}
  }
  async function saveAbout(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!supabaseBrowser)return;
    if(!aboutLoaded){setError("The saved About page has not loaded yet. Reload it before making changes.");return;}
    let next:AboutContent;
    try{
      next={
        ...aboutForm,
        hero_title:assertMaxLength(cleanMultilineText(aboutForm.hero_title),"Main heading",160),
        hero_description:assertMaxLength(cleanMultilineText(aboutForm.hero_description),"Introduction",500),
        hero_image_url:cleanUrl(aboutForm.hero_image_url||DEFAULT_ABOUT.hero_image_url,{httpsOnly:true}),
        founder_heading:assertMaxLength(cleanMultilineText(aboutForm.founder_heading),"Founder heading",160),
        founder_paragraphs:aboutForm.founder_paragraphs.map(value=>assertMaxLength(cleanMultilineText(value),"Founder paragraph",3000)).filter(Boolean),
        portrait_image_url:cleanUrl(aboutForm.portrait_image_url||DEFAULT_ABOUT.portrait_image_url,{httpsOnly:true}),
        values_heading:assertMaxLength(cleanMultilineText(aboutForm.values_heading),"Values heading",160),
        values:aboutForm.values.slice(0,3).map(value=>({
          title:assertMaxLength(cleanText(value.title),"Value title",60),
          body:assertMaxLength(cleanMultilineText(value.body),"Value description",500)
        })),
        pdf_title:assertMaxLength(cleanText(aboutForm.pdf_title),"PDF title",100),
        pdf_description:assertMaxLength(cleanText(aboutForm.pdf_description),"PDF description",300),
        pdf_url:aboutForm.pdf_url?cleanUrl(aboutForm.pdf_url,{httpsOnly:true}):"",
        pdf_name:assertMaxLength(cleanText(aboutForm.pdf_name),"PDF filename",255)
      };
      if(next.founder_paragraphs.length>8)throw new Error("Use no more than 8 founder paragraphs.");
    }catch(caught){
      setError(caught instanceof Error?caught.message:"Please review the About page fields.");
      return;
    }
    if(!next.hero_title||!next.hero_description||!next.founder_heading){
      setError("Complete the main heading, introduction and founder heading before saving.");
      return;
    }
    if(!next.founder_paragraphs.length){
      setError("Add at least one paragraph to the founder story.");
      return;
    }
    if(!next.values.some(value=>value.title||value.body)){
      setError("Add at least one point to the values section.");
      return;
    }
    setBusy(true);setError("");setNotice("");
    try{
      if(aboutHeroFile)next.hero_image_url=await uploadMedia(aboutHeroFile,"images/about");
      if(aboutPortraitFile)next.portrait_image_url=await uploadMedia(aboutPortraitFile,"images/about");
      if(aboutPdfFile){
        setNotice("Uploading your PDF…");
        next.pdf_url=await uploadMedia(aboutPdfFile,"documents/about");
        next.pdf_name=aboutPdfFile.name;
      }
      setNotice("Publishing the About page…");
      const {data:savedPage,error:saveError}=await supabaseBrowser
        .from("site_pages")
        .upsert({page_key:"about",content:next,published:true},{onConflict:"page_key"})
        .select("content")
        .single();
      if(saveError)throw saveError;
      const saved=normalizeAbout(savedPage?.content??next);
      setAbout(saved);setAboutForm(saved);setAboutLoaded(true);
      setAboutHeroFile(null);setAboutPortraitFile(null);setAboutPdfFile(null);
      setAboutFileInputKey(value=>value+1);
      setAboutStep(0);
      setNotice("The About page has been saved and published.");
    }catch(caught){
      setError(caught instanceof Error?caught.message:"We could not save the About page. Please try again.");
    }finally{setBusy(false);}
  }
  function advanceAboutStep(){
    let issue="";
    if(aboutStep===0&&(!cleanMultilineText(aboutForm.hero_title).trim()||!cleanMultilineText(aboutForm.hero_description).trim())){
      issue="Complete the main heading and introduction before continuing.";
    }else if(aboutStep===1&&(!cleanMultilineText(aboutForm.founder_heading).trim()||!aboutForm.founder_paragraphs.some(value=>cleanMultilineText(value).trim()))){
      issue="Add the founder heading and at least one story paragraph before continuing.";
    }else if(aboutStep===2&&!aboutForm.values.some(value=>cleanText(value.title)||cleanMultilineText(value.body))){
      issue="Add at least one point to the values section before continuing.";
    }
    if(issue){setError(issue);setNotice("");return;}
    setError("");setNotice("");
    setAboutStep(step=>Math.min(3,step+1));
  }
  function discardAboutChanges(){
    setAboutForm(about);
    setAboutHeroFile(null);setAboutPortraitFile(null);setAboutPdfFile(null);
    setAboutFileInputKey(value=>value+1);
    setAboutStep(0);
    setError("");setNotice("");
  }
  async function signOut(){
    if(!supabaseBrowser)return;const {error:signOutError}=await supabaseBrowser.auth.signOut();
    if(signOutError)setError("You could not be signed out. Please try again.");else{setSession(false);setAuthorized(null);setView("overview");}
  }

  const bookings=useMemo(()=>enquiries.filter(isBooking),[enquiries]);
  const messages=useMemo(()=>enquiries.filter(item=>!isBooking(item)),[enquiries]);
  const pending=useMemo(()=>bookings.filter(item=>(item.booking_status||"pending")==="pending"),[bookings]);
  const published=useMemo(()=>entries.filter(item=>item.published).length,[entries]);
  const term=debouncedSearch.trim().toLowerCase();
  const filteredEntries=useMemo(()=>entries.filter(item=>item.entry_type===contentKind&&(entryFilter==="all"||(entryFilter==="published"?item.published:!item.published))&&(!term||[item.title,item.summary||"",item.body||""].some(value=>value.toLowerCase().includes(term)))),[entries,contentKind,entryFilter,term]);
  const filteredBookings=useMemo(()=>bookings.filter(item=>(bookingFilter==="all"||(item.booking_status||"pending")===bookingFilter)&&(!term||[item.name,item.email,item.phone||"",bookingMessage(item)].some(value=>value.toLowerCase().includes(term)))),[bookings,bookingFilter,term]);
  const filteredMessages=useMemo(()=>messages.filter(item=>(messageFilter==="all"||item.status===messageFilter)&&(!term||[item.name,item.email,item.phone||"",item.message].some(value=>value.toLowerCase().includes(term)))),[messages,messageFilter,term]);
  const entryPageCount=Math.max(1,Math.ceil(filteredEntries.length/ADMIN_PAGE_SIZE));
  const bookingPageCount=Math.max(1,Math.ceil(filteredBookings.length/ADMIN_PAGE_SIZE));
  const messagePageCount=Math.max(1,Math.ceil(filteredMessages.length/ADMIN_PAGE_SIZE));
  const visibleEntries=useMemo(()=>filteredEntries.slice((entryPage-1)*ADMIN_PAGE_SIZE,entryPage*ADMIN_PAGE_SIZE),[filteredEntries,entryPage]);
  const visibleBookings=useMemo(()=>filteredBookings.slice((bookingPage-1)*ADMIN_PAGE_SIZE,bookingPage*ADMIN_PAGE_SIZE),[filteredBookings,bookingPage]);
  const visibleMessages=useMemo(()=>filteredMessages.slice((messagePage-1)*ADMIN_PAGE_SIZE,messagePage*ADMIN_PAGE_SIZE),[filteredMessages,messagePage]);
  useEffect(()=>{if(entryPage>entryPageCount)setEntryPage(entryPageCount);},[entryPage,entryPageCount]);
  useEffect(()=>{if(bookingPage>bookingPageCount)setBookingPage(bookingPageCount);},[bookingPage,bookingPageCount]);
  useEffect(()=>{if(messagePage>messagePageCount)setMessagePage(messagePageCount);},[messagePage,messagePageCount]);
  const aboutHasChanges=useMemo(()=>aboutLoaded&&(JSON.stringify(aboutForm)!==JSON.stringify(about)||!!aboutHeroFile||!!aboutPortraitFile||!!aboutPdfFile),[aboutLoaded,aboutForm,about,aboutHeroFile,aboutPortraitFile,aboutPdfFile]);

  function exportMessages(){
    const columns=["name","email","phone","message","status","created_at"] as const;
    const csv=[columns.join(","),...filteredMessages.map(item=>columns.map(column=>csvCell(item[column])).join(","))].join("\r\n");
    const url=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8;"}));
    const link=document.createElement("a");link.href=url;link.download="primal-recalibration-messages-"+new Date().toISOString().slice(0,10)+".csv";
    document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);setNotice("Downloaded "+filteredMessages.length+" message(s).");
  }
  function changeView(next:View){
    setEntryPage(1);setBookingPage(1);setMessagePage(1);
    const url=new URL(window.location.href);
    if(next==="overview")url.searchParams.delete("view");
    else url.searchParams.set("view",next);
    window.history.pushState({adminView:next},"",url);
    setView(next);if(next==="about")setAboutStep(0);setMobileNavOpen(false);setSearch("");setNotice("");setError("");setEntryFormOpen(false);setDeleteEntryId(null);
    if(next!=="bookings")setBookingFilter("all");if(next!=="messages")setMessageFilter("all");
  }

  useEffect(()=>{
    const validViews:View[]=["overview","calendar","analytics","bookings","messages","content","about","developer","health"];
    const syncViewFromUrl=()=>{
      const requested=new URLSearchParams(window.location.search).get("view") as View|null;
      setView(requested&&validViews.includes(requested) ? requested : "overview");
    };
    syncViewFromUrl();
    window.addEventListener("popstate",syncViewFromUrl);
    return()=>window.removeEventListener("popstate",syncViewFromUrl);
  },[]);

  useEffect(()=>{
    if(!mobileNavOpen)return;
    const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==="Escape")setMobileNavOpen(false);};
    window.addEventListener("keydown",closeOnEscape);
    return()=>window.removeEventListener("keydown",closeOnEscape);
  },[mobileNavOpen]);

  if(checking)return <main className="admin-screen"><div className="admin-loading" role="status" aria-label="Loading"><img src="/loading.svg" alt="" className="admin-loading-gif"/></div></main>;
  if(!supabaseBrowser)return <main className="admin-screen"><div className="admin-login"><h1>Admin setup needed</h1><p>The website connection is not configured. Please contact your website administrator.</p></div></main>;
  if(!session)return <main className="admin-screen"><form className="admin-login" onSubmit={signIn} noValidate><h1>Welcome back</h1><p>Sign in to update your website.</p>
    {authCheckError&&<p className="admin-error" role="alert">{authCheckError}</p>}
    <label>Email address<input name="email" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" maxLength={254} required /></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" maxLength={1024} required /></label>
    {error&&<p className="admin-error" role="alert">{error}</p>}
    <button type="submit" className="button button-dark" disabled={busy}>{busy?"Signing in…":"Sign in"} <ArrowUpRight size={15}/></button></form></main>;
  if(authCheckError)return <main className="admin-screen"><div className="admin-login"><h1>Security check unavailable</h1><p>{authCheckError}</p><button type="button" className="button button-dark" onClick={()=>void verify()}>Try again <ArrowUpRight size={15}/></button><button type="button" className="button button-outline" onClick={()=>void signOut()}><LogOut size={15}/> Sign out</button></div></main>;
  if(!authorized)return <main className="admin-screen"><div className="admin-login"><h1>Admin access needed</h1><p>This account is signed in, but it does not have permission to manage this website.</p><button className="button button-outline" onClick={signOut}><LogOut size={15}/> Sign out</button></div></main>;

  const pageTitles:Record<View,string>={overview:"Overview",calendar:"Calendar",analytics:"Analytics",bookings:"Bookings",messages:"Messages",content:"Posts",about:"About",developer:"Developer",health:"System Health"};
  const navItems:{id:View;label:string;icon:typeof LayoutDashboard;count?:number}[]=[
    {id:"overview",label:"Overview",icon:LayoutDashboard},
    {id:"calendar",label:"Calendar",icon:CalendarDays},
    {id:"analytics",label:"Analytics",icon:BarChart3},
    {id:"bookings",label:"Bookings",icon:CalendarDays,count:pending.length},
    {id:"messages",label:"Messages",icon:Inbox,count:messages.filter(item=>item.status==="new").length},
    {id:"content",label:"Posts",icon:BookOpen},
    {id:"about",label:"About",icon:FileText},
    {id:"health",label:"System Health",icon:Activity},
    {id:"developer",label:"Developer",icon:Code2}
  ];

  return <main className="admin-screen admin-workspace">
    <div className="admin-app-shell">
      {mobileNavOpen&&<button type="button" className="admin-mobile-backdrop" aria-label="Close navigation" onClick={()=>setMobileNavOpen(false)} />}
      <aside className={"admin-sidebar"+(mobileNavOpen?" is-open":"")} id="admin-navigation">
        <div className="admin-brand">
          <span className="admin-brand-mark">PR</span>
          <div><b>The Primal Recalibration</b><small>Website workspace</small></div>
          <button type="button" className="admin-drawer-close" aria-label="Close navigation" onClick={()=>setMobileNavOpen(false)}><X size={19}/></button>
        </div>
        <nav className="admin-navigation" aria-label="Website management">
          {navItems.map(item=>{const Icon=item.icon;return <button key={item.id} type="button" className={view===item.id?"active":""} onClick={()=>changeView(item.id)} aria-current={view===item.id?"page":undefined}><Icon size={18}/><span>{item.label}</span>{item.count!==undefined&&item.count>0&&<i>{item.count}</i>}</button>;})}
        </nav>
      </aside>
      <section className="admin-main-panel">
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <button type="button" className="admin-mobile-menu-toggle" aria-label="Open navigation" aria-controls="admin-navigation" aria-expanded={mobileNavOpen} onClick={()=>setMobileNavOpen(true)}><Menu size={19}/></button>
            <div><h1>{pageTitles[view]}</h1>{view==="overview"&&<p>Your website at a glance.</p>}</div>
          </div>
          <div className="admin-topbar-actions"><AdminAiChatbot/><a href="/" className="admin-signout" aria-label="Home" title="Home"><Home size={17}/></a><button type="button" className="admin-signout" onClick={signOut} aria-label="Sign out" title="Sign out"><LogOut size={17}/></button></div>
        </header>
        {(notice||error||dataError)&&<div className="admin-alert-stack">
          {notice&&<div className="admin-alert success" role="status"><CheckCircle2 size={17}/>{notice}<button type="button" onClick={()=>setNotice("")} aria-label="Dismiss message"><X size={15}/></button></div>}
          {(error||dataError)&&<div className="admin-alert error" role="alert">{error||dataError}<button type="button" onClick={()=>{setError("");setDataError("");}} aria-label="Dismiss error"><X size={15}/></button></div>}
        </div>}
        <div className="admin-workspace-body">
          {view==="overview"&&<>
            <AdminWelcome enquiries={enquiries} publishedContent={published} />
            <div className="admin-stat-grid">
              <button type="button" className="admin-stat-card" onClick={()=>changeView("bookings")}><span>Bookings to review</span><b>{pending.length}</b><small>Requests waiting for a response <ArrowUpRight size={13}/></small></button>
              <button type="button" className="admin-stat-card" onClick={()=>changeView("messages")}><span>New messages</span><b>{messages.filter(item=>item.status==="new").length}</b><small>Visitor enquiries to read <ArrowUpRight size={13}/></small></button>
              <button type="button" className="admin-stat-card" onClick={()=>changeView("content")}><span>Published posts</span><b>{published}</b><small>Visible on the website <ArrowUpRight size={13}/></small></button>
              <button type="button" className="admin-stat-card" onClick={()=>changeView("content")}><span>Drafts</span><b>{entries.length-published}</b><small>Saved but not published <ArrowUpRight size={13}/></small></button>
            </div>
            <div className="admin-overview-grid">
              <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Booking requests</h3><p>Review the next steps for people who want to talk.</p></div><button type="button" className="admin-text-link" onClick={()=>changeView("bookings")}>View bookings <ArrowUpRight size={14}/></button></div>
                {pending.length?pending.slice(0,4).map(item=><div className="admin-mini-row" key={item.id}><div><b>{item.name}</b><small>{formatBrisbane(bookingTime(item))}</small></div><span className="admin-pill pending">Awaiting review</span></div>):<div className="admin-blank"><CalendarDays size={20}/><p>No booking requests need attention.</p></div>}
              </section>
              <section className="admin-panel-card"><div className="admin-panel-heading"><div><h3>Quick actions</h3><p>Common updates, without extra steps.</p></div></div>
                <button type="button" className="admin-quick-action" onClick={()=>{changeView("content");setContentKind("event");newEntry();}}><CalendarDays size={18}/><span><b>Add an event</b><small>Share a date or experience.</small></span><ArrowUpRight size={15}/></button>
                <button type="button" className="admin-quick-action" onClick={()=>{changeView("content");setContentKind("special");newEntry();}}><Gift size={18}/><span><b>Add an offer</b><small>Publish a current way to begin.</small></span><ArrowUpRight size={15}/></button>
                <button type="button" className="admin-quick-action" onClick={()=>changeView("about")}><FileText size={18}/><span><b>Update About & PDF</b><small>Keep the introduction current.</small></span><ArrowUpRight size={15}/></button>
              </section>
            </div>
          </>}
          {view==="calendar"&&<AdminCalendar entries={entries} enquiries={enquiries} />}
          {view==="analytics"&&<AnalyticsPanel />}
          {view==="bookings"&&<>
            <div className="admin-list-controls"><label className="admin-searchbox"><Search size={17}/><input value={search} onChange={event=>{setSearch(event.target.value);setEntryPage(1);setBookingPage(1);setMessagePage(1);}} placeholder="Search a name, email or message"/></label><select value={bookingFilter} onChange={event=>{setBookingFilter(event.target.value as typeof bookingFilter);setBookingPage(1);}} aria-label="Filter bookings"><option value="all">All bookings</option><option value="pending">Awaiting review</option><option value="confirmed">Confirmed</option><option value="declined">Declined</option><option value="completed">Completed</option></select></div>
            <div className="admin-record-list">{dataLoading&&!bookings.length?<AdminListSkeleton/>:filteredBookings.length?visibleBookings.map(item=>{
              const status=item.booking_status||"pending";const preferred=bookingTime(item);
              return <article className="admin-booking-card" key={item.id}><div className="admin-record-main">
                <div className="admin-record-topline"><b>{item.name}</b><span className={"admin-pill "+status}>{statusLabel(status)}</span></div>
                <div className="admin-record-contact"><a href={"mailto:"+item.email}><Mail size={14}/>{item.email}</a>{item.phone&&<a href={"tel:"+item.phone}>{item.phone}</a>}</div>
                <div className="admin-booking-time"><CalendarDays size={16}/><b>{formatBrisbane(preferred)}</b></div>
                <p>{bookingMessage(item)||"No additional note was provided."}</p><small>Received {formatBrisbane(item.created_at)}</small></div>
                <div className="admin-record-actions">
                  {status!=="confirmed"&&status!=="completed"&&<button type="button" className="admin-primary" disabled={busy} onClick={()=>updateBooking(item,"confirmed")}><Check size={15}/> Confirm</button>}
                  {status==="pending"&&<button type="button" className="admin-secondary-action" disabled={busy} onClick={()=>updateBooking(item,"declined")}>Decline</button>}
                  {status==="confirmed"&&<button type="button" className="admin-secondary-action" disabled={busy} onClick={()=>updateBooking(item,"completed")}>Mark completed</button>}
                  {status!=="pending"&&status!=="completed"&&<button type="button" className="admin-secondary-action" disabled={busy} onClick={()=>updateBooking(item,"pending")}>Reopen</button>}
                  <a className="admin-secondary-action" href={"mailto:"+item.email+"?subject="+encodeURIComponent("Your conversation with John England")+"&body="+encodeURIComponent("Hi "+item.name+",\n\nThank you for getting in touch. ")}><Mail size={14}/> Email</a>
                </div>
              </article>;
            }):<div className="admin-blank large"><CalendarDays size={25}/><h3>{bookings.length?"No bookings match this search.":"No booking requests yet."}</h3><p>New requests from the website will appear here.</p></div>}</div>
            <AdminPagination page={bookingPage} pageCount={bookingPageCount} totalItems={filteredBookings.length} onChange={setBookingPage} label="Booking pages"/>
          </>}
          {view==="messages"&&<>
            <div className="admin-list-controls admin-message-controls"><label className="admin-searchbox"><Search size={17}/><input value={search} onChange={event=>{setSearch(event.target.value);setEntryPage(1);setBookingPage(1);setMessagePage(1);}} placeholder="Search name, email or message"/></label><select value={messageFilter} onChange={event=>{setMessageFilter(event.target.value as typeof messageFilter);setMessagePage(1);}} aria-label="Filter messages"><option value="all">All messages</option><option value="new">New</option><option value="in_progress">In progress</option><option value="closed">Closed</option></select><button type="button" className="admin-outline-action" onClick={exportMessages} disabled={!filteredMessages.length}><ArrowDownToLine size={16}/> Export list</button></div>
            <div className="admin-record-list">{dataLoading&&!messages.length?<AdminListSkeleton/>:filteredMessages.length?visibleMessages.map(item=><article className="admin-message-card" key={item.id}><div className="admin-record-main">
              <div className="admin-record-topline"><b>{item.name}</b><span className={"admin-pill "+item.status}>{item.status==="new"?"New":item.status==="in_progress"?"In progress":"Closed"}</span></div>
              <div className="admin-record-contact"><a href={"mailto:"+item.email}><Mail size={14}/>{item.email}</a>{item.phone&&<a href={"tel:"+item.phone}>{item.phone}</a>}</div>
              <p>{item.message}</p><small>Received {formatBrisbane(item.created_at)}</small></div>
              <div className="admin-record-actions"><button type="button" className="admin-outline-action" onClick={()=>setSelectedMessage(item)}>Read message</button><select value={item.status} onChange={event=>updateMessage(item,event.target.value as MessageStatus)} aria-label={"Status for "+item.name} disabled={busy}><option value="new">New</option><option value="in_progress">In progress</option><option value="closed">Closed</option></select></div>
            </article>):<div className="admin-blank large"><MessageCircle size={25}/><h3>{messages.length?"No messages match this search.":"No messages yet."}</h3><p>Website enquiries will appear here.</p></div>}</div>
            <AdminPagination page={messagePage} pageCount={messagePageCount} totalItems={filteredMessages.length} onChange={setMessagePage} label="Message pages"/>
          </>}
          {view==="content"&&<>
            <div className="admin-section-intro admin-posts-heading"><div><h2>{contentKind==="event"?"Events":contentKind==="special"?"Offers":"Insights"}</h2></div><button type="button" className="admin-primary" onClick={newEntry}><Plus size={17}/> Add {contentKind==="event"?"event":contentKind==="special"?"offer":"article"}</button></div>
            <div className="admin-kind-tabs">{(["event","special","article"] as Kind[]).map(item=><button type="button" key={item} className={contentKind===item?"active":""} aria-pressed={contentKind===item} onClick={()=>{setContentKind(item);setEntryFormOpen(false);setEntryFilter("all");setEntryPage(1);setSearch("");}}>{KIND_NAMES[item]}</button>)}</div>
            {entryFormOpen&&<form className="admin-edit-form" onSubmit={saveEntry}>
              <div className="admin-form-heading"><div><h3>{editingEntry?"Edit post":"Create a post"}</h3></div><button type="button" className="admin-icon-button" onClick={()=>setEntryFormOpen(false)} aria-label="Close editor"><X size={18}/></button></div>
              <div className="admin-form-grid">
                <label className="wide">Title<input required maxLength={180} value={entryForm.title} onChange={event=>setEntryForm({...entryForm,title:event.target.value})} placeholder="Give this post a clear title"/></label>
                <label className="wide">Short introduction<textarea rows={3} maxLength={350} value={entryForm.summary} onChange={event=>setEntryForm({...entryForm,summary:event.target.value})} placeholder="A short introduction visitors will see."/></label>
                <label className="wide">Full details<textarea rows={7} value={entryForm.body} onChange={event=>setEntryForm({...entryForm,body:event.target.value})} placeholder="Write the full information here."/></label>
                {contentKind==="event"&&<>
                  <label>Start date and time<input type="datetime-local" value={entryForm.starts_at} onChange={event=>setEntryForm({...entryForm,starts_at:event.target.value})}/><small>Queensland time (AEST).</small></label>
                  <label>Finish date and time<input type="datetime-local" value={entryForm.ends_at} onChange={event=>setEntryForm({...entryForm,ends_at:event.target.value})}/><small>Optional. Queensland time (AEST).</small></label>
                  <label className="wide">Location<input value={entryForm.location} onChange={event=>setEntryForm({...entryForm,location:event.target.value})} placeholder="Where will it take place?"/></label>
                </>}
                <label className="wide">Cover photo <span className="admin-muted">(Optional · JPG, PNG or WebP · up to 6 MB)</span><span className="admin-file-control"><ImagePlus size={17}/>{imageFile?imageFile.name:entryForm.image_url?"Current photo saved":"Choose a photo"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>setImageFile(event.target.files?.[0]||null)}/></span>
                  {entryForm.image_url&&<small><a href={entryForm.image_url} target="_blank" rel="noreferrer">View current photo</a> · <button type="button" className="admin-inline-link" onClick={()=>setEntryForm({...entryForm,image_url:""})}>Remove photo</button></small>}</label>
                <label className="wide">Attach a PDF <span className="admin-muted">(Optional · up to 15 MB)</span><span className="admin-file-control"><FilePlus2 size={17}/>{pdfFile?pdfFile.name:entryForm.pdf_name||"Choose a PDF document"}<input type="file" accept="application/pdf,.pdf" onChange={event=>setPdfFile(event.target.files?.[0]||null)}/></span>
                  {entryForm.pdf_url&&<small><a href={entryForm.pdf_url} target="_blank" rel="noreferrer">View current PDF</a> · <button type="button" className="admin-inline-link" onClick={()=>setEntryForm({...entryForm,pdf_url:"",pdf_name:""})}>Remove PDF</button></small>}</label>
                <details className="admin-advanced wide"><summary>Links and search details <span>Optional</span></summary><div className="admin-form-grid">
                  <label>Button text<input value={entryForm.cta_label} onChange={event=>setEntryForm({...entryForm,cta_label:event.target.value})} placeholder="Find out more"/></label>
                  <label>Button link<input type="url" value={entryForm.cta_url} onChange={event=>setEntryForm({...entryForm,cta_url:event.target.value})} placeholder="https://…"/></label>
                  <label>Search title<input maxLength={70} value={entryForm.seo_title} onChange={event=>setEntryForm({...entryForm,seo_title:event.target.value})} placeholder="A clear title that describes this page"/><small>Leave blank to use the post title. Do not add the site name; it is appended automatically. {entryForm.seo_title.length}/70</small></label>
                  <label>Search description<textarea rows={2} maxLength={160} value={entryForm.seo_description} onChange={event=>setEntryForm({...entryForm,seo_description:event.target.value})} placeholder="Summarise what readers will find on this page."/><small>Describe the page accurately in one or two sentences. {entryForm.seo_description.length}/160</small></label>
                </div></details>
              </div>
              <label className="admin-publish-check"><input type="checkbox" checked={!entryForm.published} onChange={event=>setEntryForm({...entryForm,published:!event.target.checked})}/><span><b>Save as draft</b><small>New posts publish automatically. Turn this on to keep the post private.</small></span></label>
              <div className="admin-form-actions"><button type="submit" className="admin-primary" disabled={busy}>{busy?"Saving…":editingEntry?"Save changes":"Save post"} <ArrowUpRight size={15}/></button><button type="button" className="admin-outline-action" onClick={()=>setEntryFormOpen(false)}>Cancel</button></div>
            </form>}
            <div className="admin-list-controls"><label className="admin-searchbox"><Search size={17}/><input value={search} onChange={event=>{setSearch(event.target.value);setEntryPage(1);setBookingPage(1);setMessagePage(1);}} placeholder="Search posts"/></label><select value={entryFilter} onChange={event=>{setEntryFilter(event.target.value as typeof entryFilter);setEntryPage(1);}} aria-label="Filter posts"><option value="all">All posts</option><option value="published">Published</option><option value="draft">Drafts</option></select></div>
            <div className="admin-post-list">{dataLoading&&!entries.length?<AdminListSkeleton/>:filteredEntries.length?visibleEntries.map(entry=><article className="admin-post-row" key={entry.id}>
              <div className="admin-post-image">{entry.image_url?<img src={entry.image_url} alt="" loading="lazy"/>:<FileText size={21}/>}</div>
              <div className="admin-post-info"><b>{entry.title}</b><span className={"admin-post-status "+(entry.published?"published":"draft")}><i aria-hidden="true"/>{entry.published?"Published":"Draft"}{entry.pdf_url?" · PDF attached":""}</span><small>{entry.published_at?"Published "+formatBrisbane(entry.published_at,false):"Created "+formatBrisbane(entry.created_at,false)}</small></div>
              <div className="admin-post-actions"><button type="button" className="admin-post-visibility" disabled={busy} onClick={()=>togglePublished(entry)}>{entry.published?"Unpublish":"Publish"}</button><button type="button" className="admin-icon-button" onClick={()=>editEntry(entry)} aria-label={"Edit "+entry.title}><Pencil size={16}/></button><button type="button" className="admin-icon-button danger" onClick={()=>setDeleteEntryId(entry.id)} aria-label={"Delete "+entry.title}><Trash2 size={16}/></button></div>
              {deleteEntryId===entry.id&&<div className="admin-delete-confirm"><span>Delete “{entry.title}” permanently?</span><button type="button" className="admin-danger-action" disabled={busy} onClick={()=>deleteEntry(entry.id)}>Delete</button><button type="button" onClick={()=>setDeleteEntryId(null)}>Keep post</button></div>}
            </article>):<div className="admin-blank large"><BookOpen size={25}/><h3>{entries.some(item=>item.entry_type===contentKind)?"No posts match this search.":"Nothing here yet."}</h3><p>Add your first {contentKind==="special"?"offer":contentKind==="article"?"article":"event"} when you are ready.</p></div>}</div>
            <AdminPagination page={entryPage} pageCount={entryPageCount} totalItems={filteredEntries.length} onChange={setEntryPage} label="Post pages"/>
          </>}
          {view==="about"&&<>
            <div className="admin-about-page-head">
              <div className="admin-about-head-actions">
                <span className={"admin-about-save-state"+(aboutHasChanges?" is-dirty":"")}>
                  <i aria-hidden="true"/>{aboutHasChanges?"Unsaved changes":"All changes saved"}
                </span>
                <a href="/about" target="_blank" rel="noreferrer" className="admin-outline-action">Preview page <ArrowUpRight size={15}/></a>
              </div>
            </div>
            {!aboutLoaded?
              <section className="admin-about-loading">
                {dataLoading?
                  <><span className="admin-about-spinner"/><b>Loading your saved About page</b><p>Your existing content is being retrieved before the editor opens.</p></>:
                  <><FileText size={24}/><b>Your saved About content could not be loaded.</b><p>The editor is locked so the existing page cannot be overwritten with default content.</p><button type="button" className="admin-primary" onClick={()=>void loadData()} disabled={dataLoading}>Retry loading <ArrowUpRight size={15}/></button></>
                }
              </section>:
              <form className="admin-edit-form admin-about-editor" onSubmit={saveAbout}>
                <div className="admin-about-wizard-progress">
                  <div className="admin-about-wizard-progress-heading">
                    <b>{["Page introduction","Founder story","Values","About PDF"][aboutStep]}</b>
                  </div>
                  <div className="admin-about-wizard-progress-track" role="progressbar" aria-label="About page editor progress" aria-valuemin={1} aria-valuemax={4} aria-valuenow={aboutStep+1}>
                    <span style={{width:((aboutStep+1)/4*100)+"%"}}/>
                  </div>
                  <p>Complete each section in order. Your changes will be published when you reach the final step and save.</p>
                </div>
                {aboutStep===0&&<section className="admin-about-section">
                  <div className="admin-about-section-heading">
                    <div><h3>Page introduction</h3><p>The first message and image visitors see on the About page.</p></div>
                  </div>
                  <div className="admin-about-fields">
                    <label className="admin-about-field wide">Main heading
                      <small>Use a new line to control the heading break. The final line receives the accent styling.</small>
                      <textarea rows={2} value={aboutForm.hero_title} onChange={event=>setAboutForm({...aboutForm,hero_title:event.target.value})} required/>
                    </label>
                    <label className="admin-about-field wide">Introduction
                      <small>A short explanation displayed directly below the main heading.</small>
                      <textarea rows={3} value={aboutForm.hero_description} onChange={event=>setAboutForm({...aboutForm,hero_description:event.target.value})} required/>
                    </label>
                    <div className="admin-about-image-field">
                      <div className="admin-about-image-preview hero">
                        <img src={aboutHeroPreview||aboutForm.hero_image_url||DEFAULT_ABOUT.hero_image_url} alt="About page hero preview"/>
                      </div>
                      <div className="admin-about-image-controls">
                        <b>Main page photo</b>
                        <small>Landscape image · JPG, PNG or WebP · up to 6 MB.</small>
                        <label className="admin-file-control"><ImagePlus size={17}/>{aboutHeroFile?aboutHeroFile.name:"Choose a replacement image"}<input key={"hero-"+aboutFileInputKey} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={event=>{const file=event.target.files?.[0]||null;try{if(file)validateMediaFile(file);setAboutHeroFile(file);setError("");}catch(caught){setAboutHeroFile(null);setAboutFileInputKey(value=>value+1);setError(caught instanceof Error?caught.message:"Choose a valid image.");}}}/></label>
                        <div className="admin-about-file-meta">{aboutHeroFile?"Selected · "+formatFileSize(aboutHeroFile.size):"Current image is live until you save a replacement."}</div>
                        <div className="admin-about-file-actions">
                          {aboutForm.hero_image_url&&<a href={aboutForm.hero_image_url} target="_blank" rel="noreferrer">Open current image <ArrowUpRight size={12}/></a>}
                          {aboutForm.hero_image_url!==DEFAULT_ABOUT.hero_image_url&&<button type="button" onClick={()=>{setAboutForm({...aboutForm,hero_image_url:DEFAULT_ABOUT.hero_image_url});setAboutHeroFile(null);setAboutFileInputKey(value=>value+1);}}>Use default image</button>}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>}

                {aboutStep===1&&<section className="admin-about-section">
                  <div className="admin-about-section-heading">
                    <div><h3>Founder story</h3><p>Introduce John and explain the thinking behind the work.</p></div>
                  </div>
                  <div className="admin-about-fields">
                    <label className="admin-about-field wide">Founder heading
                      <small>Use a new line when you want the heading to break.</small>
                      <textarea rows={2} value={aboutForm.founder_heading} onChange={event=>setAboutForm({...aboutForm,founder_heading:event.target.value})} required/>
                    </label>
                    <label className="admin-about-field wide">Story
                      <small>Separate paragraphs with a blank line. Each paragraph appears as a separate block on the page.</small>
                      <textarea rows={8} value={aboutForm.founder_paragraphs.join("\n\n")} onChange={event=>setAboutForm({...aboutForm,founder_paragraphs:event.target.value.split(/\n\s*\n/).map(line=>line.trim()).filter(Boolean)})} required/>
                    </label>
                    <div className="admin-about-image-field">
                      <div className="admin-about-image-preview portrait">
                        <img src={aboutPortraitPreview||aboutForm.portrait_image_url||DEFAULT_ABOUT.portrait_image_url} alt="Founder photo preview"/>
                      </div>
                      <div className="admin-about-image-controls">
                        <b>Founder photo</b>
                        <small>Portrait or landscape image · JPG, PNG or WebP · up to 6 MB.</small>
                        <label className="admin-file-control"><ImagePlus size={17}/>{aboutPortraitFile?aboutPortraitFile.name:"Choose a replacement image"}<input key={"portrait-"+aboutFileInputKey} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={event=>{const file=event.target.files?.[0]||null;try{if(file)validateMediaFile(file);setAboutPortraitFile(file);setError("");}catch(caught){setAboutPortraitFile(null);setAboutFileInputKey(value=>value+1);setError(caught instanceof Error?caught.message:"Choose a valid image.");}}}/></label>
                        <div className="admin-about-file-meta">{aboutPortraitFile?"Selected · "+formatFileSize(aboutPortraitFile.size):"Current image is live until you save a replacement."}</div>
                        <div className="admin-about-file-actions">
                          {aboutForm.portrait_image_url&&<a href={aboutForm.portrait_image_url} target="_blank" rel="noreferrer">Open current image <ArrowUpRight size={12}/></a>}
                          {aboutForm.portrait_image_url!==DEFAULT_ABOUT.portrait_image_url&&<button type="button" onClick={()=>{setAboutForm({...aboutForm,portrait_image_url:DEFAULT_ABOUT.portrait_image_url});setAboutPortraitFile(null);setAboutFileInputKey(value=>value+1);}}>Use default image</button>}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>}

                {aboutStep===2&&<section className="admin-about-section">
                  <div className="admin-about-section-heading">
                    <div><h3>What matters in the work</h3><p>These three points are displayed below the founder story.</p></div>
                  </div>
                  <div className="admin-about-fields">
                    <label className="admin-about-field wide">Section heading
                      <small>The heading above the three value cards.</small>
                      <textarea rows={2} value={aboutForm.values_heading} onChange={event=>setAboutForm({...aboutForm,values_heading:event.target.value})}/>
                    </label>
                    <div className="admin-about-values-grid">
                      {aboutForm.values.slice(0,3).map((item,index)=><div className="admin-about-value-card" key={index}>
                        <label>Title<input value={item.title} onChange={event=>setAboutForm({...aboutForm,values:aboutForm.values.map((value,position)=>position===index?{...value,title:event.target.value}:value)})}/></label>
                        <label>Description<textarea rows={3} value={item.body} onChange={event=>setAboutForm({...aboutForm,values:aboutForm.values.map((value,position)=>position===index?{...value,body:event.target.value}:value)})}/></label>
                      </div>)}
                    </div>
                  </div>
                </section>}

                {aboutStep===3&&<section className="admin-about-section admin-about-pdf-section">
                  <div className="admin-about-section-heading">
                    <div><h3>About PDF</h3><p>Manage the optional document visitors can open or download from the founder section.</p></div>
                  </div>
                  <div className="admin-about-fields">
                    <label className="admin-about-field">Download link title
                      <small>The text used on the public download link.</small>
                      <input value={aboutForm.pdf_title} onChange={event=>setAboutForm({...aboutForm,pdf_title:event.target.value})} placeholder="Download the About PDF"/>
                    </label>
                    <label className="admin-about-field">Short description
                      <small>A sentence explaining what the PDF contains.</small>
                      <input value={aboutForm.pdf_description} onChange={event=>setAboutForm({...aboutForm,pdf_description:event.target.value})} placeholder="A printable introduction to the work."/>
                    </label>
                    <div className="admin-about-pdf-upload">
                      <div className="admin-about-pdf-icon"><FileText size={24}/></div>
                      <div className="admin-about-pdf-copy">
                        <b>{aboutPdfFile?aboutPdfFile.name:aboutForm.pdf_name||"No PDF selected"}</b>
                        <small>{aboutPdfFile?"Selected · "+formatFileSize(aboutPdfFile.size)+" · Ready to upload when you save":aboutForm.pdf_url?"Currently published on the About page":"Choose a PDF, then save the About page to upload and publish it."}</small>
                      </div>
                      <label className="admin-file-control"><Upload size={16}/>{aboutPdfFile?"Choose another PDF":"Choose PDF"}<input key={"pdf-"+aboutFileInputKey} type="file" accept=".pdf,application/pdf" onChange={event=>{const file=event.target.files?.[0]||null;try{if(file)validateMediaFile(file);setAboutPdfFile(file);setError("");}catch(caught){setAboutPdfFile(null);setAboutFileInputKey(value=>value+1);setError(caught instanceof Error?caught.message:"Choose a valid PDF.");}}}/></label>
                      {aboutPdfFile&&<button type="button" className="admin-about-remove-file" onClick={()=>{setAboutPdfFile(null);setAboutFileInputKey(value=>value+1);}}>Clear selection</button>}
                      {!aboutPdfFile&&aboutForm.pdf_url&&<a className="admin-about-pdf-open" href={aboutForm.pdf_url} target="_blank" rel="noreferrer">Open current PDF <ArrowUpRight size={13}/></a>}
                      {aboutForm.pdf_url&&<button type="button" className="admin-about-remove-file" onClick={()=>{setAboutForm({...aboutForm,pdf_url:"",pdf_name:""});setAboutPdfFile(null);setAboutFileInputKey(value=>value+1);}}>Remove from page</button>}
                    </div>
                  </div>
                </section>}

                <div className="admin-about-savebar">
                  <div><span className={"admin-about-save-state"+(aboutHasChanges?" is-dirty":"")}><i aria-hidden="true"/>{aboutHasChanges?"Unsaved changes":"Your page is up to date"}</span></div>
                  <div className={"admin-about-save-actions"+(aboutStep===0?" is-first-step":"")}>
                    <button type="button" className="admin-outline-action" onClick={discardAboutChanges} disabled={busy||!aboutHasChanges}>Discard</button>
                    {aboutStep>0&&<button type="button" className="admin-outline-action" onClick={()=>{setAboutStep(step=>Math.max(0,step-1));setError("");setNotice("");}} disabled={busy}>Back</button>}
                    {aboutStep<3?
                      <button type="button" className="admin-primary" onClick={advanceAboutStep} disabled={busy}>Next <ArrowRight size={16}/></button>:
                      <button type="submit" className="admin-primary" disabled={busy||!aboutHasChanges}>{busy?(aboutPdfFile?"Uploading PDF…":"Saving page…"):"Save About page"} <Check size={16}/></button>
                    }
                  </div>
                </div>
              </form>
            }
          </>}
          {view==="health"&&<SystemHealthPage/>}
          {view==="developer"&&<>
            <section className="admin-panel-card admin-developer-card">
              <div className="admin-panel-heading"><div><h3>John Rish Ladica</h3><p>Website developer</p></div></div>
              <p className="admin-developer-description">For website updates or assistance, contact the developer directly.</p>
              <div className="admin-developer-links">
                <a className="admin-quick-action" href="mailto:hugesmil3@gmail.com"><Mail size={18}/><span><b>Email</b><small>hugesmil3@gmail.com</small></span><ArrowUpRight size={15}/></a>
                <a className="admin-quick-action" href="https://johnrish.site" target="_blank" rel="noreferrer"><Code2 size={18}/><span><b>Portfolio</b><small>johnrish.site</small></span><ArrowUpRight size={15}/></a>
              </div>
            </section>
          </>}
          {dataLoading&&<div className="admin-loading-inline">Updating your website information…</div>}
        </div>
      </section>
    </div>
    {selectedMessage&&<div className="admin-dialog-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setSelectedMessage(null);}}>
      <section className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-message-title"><header><div><h2 id="admin-message-title">{selectedMessage.name}</h2><p>{selectedMessage.email}</p></div><button type="button" className="admin-icon-button" onClick={()=>setSelectedMessage(null)} aria-label="Close message"><X size={18}/></button></header>
        <p className="admin-dialog-message">{selectedMessage.message}</p><footer><a className="admin-primary" href={"mailto:"+selectedMessage.email}>Reply by email <ArrowUpRight size={15}/></a><button type="button" className="admin-outline-action" onClick={()=>setSelectedMessage(null)}>Close</button></footer></section>
    </div>}
  </main>;
}
