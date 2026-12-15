'use client';

import { FormEvent, useRef, useState } from "react";
import { ArrowUpRight, CheckCircle2, MessageCircle, CalendarDays } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { cleanMultilineText, cleanText } from "@/lib/input";

type FormMode = "booking" | "message";

function getBrisbaneDate(){
  const parts=new Intl.DateTimeFormat("en-AU",{timeZone:"Australia/Brisbane",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const part=(type:string)=>parts.find(item=>item.type===type)?.value||"";
  return part("year")+"-"+part("month")+"-"+part("day");
}

function toBrisbaneIso(date:string,time:string){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t=/^(\d{2}):(\d{2})$/.exec(time);
  if(!m||!t)throw new Error("Choose a valid date and time.");
  const [,y,mo,d]=m;
  const [,h,mi]=t;
  const value=new Date(Date.UTC(+y,+mo-1,+d,+h-10,+mi));
  if(!Number.isFinite(value.getTime())||value.getTime()<=Date.now())throw new Error("Please choose a future date and time.");
  return value.toISOString();
}

export function ContactForm(){
  const [mode,setMode]=useState<FormMode>("booking");
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [sent,setSent]=useState(false);
  const formStarted=useRef(false);
  const minimumDate=getBrisbaneDate();

  function trackStart(){
    if(formStarted.current)return;
    formStarted.current=true;
    window.dispatchEvent(new CustomEvent("primal-analytics-event",{detail:{eventName:"contact_form_started"}}));
    if(mode==="booking")window.dispatchEvent(new CustomEvent("primal-analytics-event",{detail:{eventName:"booking_request_started"}}));
  }

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=event.currentTarget;
    const data=new FormData(form);
    if(String(data.get("website")||"").trim())return;

    if(!supabaseBrowser){
      setSent(false);
      setNotice("The form is temporarily unavailable. Please try again later.");
      return;
    }

    const name=cleanText(String(data.get("name")||""));
    const email=cleanText(String(data.get("email")||"")).toLowerCase();
    const phone=cleanText(String(data.get("phone")||""));
    const topic=cleanMultilineText(String(data.get("topic")||""));

    if(name.length<2||name.length>120||email.length<3||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||phone.length>50||!/^([+0-9().\- ]*)$/.test(phone)||topic.length<10||topic.length>3000){
      setSent(false);
      setNotice("Please check your name, email and message, then try again.");
      return;
    }

    let preferredAt:string|null=null;
    if(mode==="booking"){
      const date=String(data.get("preferred_date")||"");
      const time=String(data.get("preferred_time")||"");
      try{preferredAt=toBrisbaneIso(date,time);}
      catch(caught){
        setSent(false);
        setNotice(caught instanceof Error?caught.message:"Choose a future date and time.");
        return;
      }
    }

    setBusy(true);
    setNotice("");
    setSent(false);

    try{
      const {error}=await supabaseBrowser.from("contact_enquiries").insert({
        name,
        email,
        phone:phone||null,
        message:topic,
        status:"new",
        enquiry_type:mode==="booking"?"booking":"message",
        preferred_at:preferredAt,
        booking_status:mode==="booking"?"pending":null,
        timezone:"Australia/Brisbane"
      });
      if(error)throw error;
      form.reset();
      setSent(true);
      window.dispatchEvent(new CustomEvent("primal-analytics-event",{detail:{eventName:mode==="booking"?"booking_request_submitted":"contact_message_submitted"}}));
      setNotice(mode==="booking"
        ?"Your request has been sent. John will review your preferred time and contact you to confirm the conversation."
        :"Your message has been sent. John will get back to you as soon as he can.");
    }catch{
      setNotice("Your request could not be sent. Please check your connection and try again.");
    }finally{
      setBusy(false);
    }
  }

  return <form className="contact-form" onFocusCapture={(event)=>{if(event.target instanceof HTMLInputElement||event.target instanceof HTMLTextAreaElement)trackStart();}} onSubmit={submit} aria-label="Contact John">
    {sent&&<div className="form-success" role="status" aria-live="polite"><CheckCircle2 size={22}/><p>{notice}</p></div>}

    <div className="contact-form-switch" role="group" aria-label="Choose how to contact John">
      <button type="button" className={mode==="booking"?"active":""} aria-pressed={mode==="booking"} onClick={()=>{setMode("booking");setNotice("");setSent(false);}}>
        <CalendarDays size={17}/><span>Request a conversation</span>
      </button>
      <button type="button" className={mode==="message"?"active":""} aria-pressed={mode==="message"} onClick={()=>{setMode("message");setNotice("");setSent(false);}}>
        <MessageCircle size={17}/><span>Ask a question</span>
      </button>
    </div>

    <div className="contact-form-intro">
      <h3>{mode==="booking"?"Choose a time that suits you.":"What would you like to ask?"}</h3>
      <p>{mode==="booking"
        ?"Send a preferred date and time. John will contact you to confirm the conversation."
        :"Send a note without choosing a date. You do not need to have everything worked out first."}</p>
    </div>

    <div className="form-row">
      <label>Your name<input name="name" required minLength={2} maxLength={120} autoComplete="name" placeholder="Name"/></label>
      <label>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com"/></label>
    </div>
    <label>Phone number <span className="optional">(optional)</span><input name="phone" type="tel" maxLength={50} autoComplete="tel" placeholder="Best contact number"/></label>

    {mode==="booking"&&<>
      <div className="form-row">
        <label>Preferred date<input name="preferred_date" type="date" required min={minimumDate}/></label>
        <label>Preferred time<input name="preferred_time" type="time" required aria-describedby="booking-time-zone"/></label>
      </div>
      <p className="form-privacy" id="booking-time-zone">Please choose a time in Queensland local time (AEST, UTC+10). Your appointment is not confirmed until John contacts you.</p>
    </>}

    <label>{mode==="booking"?"What would you like to talk about?":"Your question"}
      <textarea name="topic" required minLength={10} maxLength={3000} rows={5} placeholder={mode==="booking"?"Share a little about what brings you here...":"Write your question or message here..."}/>
    </label>

    <label className="honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off"/></label>
    <button type="submit" className="button button-dark" disabled={busy}>{busy
      ?(mode==="booking"?"Sending request…":"Sending message…")
      :(mode==="booking"?"Request a conversation":"Send your question")} <ArrowUpRight size={16}/></button>
    {notice&&!sent&&<p className="form-message" role="alert">{notice}</p>}
    <p className="form-privacy">{mode==="booking"
      ?"Your request will appear in the admin panel under Bookings. This is a request, not an automatically confirmed appointment."
      :"Your message will appear in the admin panel under Messages. Please avoid including sensitive personal or medical information."}</p>
  </form>;
}
