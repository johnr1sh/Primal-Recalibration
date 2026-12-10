"use client";

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { ArrowUpRight, CalendarDays, FileText, Gift, ImagePlus, LogOut, Pencil, Plus, Save, Trash2, X, Inbox } from 'lucide-react';

type Kind='event'|'special'|'article';
type Entry={id:string;entry_type:Kind;title:string;slug:string;summary:string|null;body:string|null;image_url:string|null;location:string|null;starts_at:string|null;ends_at:string|null;cta_label:string|null;cta_url:string|null;seo_title:string|null;seo_description:string|null;published:boolean;published_at:string|null;created_at:string};
type Enquiry={id:string;name:string;email:string;phone:string|null;message:string;status:'new'|'in_progress'|'closed';created_at:string};
const labels:Record<Kind,string>={event:'Events',special:'Specials',article:'Insights'};
const fresh=()=>({title:'',slug:'',summary:'',body:'',image_url:'',location:'',starts_at:'',ends_at:'',cta_label:'',cta_url:'',seo_title:'',seo_description:'',published:false});

export default function AdminPage(){
 const [session,setSession]=useState(false);
 const [authorized,setAuthorized]=useState<boolean|null>(null);
 const [checking,setChecking]=useState(true);
 const [kind,setKind]=useState<Kind>('event');
 const [entries,setEntries]=useState<Entry[]>([]);
 const [enquiries,setEnquiries]=useState<Enquiry[]>([]);
 const [viewEnquiries,setViewEnquiries]=useState(false);
 const [form,setForm]=useState(fresh());
 const [editing,setEditing]=useState<string|null>(null);
 const [imageFile,setImageFile]=useState<File|null>(null);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState('');
 const [editor,setEditor]=useState(false);

 const verify=useCallback(async()=>{
  if(!supabaseBrowser){setAuthorized(false);setChecking(false);return;}
  const {data}=await supabaseBrowser.auth.getSession();
  if(!data.session){setSession(false);setAuthorized(null);setChecking(false);return;}
  setSession(true);
  const {data:allowed,error}=await supabaseBrowser.rpc('is_site_admin');
  setAuthorized(!error&&allowed===true);
  setChecking(false);
 },[]);

 const load=useCallback(async()=>{
  if(!supabaseBrowser||!authorized||viewEnquiries)return;
  const {data,error}=await supabaseBrowser.from('content_entries').select('*').eq('entry_type',kind).order('created_at',{ascending:false});
  if(error)setNotice(error.message);else setEntries((data||[]) as Entry[]);
 },[authorized,kind,viewEnquiries]);

 const loadEnquiries=useCallback(async()=>{
  if(!supabaseBrowser||!authorized||!viewEnquiries)return;
  const {data,error}=await supabaseBrowser.from('contact_enquiries').select('*').order('created_at',{ascending:false});
  if(error)setNotice(error.message);else setEnquiries((data||[]) as Enquiry[]);
 },[authorized,viewEnquiries]);

 useEffect(()=>{
  void verify();
  if(!supabaseBrowser)return;
  const {data:{subscription}}=supabaseBrowser.auth.onAuthStateChange(()=>{void verify();});
  return ()=>subscription.unsubscribe();
 },[verify]);
 useEffect(()=>{void load();},[load]);
 useEffect(()=>{void loadEnquiries();},[loadEnquiries]);

 async function signIn(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!supabaseBrowser)return;
  const data=new FormData(event.currentTarget);setBusy(true);setNotice('');
  const {error}=await supabaseBrowser.auth.signInWithPassword({email:String(data.get('email')),password:String(data.get('password'))});
  setBusy(false);if(error){setNotice(error.message);return;}await verify();
 }
 function createNew(){setForm(fresh());setEditing(null);setImageFile(null);setEditor(true);setNotice('');}
 function edit(entry:Entry){
  setForm({title:entry.title,slug:entry.slug,summary:entry.summary||'',body:entry.body||'',image_url:entry.image_url||'',location:entry.location||'',starts_at:entry.starts_at?new Date(entry.starts_at).toISOString().slice(0,16):'',ends_at:entry.ends_at?new Date(entry.ends_at).toISOString().slice(0,16):'',cta_label:entry.cta_label||'',cta_url:entry.cta_url||'',seo_title:entry.seo_title||'',seo_description:entry.seo_description||'',published:entry.published});
  setEditing(entry.id);setImageFile(null);setEditor(true);setNotice('');
 }
 async function save(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!supabaseBrowser)return;
  setBusy(true);setNotice('');
  try{
   let imageUrl=form.image_url.trim();
   if(imageFile){
    const safe=imageFile.name.toLowerCase().replace(/[^a-z0-9.-]/g,'-');
    const path=kind+'/'+Date.now()+'-'+safe;
    const {error:uploadError}=await supabaseBrowser.storage.from('site-media').upload(path,imageFile,{upsert:true});
    if(uploadError)throw uploadError;
    imageUrl=supabaseBrowser.storage.from('site-media').getPublicUrl(path).data.publicUrl;
   }
   const slug=form.slug.trim()||form.title.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
   const payload={
    entry_type:kind,title:form.title.trim(),slug,summary:form.summary.trim()||null,body:form.body.trim()||null,
    image_url:imageUrl||null,location:kind==='event'?form.location.trim()||null:null,
    starts_at:kind==='event'&&form.starts_at?new Date(form.starts_at).toISOString():null,
    ends_at:kind==='event'&&form.ends_at?new Date(form.ends_at).toISOString():null,
    cta_label:form.cta_label.trim()||null,cta_url:form.cta_url.trim()||null,
    seo_title:form.seo_title.trim()||null,seo_description:form.seo_description.trim()||null,
    published:form.published,published_at:form.published?new Date().toISOString():null
   };
   const result=editing?await supabaseBrowser.from('content_entries').update(payload).eq('id',editing):await supabaseBrowser.from('content_entries').insert(payload);
   if(result.error)throw result.error;
   setNotice(form.published?'Saved and published.':'Saved as a draft.');
   setEditor(false);setEditing(null);setForm(fresh());setImageFile(null);await load();
  }catch(error){setNotice(error instanceof Error?error.message:'Could not save this content.');}
  finally{setBusy(false);}
 }
 async function remove(id:string){
  if(!supabaseBrowser||!window.confirm('Delete this item permanently?'))return;
  const {error}=await supabaseBrowser.from('content_entries').delete().eq('id',id);
  setNotice(error?.message||'Content deleted.');await load();
 }
 async function changeStatus(id:string,status:Enquiry['status']){
  if(!supabaseBrowser)return;
  const {error}=await supabaseBrowser.from('contact_enquiries').update({status}).eq('id',id);
  setNotice(error?.message||'Enquiry status updated.');await loadEnquiries();
 }

 async function signOut(){const client=supabaseBrowser;if(client)await client.auth.signOut();}

 if(checking)return <main className="admin-screen"><div className="admin-loading">Opening the content manager…</div></main>;
 if(!supabaseBrowser)return <main className="admin-screen"><div className="admin-login"><span className="eyebrow">SITE SETUP</span><h1>Content manager</h1><p>Add the Supabase project URL and anon key to the environment variables, then run the database setup script.</p></div></main>;
 if(!session)return <main className="admin-screen"><form className="admin-login" onSubmit={signIn}><span className="eyebrow">THE PRIMAL RECALIBRATION</span><h1>Admin sign in</h1><p>Sign in to update events, specials and insights.</p><label>Email address<input name="email" type="email" required autoComplete="username"/></label><label>Password<input name="password" type="password" required autoComplete="current-password"/></label><button className="button button-dark" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowUpRight size={15}/></button>{notice&&<p className="admin-notice">{notice}</p>}</form></main>;
 if(!authorized)return <main className="admin-screen"><div className="admin-login"><span className="eyebrow">ACCESS CONTROL</span><h1>Admin access required</h1><p>This account is signed in, but it has not been granted website administrator access. Add its user ID to the <code>site_admins</code> table in Supabase.</p><button className="button button-outline" onClick={signOut}><LogOut size={15}/> Sign out</button></div></main>;

 return <main className="admin-screen admin-dashboard">
  <div className="admin-heading"><div><span className="eyebrow">THE PRIMAL RECALIBRATION / ADMIN</span><h1>Content manager</h1><p>Keep the website current without editing code.</p></div><button className="button button-outline" onClick={signOut}><LogOut size={15}/> Sign out</button></div>
  <div className="admin-toolbar"><div className="admin-tabs">
   {(['event','special','article'] as Kind[]).map(item=><button key={item} className={!viewEnquiries&&kind===item?'active':''} onClick={()=>{setKind(item);setViewEnquiries(false);setEditor(false);setNotice('');}}>{item==='event'?<CalendarDays size={16}/>:item==='special'?<Gift size={16}/>:<FileText size={16}/>} {labels[item]}</button>)}
   <button className={viewEnquiries?'active':''} onClick={()=>{setViewEnquiries(true);setEditor(false);setNotice('');}}><Inbox size={16}/> Enquiries</button>
  </div>
  {!viewEnquiries&&<button className="button button-dark" onClick={createNew}><Plus size={16}/> Add {kind==='event'?'event':kind==='special'?'special':'article'}</button>}
  </div>
  {notice&&<div className="admin-message" role="status">{notice}</div>}
  {editor&&!viewEnquiries&&<form className="admin-editor" onSubmit={save}>
   <div className="editor-heading"><div><span className="eyebrow">{editing?'EDIT CONTENT':'NEW CONTENT'}</span><h2>{editing?'Update':'Create'} {kind==='event'?'event':kind==='special'?'special':'article'}</h2></div><button type="button" className="icon-close" onClick={()=>setEditor(false)} aria-label="Close editor"><X size={20}/></button></div>
   <div className="admin-form-grid">
    <label>Title<input required maxLength={180} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
    <label>URL slug<input value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} placeholder="Created from title if left blank"/></label>
    <label className="span-two">Short description<textarea rows={2} maxLength={350} value={form.summary} onChange={e=>setForm({...form,summary:e.target.value})}/></label>
    <label className="span-two">Full content<textarea rows={7} value={form.body} onChange={e=>setForm({...form,body:e.target.value})} placeholder="Write each paragraph on a new line."/></label>
    <label className="span-two image-upload"><span>Cover image</span><span className="upload-box"><ImagePlus size={18}/>{imageFile?imageFile.name:'Choose an image to upload'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setImageFile(e.target.files?.[0]||null)}/></span><input value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})} placeholder="Or paste an image URL"/></label>
    {kind==='event'&&<><label>Start date and time<input type="datetime-local" value={form.starts_at} onChange={e=>setForm({...form,starts_at:e.target.value})}/></label><label>End date and time<input type="datetime-local" value={form.ends_at} onChange={e=>setForm({...form,ends_at:e.target.value})}/></label><label className="span-two">Location<input value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label></>}
    <label>Button label<input value={form.cta_label} onChange={e=>setForm({...form,cta_label:e.target.value})} placeholder="Register / Enquire"/></label>
    <label>Button URL<input value={form.cta_url} onChange={e=>setForm({...form,cta_url:e.target.value})} placeholder="https://..."/></label>
    <label>SEO title<input maxLength={70} value={form.seo_title} onChange={e=>setForm({...form,seo_title:e.target.value})}/></label>
    <label>SEO description<input maxLength={160} value={form.seo_description} onChange={e=>setForm({...form,seo_description:e.target.value})}/></label>
    <label className="publish-toggle"><input type="checkbox" checked={form.published} onChange={e=>setForm({...form,published:e.target.checked})}/> Publish on website</label>
   </div>
   <div className="editor-actions"><button className="button button-dark" disabled={busy}><Save size={16}/>{busy?'Saving…':'Save content'}</button><button type="button" className="button button-outline" onClick={()=>setEditor(false)}>Cancel</button></div>
  </form>}
  <section className="admin-entry-list">
   <div className="admin-list-head"><div><span className="eyebrow">{viewEnquiries?'CONTACT FORM':'CONTENT LIBRARY'}</span><h2>{viewEnquiries?enquiries.length+' enquiries':entries.length+' '+labels[kind].toLowerCase()}</h2></div></div>
   {viewEnquiries?(enquiries.length?enquiries.map(item=><article className="admin-entry enquiry-row" key={item.id}><div className="admin-entry-info"><b>{item.name} · {item.email}</b><small>{new Date(item.created_at).toLocaleString('en-AU')}{item.phone?' · '+item.phone:''}</small><p>{item.message}</p></div><select aria-label="Enquiry status" value={item.status} onChange={e=>changeStatus(item.id,e.target.value as Enquiry['status'])}><option value="new">New</option><option value="in_progress">In progress</option><option value="closed">Closed</option></select></article>):<div className="admin-empty">No enquiries have been received.</div>)
   :(entries.length?entries.map(entry=><article className="admin-entry" key={entry.id}><div className="admin-entry-thumb">{entry.image_url?<img src={entry.image_url} alt=""/>:<span>{kind==='event'?<CalendarDays size={18}/>:kind==='special'?<Gift size={18}/>:<FileText size={18}/>}</span>}</div><div className="admin-entry-info"><b>{entry.title}</b><small>/{kind==='event'?'events':kind==='special'?'specials':'insights'}/{entry.slug}</small><span className={entry.published?'status-published':'status-draft'}>{entry.published?'Published':'Draft'}</span></div><div className="admin-entry-actions"><button onClick={()=>edit(entry)} aria-label={'Edit '+entry.title}><Pencil size={16}/></button><button onClick={()=>remove(entry.id)} aria-label={'Delete '+entry.title}><Trash2 size={16}/></button></div></article>):<div className="admin-empty">Nothing here yet. Add your first {kind==='event'?'event':kind==='special'?'special':'article'} to get started.</div>)}
  </section>
 </main>;
}
