'use client';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, LoaderCircle, Minimize2, Maximize2, Trash2, Send, Sparkles, ListTodo, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';
import { SageMarkdown } from '@/components/sage-markdown';

type Activity={id:string;label:string;detail?:string;status:'completed'|'failed'};
type ChatMessage={id:string;role:'user'|'model';content:string;activity:Activity[];created_at:string};
type TaskStep={id:string;task_id:string;step_order:number;tool_name:string;label:string;status:string;requires_approval:boolean;error?:string|null;result_summary?:string|null;created_at:string;updated_at:string;finished_at?:string|null};
type TaskApproval={id:string;task_id:string;step_id:string;action_summary:string;status:string;requested_at:string;expires_at:string;decided_at?:string|null};
type AdminTask={id:string;title:string;request_text:string;status:string;result_text?:string|null;last_error?:string|null;step_count:number;completed_step_count:number;created_at:string;updated_at:string;finished_at?:string|null;lease_expires_at?:string|null;steps:TaskStep[];approvals:TaskApproval[]};
const CHAT_STATE_KEY='primal-admin-sage-window-v1';
const suggestions=['Show me the bookings that need attention.','Give me a quick overview of the website.','Prepare a draft insight article for the website.'];

function formatTime(value:string){const date=new Date(value);return Number.isFinite(date.getTime())?new Intl.DateTimeFormat('en-AU',{hour:'numeric',minute:'2-digit',timeZone:'Australia/Brisbane'}).format(date):'';}
function workingLabel(message:string){const value=message.toLowerCase();if(value.includes('book'))return 'Checking booking records…';if(value.includes('message')||value.includes('enquir'))return 'Reviewing visitor messages…';if(['post','article','content','offer','event'].some(word=>value.includes(word)))return 'Working with website content…';if(['analytics','traffic','website'].some(word=>value.includes(word)))return 'Reviewing your website data…';return 'Working through your request…';}

