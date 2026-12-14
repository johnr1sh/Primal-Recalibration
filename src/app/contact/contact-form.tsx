"use client";
import { FormEvent, useState } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/browser";

function getBrisbaneDate(){
  const parts=new Intl.DateTimeFormat("en-AU",{timeZone:"Australia/Brisbane",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const part=(type:string)=>parts.find(item=>item.type===type)?.value||"";
  return part("year")+"-"+part("month")+"-"+part("day");
}
function toBrisbaneIso(date:string,time:string){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date);const t=/^(\d{2}):(\d{2})$/.exec(time);
  if(!m||!t)throw new Error("Choose a valid date and time.");
  const [,y,mo,d]=m;const [,h,mi]=t;const value=new Date(Date.UTC(+y,+mo-1,+d,+h-10,+mi));
  if(!Number.isFinite(value.getTime())||value.getTime()<=Date.now())throw new Error("Please choose a future date and time.");
  return value.toISOString();
}
export function ContactForm(){
  const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");const [sent,setSent]=useState(false);
  const minimumDate=getBrisbaneDate();
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();const form=event.currentTarget;const data=new FormData(form);
    if(String(data.get("website")||"").trim())return;
    if(!supabaseBrowser){setSent(false);setNotice("The booking form is temporarily unavailable. Please try again later.");return;}
    const name=String(data.get("name")||"").trim();const email=String(data.get("email")||"").trim().toLowerCase();
    const phone=String(data.get("phone")||"").trim();const date=String(data.get("preferred_date")||"");
    const time=String(data.get("preferred_time")||"");const topic=String(data.get("topic")||"").trim();
    if(name.length<2||name.length>120||email.length<3||email.length>254||topic.length<10||topic.length>3000){
      setSent(false);setNotice("Please check your name, email and message, then try again.");return;
    }
    let preferredAt:string;try{preferredAt=toBrisbaneIso(date,time);}catch(caught){setSent(false);setNotice(caught instanceof Error?caught.message:"Choose a future date and time.");return;}
    setBusy(true);setNotice("");setSent(false);
    try{
      const {error}=await supabaseBrowser.from("contact_enquiries").insert({
        name,email,phone:phone||null,message:topic,status:"new",enquiry_type:"booking",
        preferred_at:preferredAt,booking_status:"pending",timezone:"Australia/Brisbane"
      });
      if(error)throw error;form.reset();setSent(true);
      setNotice("Your request has been sent. John will review the preferred time and contact you to confirm the conversation.");
    }catch{setNotice("Your request could not be sent. Please check your connection and try again.");}
    finally{setBusy(false);}
  }
  return <form className="contact-form" onSubmit={submit} aria-label="Book a conversation form">
    {sent&&<div className="form-success" role="status" aria-live="polite"><CheckCircle2 size={22}/><p>{notice}</p></div>}
    <div className="form-row"><label>Your name<input name="name" required minLength={2} maxLength={120} autoComplete="name" placeholder="Name"/></label><label>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com"/></label></div>
    <label>Phone number <span className="optional">(optional)</span><input name="phone" type="tel" maxLength={50} autoComplete="tel" placeholder="Best contact number"/></label>
    <div className="form-row"><label>Preferred date<input name="preferred_date" type="date" required min={minimumDate}/></label><label>Preferred time<input name="preferred_time" type="time" required aria-describedby="booking-time-zone"/></label></div>
    <p className="form-privacy" id="booking-time-zone">Please choose a time in Queensland local time (AEST, UTC+10). Your appointment is not confirmed until John contacts you.</p>
    <label>What would you like to talk about?<textarea name="topic" required minLength={10} maxLength={3000} rows={5} placeholder="Share a little about what brings you here..."/></label>
    <label className="honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off"/></label>
    <button type="submit" className="button button-dark" disabled={busy}>{busy?"Sending request…":"Request a conversation"} <ArrowUpRight size={16}/></button>
    {notice&&!sent&&<p className="form-message" role="alert">{notice}</p>}
    <p className="form-privacy">Your request will appear in the admin panel under Bookings. Please avoid including sensitive personal or medical information.</p>
  </form>;
}
