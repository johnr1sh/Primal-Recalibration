import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { executeAdminTaskOperation } from '@/lib/admin-sage-task-operations';

export const runtime='nodejs';
export const dynamic='force-dynamic';

type Db=NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;

function json(body:Record<string,unknown>,status=200){
  return NextResponse.json(body,{status,headers:{'Cache-Control':'no-store, max-age=0'}});
}

async function requireAdmin():Promise<{db:Db;userId:string}|NextResponse>{
  const db=await createSupabaseServerClient();
  if(!db)return json({error:'The website database is not configured.'},503);
  const {data,error}=await db.auth.getUser();
  if(error||!data.user)return json({error:'Please sign in to the admin dashboard again.'},401);
  const {data:allowed,error:permissionError}=await db.rpc('is_site_admin');
  if(permissionError||allowed!==true)return json({error:'You do not have permission to manage Sage tasks.'},403);
  return {db,userId:data.user.id};
}

function summarizeStepOutput(value:unknown):string|null{
  if(!value||typeof value!=='object')return null;
  const output=value as Record<string,any>;
  if(output.post?.title)return (output.post.published?'Published':'Saved')+' “'+String(output.post.title).slice(0,100)+'”';
  if(output.booking?.name)return 'Booking '+output.booking.name+' · '+String(output.booking.booking_status||'updated');
  if(output.message?.name)return 'Enquiry '+output.message.name+' · '+String(output.message.status||'updated');
  if(output.updated===true)return 'Record updated successfully.';
  if(output.created===true)return 'Draft created successfully.';
  if(Array.isArray(value))return value.length+' matching record(s) returned.';
  if(typeof output.bookingsAwaitingReview==='number')return output.bookingsAwaitingReview+' pending booking(s), '+output.newMessages+' new message(s), '+output.drafts+' draft(s).';
  const keys=Object.keys(output).slice(0,4);
  return keys.length?keys.map(key=>key.replaceAll('_',' ')).join(', ')+' checked.':null;
}

async function updateTaskSummary(db:Db,taskId:string,userId:string){
  const [{data:steps,error:stepsError},{count:pendingApprovals,error:approvalError}]=await Promise.all([
    db.from('admin_ai_task_steps').select('id,status,lease_expires_at').eq('task_id',taskId).eq('user_id',userId),
    db.from('admin_ai_task_approvals').select('id',{count:'exact',head:true}).eq('task_id',taskId).eq('user_id',userId).eq('status','pending').gte('expires_at',new Date().toISOString())
  ]);
  if(stepsError||approvalError)throw stepsError||approvalError;
  const rows=steps||[];
  const completed=rows.filter(step=>step.status==='completed').length;
  const failed=rows.some(step=>step.status==='failed');
  const running=rows.some(step=>step.status==='running');
  const awaiting=rows.some(step=>step.status==='awaiting_approval')||(pendingApprovals||0)>0;
  const now=new Date().toISOString();
  const status=awaiting?'awaiting_approval':running?'running':failed?'failed':'completed';
  const {error}=await db.from('admin_ai_tasks').update({
    status,step_count:rows.length,completed_step_count:completed,updated_at:now,
    finished_at:status==='completed'||status==='failed'?now:null,
    lease_expires_at:status==='running'?new Date(Date.now()+3*60*1000).toISOString():null
  }).eq('id',taskId).eq('user_id',userId);
  if(error)throw error;
  return {status,stepCount:rows.length,completedStepCount:completed,pendingApprovals:pendingApprovals||0};
}

