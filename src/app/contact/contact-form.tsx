"use client";
import { FormEvent, useState } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/browser';

export function ContactForm() {
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const [sent,setSent]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=event.currentTarget;
    const data=new FormData(form);
    if(String(data.get('website')||'').trim()) return;
    if(!supabaseBrowser){setNotice('The enquiry form is not configured yet. Please contact the site owner directly.');return;}
    setBusy(true);setNotice('');
    const payload={
      name:String(data.get('name')||'').trim(),
      email:String(data.get('email')||'').trim(),
      phone:String(data.get('phone')||'').trim()||null,
      message:String(data.get('message')||'').trim()
    };
    const {error}=await supabaseBrowser.from('contact_enquiries').insert(payload);
    setBusy(false);
    if(error){setNotice('Your message could not be sent. Please try again in a moment.');return;}
    form.reset();setSent(true);setNotice('Thanks for reaching out. Your message has been received.');
  }
  return <form className="contact-form" onSubmit={submit}>
    {sent&&<div className="form-success"><CheckCircle2 size={22}/><p>{notice}</p></div>}
    <div className="form-row"><label>Your name<input name="name" required minLength={2} maxLength={120} autoComplete="name" placeholder="Name"/></label><label>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com"/></label></div>
    <label>Phone number <span className="optional">(optional)</span><input name="phone" type="tel" autoComplete="tel" placeholder="Best contact number"/></label>
    <label>What would you like to talk about?<textarea name="message" required minLength={10} maxLength={5000} rows={5} placeholder="Share a little about what brings you here..."/></label>
    <label className="honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off"/></label>
    <button className="button button-dark" disabled={busy}>{busy?'Sending…':'Send enquiry'} <ArrowUpRight size={16}/></button>
    {notice&&!sent&&<p className="form-message" role="status">{notice}</p>}
    <p className="form-privacy">Your message is used to respond to your enquiry. Please avoid including sensitive personal or medical information.</p>
  </form>;
}
