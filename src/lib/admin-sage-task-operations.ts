import { createHash } from 'node:crypto';

type Db=any;
function text(value:unknown,max=500){return typeof value==='string'?value.trim().slice(0,max):'';}
function slugify(value:string){return value.toLowerCase().trim().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,120);}
function validIso(value:string){return value.length<=40&&Number.isFinite(new Date(value).getTime())&&/^\d{4}-\d{2}-\d{2}T/.test(value);}
export async function executeAdminTaskOperation(db:Db,tool:string,args:Record<string,unknown>,userId:string,stepId:string):Promise<{ok:boolean;output?:unknown;error?:string}>{
  try{
    switch(tool){
      case 'get_dashboard_overview':{
        const queries=await Promise.all([
          db.from('contact_enquiries').select('id',{count:'exact',head:true}).eq('enquiry_type','booking').eq('booking_status','pending'),
          db.from('contact_enquiries').select('id',{count:'exact',head:true}).eq('enquiry_type','booking').eq('booking_status','confirmed'),
          db.from('contact_enquiries').select('id',{count:'exact',head:true}).eq('enquiry_type','message').eq('status','new'),
          db.from('content_entries').select('id',{count:'exact',head:true}).eq('published',true),
          db.from('content_entries').select('id',{count:'exact',head:true}).eq('published',false),
          db.from('website_analytics_events').select('id,event_name',{count:'exact'}).gte('created_at',new Date(Date.now()-30*86400000).toISOString()).limit(5000)
        ]);
        const error=queries.find((row:any)=>row.error)?.error;if(error)throw error;
        const events=queries[5].data||[];
        return {ok:true,output:{bookingsAwaitingReview:queries[0].count??0,confirmedBookings:queries[1].count??0,newMessages:queries[2].count??0,publishedPosts:queries[3].count??0,drafts:queries[4].count??0,consentBasedAnalyticsEventsLast30Days:queries[5].count??events.length,pageViewsLast30Days:events.filter((item:any)=>item.event_name==='page_view').length}};
      }
      case 'list_bookings':{
        const status=text(args.status,24)||'all',query=text(args.query,100).toLowerCase();
        let request=db.from('contact_enquiries').select('id,name,email,phone,message,preferred_at,booking_status,timezone,created_at').eq('enquiry_type','booking').order('created_at',{ascending:false}).limit(80);
        if(status!=='all')request=request.eq('booking_status',status);
        const {data,error}=await request;if(error)throw error;
        const records=(data||[]).filter((item:any)=>!query||[item.name,item.email,item.phone||'',item.message||''].some((value:any)=>String(value).toLowerCase().includes(query))).slice(0,15);
        return {ok:true,output:records};
      }
      case 'list_messages':{
        const status=text(args.status,24)||'all',query=text(args.query,100).toLowerCase();
        let request=db.from('contact_enquiries').select('id,name,email,phone,message,status,created_at').eq('enquiry_type','message').order('created_at',{ascending:false}).limit(80);
        if(status!=='all')request=request.eq('status',status);
        const {data,error}=await request;if(error)throw error;
        const records=(data||[]).filter((item:any)=>!query||[item.name,item.email,item.phone||'',item.message].some((value:any)=>String(value).toLowerCase().includes(query))).slice(0,15);
        return {ok:true,output:records};
      }
      case 'list_content':{
        const kind=text(args.entry_type,24)||'all',visibility=text(args.visibility,24)||'all',query=text(args.query,100).toLowerCase();
        let request=db.from('content_entries').select('id,entry_type,title,slug,summary,body,published,starts_at,updated_at').order('updated_at',{ascending:false}).limit(80);
        if(kind!=='all')request=request.eq('entry_type',kind);
        if(visibility==='published')request=request.eq('published',true);
        if(visibility==='draft')request=request.eq('published',false);
        const {data,error}=await request;if(error)throw error;
        const records=(data||[]).filter((item:any)=>!query||[item.title,item.summary||'',item.body||''].some((value:any)=>String(value).toLowerCase().includes(query))).slice(0,15);
        return {ok:true,output:records};
      }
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