export function AdminAiChatbot(){
  const [open,setOpen]=useState(false),[expanded,setExpanded]=useState(false),[hydrated,setHydrated]=useState(false);
  const [messages,setMessages]=useState<ChatMessage[]>([]),[input,setInput]=useState('');
  const [loading,setLoading]=useState(false),[loadingHistory,setLoadingHistory]=useState(true);
  const [notice,setNotice]=useState(''),[activeTask,setActiveTask]=useState('');
  const [tasks,setTasks]=useState<AdminTask[]>([]),[tasksExpanded,setTasksExpanded]=useState(false),[taskBusy,setTaskBusy]=useState('');
  const inputRef=useRef<HTMLTextAreaElement>(null),logRef=useRef<HTMLDivElement>(null),counterRef=useRef(0),requestInFlight=useRef(false);

  useEffect(()=>{
    try{setOpen(window.localStorage.getItem(CHAT_STATE_KEY)==='open');}catch{setOpen(false);}
    setHydrated(true);
    let active=true;
    fetch('/api/admin/assistant',{method:'GET',cache:'no-store'})
      .then(async response=>{const payload=await response.json().catch(()=>({})) as {messages?:ChatMessage[];error?:string};if(!response.ok)throw new Error(payload.error||'The admin assistant could not connect.');if(active)setMessages(Array.isArray(payload.messages)?payload.messages:[]);})
      .catch(error=>{if(active)setNotice(error instanceof Error?error.message:'The admin assistant could not connect.');})
      .finally(()=>{if(active)setLoadingHistory(false);});
    fetch('/api/admin/assistant/tasks',{method:'GET',cache:'no-store'})
      .then(async response=>{const payload=await response.json().catch(()=>({})) as {tasks?:AdminTask[]};if(response.ok&&active){const nextTasks=Array.isArray(payload.tasks)?payload.tasks:[];setTasks(nextTasks);if(nextTasks.some(task=>task.approvals.some(approval=>approval.status==='pending'&&new Date(approval.expires_at).getTime()>Date.now())))setTasksExpanded(true);}})
      .catch(()=>{if(active)setNotice(current=>current||'Task history is temporarily unavailable. Your chat history is still saved.');});
    return()=>{active=false;};
  },[]);
  useEffect(()=>{if(!hydrated)return;try{window.localStorage.setItem(CHAT_STATE_KEY,open?'open':'minimized');}catch{/* Local state is optional. */}},[open,hydrated]);
  useEffect(()=>{if(open)logRef.current?.scrollTo({top:logRef.current.scrollHeight,behavior:'smooth'});},[messages,loading,open]);
  useEffect(()=>{
    const hasPendingApproval=tasks.some(task=>task.approvals.some(approval=>approval.status==='pending'&&new Date(approval.expires_at).getTime()>Date.now()));
    if(open&&hasPendingApproval)logRef.current?.scrollTo({top:0,behavior:'smooth'});
  },[tasks,open]);
  useEffect(()=>{if(!open)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[open]);

  async function refreshHistory(){
    setLoadingHistory(true);
    try{
      const response=await fetch('/api/admin/assistant',{method:'GET',cache:'no-store',headers:{'Cache-Control':'no-cache'}});
      const payload=await response.json().catch(()=>({})) as {messages?:ChatMessage[];error?:string};
      if(!response.ok)throw new Error(payload.error||'Sage could not restore the saved conversation.');
      if(!Array.isArray(payload.messages))throw new Error('Sage returned an invalid conversation history.');
      setMessages(payload.messages);
      setNotice('');
    }catch(error){setNotice(error instanceof Error?error.message:'Sage could not restore the saved conversation.');}
    finally{setLoadingHistory(false);}
  }

  async function refreshTasks(){
    const response=await fetch('/api/admin/assistant/tasks',{method:'GET',cache:'no-store'});
    const payload=await response.json().catch(()=>({})) as {tasks?:AdminTask[];error?:string};
    if(!response.ok)throw new Error(payload.error||'Task history could not be refreshed.');
    const nextTasks=Array.isArray(payload.tasks)?payload.tasks:[];
    setTasks(nextTasks);
    if(nextTasks.some(task=>task.approvals.some(approval=>approval.status==='pending'&&new Date(approval.expires_at).getTime()>Date.now()))){
      setTasksExpanded(true);
    }
  }

  async function performTaskAction(task:AdminTask,action:'approve'|'reject'|'resume'|'cancel',approvalId?:string){
    if(action==='resume'){void sendMessage('Continue the interrupted task. Recover only unfinished work and do not repeat completed steps.',task.id);return;}
    const key=task.id+':'+action+(approvalId||'');
    if(taskBusy)return;
    if(action==='cancel'&&!window.confirm('Cancel this task? Completed operations will remain completed.'))return;
    if(action==='reject'&&!window.confirm('Reject this action? Sage will not execute it.'))return;
    setTaskBusy(key);setNotice('');
    try{
      const response=await fetch('/api/admin/assistant/tasks',{
        method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
        body:JSON.stringify({taskId:task.id,action,approvalId})
      });
      const payload=await response.json().catch(()=>({})) as {error?:string;message?:string;resumed?:number;skipped?:number;awaitingApproval?:number};
      if(!response.ok)throw new Error(payload.error||'The task action could not be completed.');
      await refreshTasks();
      const chatResponse=await fetch('/api/admin/assistant',{method:'GET',cache:'no-store'});
      const chatPayload=await chatResponse.json().catch(()=>({})) as {messages?:ChatMessage[]};
      if(chatResponse.ok&&Array.isArray(chatPayload.messages))setMessages(chatPayload.messages);
      const detail=action==='approve'?'Approved action executed.':action==='reject'?'Action rejected.':'Task cancelled.';
      setNotice(payload.message||detail);
    }catch(error){setNotice(error instanceof Error?error.message:'The task action could not be completed.');}
    finally{setTaskBusy('');}
  }

  async function sendMessage(value:string,resumeTaskId?:string){
    const message=value.trim();if(!message||loading||requestInFlight.current||message.length>1500)return;
    requestInFlight.current=true;
    setInput('');setNotice('');setActiveTask(workingLabel(message));setLoading(true);
    const temporaryId='pending-'+(++counterRef.current);
    const temporary:ChatMessage={id:temporaryId,role:'user',content:message,activity:[],created_at:new Date().toISOString()};
    setMessages(current=>[...current,temporary]);
    try{
      const response=await fetch('/api/admin/assistant',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({message,requestId:window.crypto.randomUUID(),...(resumeTaskId?{resumeTaskId}:{})})});
      const payload=await response.json().catch(()=>({})) as {userMessage?:ChatMessage;assistantMessage?:ChatMessage;error?:string};
      if(!response.ok||!payload.assistantMessage)throw new Error(payload.error||'Sage could not complete that request. Please try again.');
      setMessages(current=>[...current.filter(item=>item.id!==temporaryId),payload.userMessage||temporary,payload.assistantMessage!]);
      await refreshTasks();
    }catch(error){
      const failure=error instanceof Error?error.message:'Sage could not complete that request. Please try again.';
      // The server may have saved the message before the connection was interrupted. Reconcile
      // from the authoritative conversation instead of silently discarding the user's request.
      try{
        const historyResponse=await fetch('/api/admin/assistant',{method:'GET',cache:'no-store'});
        const historyPayload=await historyResponse.json().catch(()=>({})) as {messages?:ChatMessage[]};
        if(historyResponse.ok&&Array.isArray(historyPayload.messages))setMessages(historyPayload.messages);
        else setMessages(current=>current.filter(item=>item.id!==temporaryId));
        await refreshTasks().catch(()=>{});
      }catch{setMessages(current=>current.filter(item=>item.id!==temporaryId));}
      setNotice(failure+' Sage’s saved conversation has been checked; review the latest activity before retrying.');
    }
    finally{requestInFlight.current=false;setLoading(false);setActiveTask('');inputRef.current?.focus();}
  }
  function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();void sendMessage(input);}
  async function clearConversation(){
    if(loading||!window.confirm('Clear Sage’s saved conversation from this admin account?'))return;
    setNotice('');
    try{const response=await fetch('/api/admin/assistant',{method:'DELETE'});const payload=await response.json().catch(()=>({})) as {error?:string};if(!response.ok)throw new Error(payload.error||'The conversation could not be cleared.');setMessages([]);}
    catch(error){setNotice(error instanceof Error?error.message:'The conversation could not be cleared.');}
  }
  const hasConversation=messages.length>0||loading;

  return <div className={'admin-sage-widget'+(expanded&&open?' is-expanded':'')}>
    <button type="button" className="admin-sage-launcher" onClick={()=>{setOpen(true);void refreshHistory();}} aria-label="Open Sage AI admin assistant" title="Open Sage AI"><img src="/assistant-orbit.gif" alt="" aria-hidden="true"/></button>
    {open&&<>
      <button type="button" className="admin-sage-backdrop" onClick={()=>{setExpanded(false);setOpen(false);}} aria-label="Close Sage AI dialog" tabIndex={-1}/>
      <section className="admin-sage-panel" role="dialog" aria-modal="false" aria-label="Sage AI admin assistant">
      <header className="admin-sage-header">
        <img src="/assistant-orbit.gif" alt="" aria-hidden="true"/>
        <div className="admin-sage-title"><b>Sage AI</b><small><i/> Admin assistant · Private workspace</small></div>
        <button type="button" className="admin-sage-head-action" onClick={()=>void clearConversation()} disabled={loading||!messages.length} aria-label="Clear saved conversation" title="Clear saved conversation"><Trash2 size={16}/></button>
        <button type="button" className="admin-sage-head-action" onClick={()=>setExpanded(value=>!value)} aria-label={expanded?'Exit full page':'Open full page'} title={expanded?'Exit full page':'Full page'}>{expanded?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button>
        
      </header>
      <div className="admin-sage-log" ref={logRef} aria-live="polite" aria-relevant="additions text">
        <section className="admin-sage-task-history">
          <button type="button" className="admin-sage-task-toggle" onClick={()=>setTasksExpanded(value=>!value)} aria-expanded={tasksExpanded}>
            <span><ListTodo size={15}/> Task history <small>{tasks.length}</small></span>
            <ChevronDown size={14} className={tasksExpanded?'is-expanded':''}/>
          </button>
          {tasksExpanded&&<div className="admin-sage-task-list">
            {!tasks.length&&<p className="admin-sage-task-empty">Administrative tasks will appear here as Sage works.</p>}
            {tasks.map(task=>{
              const pending=task.approvals.filter(approval=>approval.status==='pending'&&new Date(approval.expires_at).getTime()>Date.now());
              const canResume=['failed','paused'].includes(task.status)||(task.status==='running'&&Boolean(task.lease_expires_at)&&new Date(task.lease_expires_at!).getTime()<=Date.now())||(task.status==='awaiting_approval'&&task.approvals.some(approval=>approval.status==='approved'||(approval.status==='pending'&&new Date(approval.expires_at).getTime()<=Date.now())));
              const busy=taskBusy.startsWith(task.id+':');
              return <article className="admin-sage-task-card" key={task.id}>
                <div className="admin-sage-task-head">
                  <div><b>{task.title}</b><small>{task.completed_step_count}/{task.step_count} steps completed · {task.status.replaceAll('_',' ')}</small></div>
                  <span className={'admin-sage-task-status '+task.status}>{task.status.replaceAll('_',' ')}</span>
                </div>
                {task.steps.length>0&&<ol className="admin-sage-step-list">
                  {task.steps.map(step=><li key={step.id} className={'admin-sage-step '+step.status}>
                    <span className="admin-sage-step-icon">{step.status==='completed'?<CheckCircle2 size={13}/>:step.status==='failed'?<AlertCircle size={13}/>:step.status==='awaiting_approval'?<ShieldCheck size={13}/>:step.status==='running'?<LoaderCircle size={13} className="admin-sage-spin"/>:<span>{step.step_order}</span>}</span>
                    <span><b>{step.label}</b>{step.result_summary&&<small>{step.result_summary}</small>}{step.error&&<small>{step.error}</small>}</span>
                    <small>{step.status.replaceAll('_',' ')}</small>
                  </li>)}
                </ol>}
                {pending.map(approval=><div className="admin-sage-approval" key={approval.id}>
                  <div><ShieldCheck size={16}/><span><b>Approval required</b><small>{approval.action_summary}</small></span></div>
                  <div className="admin-sage-approval-actions">
                    <button type="button" onClick={()=>void performTaskAction(task,'approve',approval.id)} disabled={Boolean(taskBusy)}><CheckCircle2 size={13}/> Approve & run</button>
                    <button type="button" onClick={()=>void performTaskAction(task,'reject',approval.id)} disabled={Boolean(taskBusy)}><XCircle size={13}/> Reject</button>
                  </div>
                </div>)}
                <div className="admin-sage-task-actions">
                  {canResume&&<button type="button" onClick={()=>void performTaskAction(task,'resume')} disabled={Boolean(taskBusy)}><RotateCcw size={13}/> Resume safely</button>}
                  {['running','awaiting_approval','paused','failed'].includes(task.status)&&<button type="button" onClick={()=>void performTaskAction(task,'cancel')} disabled={Boolean(taskBusy)}>Cancel task</button>}
                  {busy&&<small>Updating task…</small>}
                </div>
                {task.last_error&&<p className="admin-sage-task-error">{task.last_error}</p>}
              </article>;
            })}
          </div>}
        </section>
        {!hasConversation&&<div className="admin-sage-welcome"><img src="/assistant-orbit.gif" alt="" aria-hidden="true"/><h3>Hi, I’m Sage.</h3><p>Your admin assistant is ready. I can review bookings and messages, inspect website activity, prepare content drafts and make approved updates from here.</p><div className="admin-sage-suggestions">{suggestions.map(suggestion=><button type="button" key={suggestion} onClick={()=>void sendMessage(suggestion)} disabled={loading||loadingHistory}>{suggestion}<ChevronDown size={13}/></button>)}</div></div>}
        {messages.map(message=><article className={'admin-sage-message '+(message.role==='user'?'is-user':'is-assistant')} key={message.id}>
          {message.role==='model'&&<span className="admin-sage-message-mark"><Sparkles size={13}/></span>}
          <div className="admin-sage-bubble"><SageMarkdown content={message.content}/>
            {message.activity?.length>0&&<div className="admin-sage-activity"><b>What I did</b>{message.activity.map(item=><div className="admin-sage-activity-item" key={item.id}>{item.status==='failed'?<AlertCircle size={14}/>:<CheckCircle2 size={14}/>}<span><strong>{item.label}</strong>{item.detail&&<small>{item.detail}</small>}</span></div>)}</div>}
            <time>{formatTime(message.created_at)}</time>
          </div>
        </article>)}
        {loading&&<div className="admin-sage-working" role="status"><LoaderCircle size={16} className="admin-sage-spin"/><span><b>Sage is working</b><small>{activeTask||'Reviewing your request…'}</small></span></div>}
        {loadingHistory&&!messages.length&&<p className="admin-sage-history-loading">Restoring your saved conversation…</p>}
      </div>
      {notice&&<p className="admin-sage-notice" role="alert">{notice}</p>}
      <form className="admin-sage-composer" onSubmit={submit}>
        <textarea ref={inputRef} value={input} onChange={event=>setInput(event.target.value.slice(0,1500))} onKeyDown={event=>{if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();void sendMessage(input);}}} rows={2} maxLength={1500} placeholder="Ask Sage to review or manage something…" aria-label="Message Sage" disabled={loading||loadingHistory}/>
        <button type="submit" disabled={loading||loadingHistory||!input.trim()} aria-label="Send message" title="Send message">{loading?<LoaderCircle size={18} className="admin-sage-spin"/>:<Send size={17}/>}</button>
      </form>
      <footer className="admin-sage-footer"><span>Admin-only · Changes are recorded in this conversation</span></footer>
      </section>
    </>} 
  </div>;
}