async function executeApprovedStep(db:Db,step:any,userId:string){
  if(step.status==='completed')return {reused:true,output:step.output};
  if(step.status==='running'&&step.lease_expires_at&&new Date(step.lease_expires_at).getTime()>Date.now()){
    return {busy:true,message:'This approved operation is already running.'};
  }
  const now=new Date().toISOString();
  let claimQuery=db.from('admin_ai_task_steps').update({
    status:'running',attempt_count:(step.attempt_count||0)+1,started_at:now,updated_at:now,
    lease_expires_at:new Date(Date.now()+3*60*1000).toISOString(),approved_by:userId,approved_at:step.approved_at||now,error:null
  }).eq('id',step.id).eq('user_id',userId);
  if(step.status==='running')claimQuery=claimQuery.eq('status','running').or('lease_expires_at.is.null,lease_expires_at.lt.'+now);
  else claimQuery=claimQuery.in('status',['awaiting_approval','failed','planned']);
  const {data:claimed,error:claimError}=await claimQuery.select('*').maybeSingle();
  if(claimError)throw claimError;
  if(!claimed){
    const {data:latest,error}=await db.from('admin_ai_task_steps').select('status,output').eq('id',step.id).eq('user_id',userId).maybeSingle();
    if(error)throw error;
    if(latest?.status==='completed')return {reused:true,output:latest.output};
    throw new Error('This step is already being processed. Refresh task history before trying again.');
  }

  const outcome=await executeAdminTaskOperation(db,claimed.tool_name,claimed.input,claimed.user_id,claimed.id);
  const finishedAt=new Date().toISOString();
  const status=outcome.ok?'completed':'failed';
  const {error:saveError}=await db.from('admin_ai_task_steps').update({
    status,output:outcome.output??null,error:outcome.error??null,
    finished_at:finishedAt,updated_at:finishedAt,lease_expires_at:null
  }).eq('id',claimed.id).eq('user_id',userId);
  if(saveError)throw saveError;
  return outcome;
}

export async function GET(){
  const auth=await requireAdmin();if(auth instanceof NextResponse)return auth;
  const {db,userId}=auth;
  const {data:tasks,error}=await db.from('admin_ai_tasks')
    .select('id,title,request_text,status,result_text,last_error,step_count,completed_step_count,created_at,updated_at,finished_at,lease_expires_at')
    .eq('user_id',userId).order('created_at',{ascending:false}).limit(25);
  if(error)return json({error:'Task history could not be loaded.'},500);
  const ids=(tasks||[]).map(task=>task.id);
  if(!ids.length)return json({tasks:[]});
  const [{data:steps,error:stepError},{data:approvals,error:approvalError}]=await Promise.all([
    db.from('admin_ai_task_steps').select('id,task_id,step_order,tool_name,label,status,requires_approval,error,output,created_at,updated_at,finished_at')
      .eq('user_id',userId).in('task_id',ids).order('step_order',{ascending:true}),
    db.from('admin_ai_task_approvals').select('id,task_id,step_id,action_summary,status,requested_at,expires_at,decided_at,decision_note')
      .eq('user_id',userId).in('task_id',ids).order('requested_at',{ascending:false})
  ]);
  if(stepError||approvalError)return json({error:'Task steps or approval history could not be loaded.'},500);
  return json({tasks:(tasks||[]).map(task=>({
    ...task,
    steps:(steps||[]).filter(step=>step.task_id===task.id).map(step=>({...step,result_summary:summarizeStepOutput(step.output)})),
    approvals:(approvals||[]).filter(approval=>approval.task_id===task.id)
  }))});
}

