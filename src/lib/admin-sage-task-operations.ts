import { createHash } from 'node:crypto';

type Db=any;
function text(value:unknown,max=500){return typeof value==='string'?value.trim().slice(0,max):'';}
function slugify(value:string){return value.toLowerCase().trim().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,120);}
function validIso(value:string){return value.length<=40&&Number.isFinite(new Date(value).getTime())&&/^\d{4}-\d{2}-\d{2}T/.test(value);}
export async function executeAdminTaskOperation(db:Db,tool:string,args:Record<string,unknown>,userId:string,stepId:string):Promise<{ok:boolean;output?:unknown;error?:string}>{
  try{
    switch(tool){
      case 'create_content_draft':{
        const kind=text(args.entry_type,24),title=text(args.title,160),summary=text(args.summary,500),body=text(args.body,12000),location=text(args.location,160),startsAt=text(args.starts_at,40);
        if(!['event','special','article'].includes(kind)||!title)throw new Error('A valid post type and title are required.');
        if(startsAt&&!validIso(startsAt))throw new Error('The start date is not valid. No draft was created.');
        const {data:existing,error:lookupError}=await db.from('content_entries').select('id,entry_type,title,slug,published,created_at')
          .eq('admin_task_step_id',stepId).maybeSingle();
        if(lookupError)throw lookupError;
        if(existing)return {ok:true,output:{created:true,reused:true,post:existing}};
        const slug=slugify(title);if(!slug)throw new Error('The title needs at least one letter or number.');
        const {data:created,error}=await db.from('content_entries').insert({
          entry_type:kind,title,slug,summary:summary||null,body:body||null,location:location||null,
          starts_at:startsAt||null,published:false,published_at:null,admin_task_step_id:stepId
        }).select('id,entry_type,title,slug,published,created_at').single();
        if(error?.code==='23505')throw new Error('This draft conflicts with an existing title or task operation. Refresh Posts before retrying.');
        if(error)throw error;
        return {ok:true,output:{created:true,post:created}};
      }
      case 'update_booking_status':{
        const id=text(args.booking_id,80),status=text(args.status,24);
        if(!id||!['pending','confirmed','declined','completed'].includes(status))throw new Error('Invalid booking or status.');
        const {data:current,error:readError}=await db.from('contact_enquiries')
          .select('id,name,enquiry_type,message,preferred_at,timezone,booking_status')
          .eq('id',id).maybeSingle();
        if(readError)throw readError;
        if(!current||(current.enquiry_type!=='booking'&&!current.message?.startsWith('BOOKING REQUEST')))throw new Error('The booking could not be found.');
        if(status==='confirmed'&&!current.preferred_at)throw new Error('A booking without a saved preferred time cannot be confirmed.');
        if(current.booking_status===status)return {ok:true,output:{updated:false,reused:true,booking:current}};
        const {data,error}=await db.from('contact_enquiries').update({
          enquiry_type:'booking',booking_status:status,preferred_at:current.preferred_at,timezone:current.timezone||'Australia/Brisbane'
        }).eq('id',id).select('id,name,booking_status,preferred_at').maybeSingle();
        if(error?.code==='23505')throw new Error('That appointment time is already confirmed.');
        if(error)throw error;if(!data)throw new Error('The booking was not updated.');
        return {ok:true,output:{updated:true,booking:data}};
      }
      case 'update_message_status':{
        const id=text(args.message_id,80),status=text(args.status,24);
        if(!id||!['new','in_progress','closed'].includes(status))throw new Error('Invalid message or status.');
        const {data:current,error:readError}=await db.from('contact_enquiries').select('id,name,enquiry_type,message,status').eq('id',id).maybeSingle();
        if(readError)throw readError;
        if(!current||current.enquiry_type==='booking'||current.message?.startsWith('BOOKING REQUEST'))throw new Error('The visitor message could not be found.');
        if(current.status===status)return {ok:true,output:{updated:false,reused:true,message:current}};
        const {data,error}=await db.from('contact_enquiries').update({status}).eq('id',id).select('id,name,status').maybeSingle();
        if(error)throw error;if(!data)throw new Error('The message was not updated.');
        return {ok:true,output:{updated:true,message:data}};
      }
      case 'update_content_entry':{
        const id=text(args.entry_id,80),fields=['title','summary','body','location','starts_at','ends_at'];
        const update:Record<string,unknown>={};
        for(const field of fields){if(args[field]===undefined)continue;const max=field==='title'?160:field==='body'?12000:field==='summary'?500:field==='location'?160:40;const value=text(args[field],max);if(field==='title'&&!value)throw new Error('A post title cannot be empty.');if(['starts_at','ends_at'].includes(field)&&value&&!validIso(value))throw new Error('A supplied date is not valid.');update[field]=value||null;}
        if(!id||!Object.keys(update).length)throw new Error('Choose a post and at least one field to update.');
        const {data:current,error:readError}=await db.from('content_entries').select('id,title').eq('id',id).maybeSingle();
        if(readError)throw readError;if(!current)throw new Error('The post could not be found.');
        if(typeof update.title==='string')update.slug=slugify(update.title);
        const {data,error}=await db.from('content_entries').update(update).eq('id',id).select('id,title,slug,updated_at').maybeSingle();
        if(error?.code==='23505')throw new Error('That title is already in use.');
        if(error)throw error;if(!data)throw new Error('The post was not updated.');
        return {ok:true,output:{updated:true,post:data}};
      }
      case 'set_content_visibility':{
        const id=text(args.entry_id,80),title=text(args.title,160),published=args.published===true;
        if(!id&&!title)throw new Error('Choose a post by ID or exact title.');
        let query=db.from('content_entries').select('id,title,published').limit(1);
        query=id?query.eq('id',id):query.eq('title',title);
        const {data:current,error:readError}=await query.maybeSingle();
        if(readError)throw readError;if(!current)throw new Error('The post could not be found.');
        if(current.published===published)return {ok:true,output:{updated:false,reused:true,post:current}};
        const {data,error}=await db.from('content_entries').update({published,published_at:published?new Date().toISOString():null})
          .eq('id',current.id).select('id,title,published').maybeSingle();
        if(error)throw error;if(!data)throw new Error('The visibility change did not save.');
        return {ok:true,output:{updated:true,post:data}};
      }
      default: throw new Error('This tool cannot be resumed through task recovery.');
    }
  }catch(error){
    return {ok:false,error:error instanceof Error?error.message:'The operation could not be completed.'};
  }
}