export async function POST(request:Request){
  const origin=request.headers.get('origin');
  if(origin&&origin!==new URL(request.url).origin)return json({error:'Forbidden request.'},403);
  const auth=await requireAdmin();if(auth instanceof NextResponse)return auth;
  const {db,userId}=auth;
  let body:any;
  try{body=await request.json();}catch{return json({error:'The task action could not be read.'},400);}
  const action=typeof body?.action==='string'?body.action:'';
  const taskId=typeof body?.taskId==='string'?body.taskId:'';
  if(!taskId)return json({error:'A task ID is required.'},400);
  const {data:task,error:taskError}=await db.from('admin_ai_tasks').select('*').eq('id',taskId).eq('user_id',userId).maybeSingle();
  if(taskError)return json({error:'The task could not be loaded.'},500);
  if(!task)return json({error:'That task was not found in this admin account.'},404);

  if(action==='cancel'){
    if(['completed','cancelled'].includes(task.status))return json({taskId,status:task.status});
    const {data:steps,error:stepError}=await db.from('admin_ai_task_steps').select('id,status,lease_expires_at').eq('task_id',taskId).eq('user_id',userId);
    if(stepError)return json({error:'The task steps could not be loaded.'},500);
    if((steps||[]).some(step=>step.status==='running'&&(!step.lease_expires_at||new Date(step.lease_expires_at).getTime()>Date.now())))return json({error:'A step is currently running. Refresh in a moment before cancelling.'},409);
    const now=new Date().toISOString();
    await db.from('admin_ai_task_steps').update({status:'skipped',updated_at:now,finished_at:now}).eq('task_id',taskId).eq('user_id',userId).in('status',['planned','awaiting_approval']);
    await db.from('admin_ai_task_approvals').update({status:'expired',decided_by:userId,decided_at:now,decision_note:'Task cancelled by admin.'}).eq('task_id',taskId).eq('user_id',userId).eq('status','pending');
    const {error}=await db.from('admin_ai_tasks').update({status:'cancelled',updated_at:now,finished_at:now,lease_expires_at:null}).eq('id',taskId).eq('user_id',userId);
    if(error)return json({error:'The task could not be cancelled.'},500);
    return json({taskId,status:'cancelled'});
  }

  if(action==='approve'||action==='reject'){
    const approvalId=typeof body?.approvalId==='string'?body.approvalId:'';
    if(!approvalId)return json({error:'An approval ID is required.'},400);
    const {data:approval,error:approvalError}=await db.from('admin_ai_task_approvals').select('*')
      .eq('id',approvalId).eq('task_id',taskId).eq('user_id',userId).maybeSingle();
    if(approvalError)return json({error:'The approval request could not be loaded.'},500);
    if(!approval)return json({error:'That approval request was not found.'},404);
    if(approval.status==='rejected'||approval.status==='expired')return json({error:'This approval was rejected or expired. It cannot execute.'},409);
    if(approval.status==='pending'&&new Date(approval.expires_at).getTime()<=Date.now())return json({error:'This approval has expired. Resume the task to request a new approval.'},410);
    const now=new Date().toISOString();
    const decision=action==='approve'?'approved':'rejected';
    let decided=approval;
    if(approval.status==='pending'){
      const {data:updatedApproval,error:decisionError}=await db.from('admin_ai_task_approvals').update({
        status:decision,decided_by:userId,decided_at:now,decision_note:action==='reject'?'Rejected by admin.':null
      }).eq('id',approvalId).eq('user_id',userId).eq('status','pending').select('*').maybeSingle();
      if(decisionError)return json({error:'The approval decision could not be saved.'},500);
      if(!updatedApproval)return json({error:'Another request already decided this approval.'},409);
      decided=updatedApproval;
    }else if(approval.status==='approved'&&action==='reject'){
      return json({error:'This action has already been approved and cannot be rejected after approval.'},409);
    }else if(approval.status==='approved'&&action==='approve'){
      // Continue below: the approval is durable, but the operation may not yet be completed.
    }
    const {data:step,error:stepError}=await db.from('admin_ai_task_steps').select('*')
      .eq('id',approval.step_id).eq('task_id',taskId).eq('user_id',userId).maybeSingle();
    if(stepError||!step)return json({error:'The approved task step could not be loaded.'},500);
    if(action==='approve'&&approval.status==='approved'&&step.status!=='completed'){
      const {error:leaseError}=await db.from('admin_ai_tasks').update({
        status:'running',updated_at:now,lease_expires_at:new Date(Date.now()+3*60*1000).toISOString()
      }).eq('id',taskId).eq('user_id',userId);
      if(leaseError)return json({error:'The approved task could not acquire its execution lease.'},500);
    }
    if(action==='reject'){
      await db.from('admin_ai_task_steps').update({status:'skipped',error:'Rejected by admin.',updated_at:now,finished_at:now}).eq('id',step.id).eq('user_id',userId);
      const summary=await updateTaskSummary(db,taskId,userId);
      await db.from('admin_ai_messages').insert({user_id:userId,role:'model',content:'The requested action was rejected. Sage did not execute it.',activity:[]});
      return json({taskId,approvalId,status:'rejected',summary});
    }
    try{
      const outcome=await executeApprovedStep(db,step,userId);
      if((outcome as any)?.busy)return json({error:(outcome as any).message||'This step is already running.',taskId},409);
      const summary=await updateTaskSummary(db,taskId,userId);
      const assistantText=outcome&&!(outcome as any).error
        ? 'Approved and completed: '+approval.action_summary+'. The operation result has been saved in task history.'
        : 'The approval was recorded, but the operation did not complete. Review the task step error and use Resume safely to retry.';
      await db.from('admin_ai_messages').insert({user_id:userId,role:'model',content:assistantText,activity:[]});
      return json({taskId,approvalId,status:'approved',outcome,summary});
    }catch(error){
      const detail=error instanceof Error?error.message:'The approved operation failed.';
      await db.from('admin_ai_task_steps').update({status:'failed',error:detail,updated_at:new Date().toISOString(),finished_at:new Date().toISOString(),lease_expires_at:null}).eq('id',step.id).eq('user_id',userId);
      const summary=await updateTaskSummary(db,taskId,userId);
      return json({error:detail,taskId,summary},500);
    }
  }

  if(action==='resume'){
    if(task.status==='completed')return json({taskId,status:'completed',message:'This task is already complete.'});
    if(task.status==='cancelled')return json({error:'Cancelled tasks cannot be resumed.'},409);
    const {data:steps,error}=await db.from('admin_ai_task_steps').select('*')
      .eq('task_id',taskId).eq('user_id',userId).order('step_order',{ascending:true});
    if(error)return json({error:'Task steps could not be loaded.'},500);
    let resumed=0,skipped=0,awaitingApproval=0;
    for(const step of steps||[]){
      if(step.status==='completed'||step.status==='skipped') { skipped+=1;continue; }
      if(step.status==='awaiting_approval'){
        const {data:approval}=await db.from('admin_ai_task_approvals').select('id,status,expires_at')
          .eq('step_id',step.id).eq('user_id',userId).maybeSingle();
        if(approval?.status==='pending'&&new Date(approval.expires_at).getTime()>Date.now()){awaitingApproval+=1;continue;}
        if(approval?.status==='approved'){
          const outcome=await executeApprovedStep(db,step,userId);
          if(outcome&&!(outcome as any).error)resumed+=1;
        }
        continue;
      }
      if(step.status==='running'&&step.lease_expires_at&&new Date(step.lease_expires_at).getTime()>Date.now()){
        return json({error:'Sage still holds an active execution lease for this step. Try again after its lease expires.'},409);
      }
      if(!['planned','failed','running'].includes(step.status))continue;
      if(step.requires_approval){
        const now=new Date().toISOString();
        const {data:existingApproval}=await db.from('admin_ai_task_approvals').select('id,status,expires_at')
          .eq('step_id',step.id).eq('user_id',userId).maybeSingle();
        if(existingApproval?.status==='approved'){
          const outcome=await executeApprovedStep(db,step,userId);
          if(outcome&&!(outcome as any).error)resumed+=1;
          continue;
        }
        if(existingApproval?.status==='pending'){
          if(new Date(existingApproval.expires_at).getTime()>Date.now()){awaitingApproval+=1;continue;}
          await db.from('admin_ai_task_approvals').update({
            requested_at:now,expires_at:new Date(Date.now()+24*60*60*1000).toISOString()
          }).eq('id',existingApproval.id).eq('user_id',userId).eq('status','pending');
        }else if(existingApproval?.status==='rejected')continue;
        else if(existingApproval?.status==='expired'){
          await db.from('admin_ai_task_approvals').update({status:'pending',requested_at:now,expires_at:new Date(Date.now()+24*60*60*1000).toISOString(),decided_at:null,decided_by:null,decision_note:null})
            .eq('id',existingApproval.id).eq('user_id',userId).eq('status','expired');
        }else if(!existingApproval){
          await db.from('admin_ai_task_approvals').insert({
            task_id:taskId,step_id:step.id,user_id:userId,action_summary:step.label+' · approval required',
            status:'pending',requested_at:now,expires_at:new Date(Date.now()+24*60*60*1000).toISOString()
          });
        }
        await db.from('admin_ai_task_steps').update({status:'awaiting_approval',updated_at:now}).eq('id',step.id).eq('user_id',userId);
        awaitingApproval+=1;continue;
      }
      const outcome=await executeApprovedStep(db,step,userId);
      if(outcome&&!(outcome as any).error)resumed+=1;
    }
    const summary=await updateTaskSummary(db,taskId,userId);
    return json({taskId,status:summary.status,resumed,skipped,awaitingApproval,summary});
  }

  return json({error:'Unsupported task action.'},400);
}
