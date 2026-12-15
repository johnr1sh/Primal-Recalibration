import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export type EntryType="event"|"special"|"article";
export type ContentEntry={
  id:string;entry_type:EntryType;title:string;slug:string;summary:string|null;body:string|null;
  image_url:string|null;pdf_url:string|null;pdf_name:string|null;location:string|null;
  starts_at:string|null;ends_at:string|null;cta_label:string|null;cta_url:string|null;
  seo_title:string|null;seo_description:string|null;published:boolean;published_at:string|null;
  created_at:string;updated_at:string;
};
export type ContentListEntry=Pick<ContentEntry,
  "id"|"entry_type"|"title"|"slug"|"summary"|"image_url"|"location"|"starts_at"|"published_at"|"created_at"|"updated_at"
>&{body?:string|null};

function createPublicSupabaseClient(){
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!url||!key)return null;
  return createClient(url,key,{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}
  });
}

// Public content is deliberately cached separately from authenticated admin data.
// Supabase RLS continues to restrict these anonymous queries to published records.
const getCachedEntries=unstable_cache(
  async(entryType:EntryType,limit:number,includeBody:boolean):Promise<ContentListEntry[]>=>{
    const supabase=createPublicSupabaseClient();if(!supabase)return [];
    const baseQuery=includeBody
      ?supabase.from("content_entries").select("id,entry_type,title,slug,summary,body,image_url,location,starts_at,published_at,created_at,updated_at").eq("entry_type",entryType).eq("published",true)
      :supabase.from("content_entries").select("id,entry_type,title,slug,summary,image_url,location,starts_at,published_at,created_at,updated_at").eq("entry_type",entryType).eq("published",true);
    const orderedQuery=entryType==="event"
      ?baseQuery.or("starts_at.is.null,starts_at.gte."+new Date().toISOString()).order("starts_at",{ascending:true,nullsFirst:false})
      :baseQuery.order("published_at",{ascending:false});
    const {data,error}=await orderedQuery.limit(limit);
    if(error){console.error("Content lookup failed:",error.message);return [];}
    return (data||[]) as ContentListEntry[];
  },
  ["public-content-entries-v1"],
  {revalidate:60,tags:["public-content"]}
);

const getCachedEntry=unstable_cache(
  async(entryType:EntryType,slug:string):Promise<ContentEntry|null>=>{
    const supabase=createPublicSupabaseClient();if(!supabase)return null;
    const {data,error}=await supabase.from("content_entries").select("*").eq("entry_type",entryType).eq("slug",slug).eq("published",true).maybeSingle();
    if(error){console.error("Content lookup failed:",error.message);return null;}
    return (data as ContentEntry|null)??null;
  },
  ["public-content-entry-v1"],
  {revalidate:60,tags:["public-content"]}
);

const getCachedSitePageContent=unstable_cache(
  async(pageKey:string):Promise<Record<string,unknown>|null>=>{
    const supabase=createPublicSupabaseClient();if(!supabase)return null;
    const {data,error}=await supabase.from("site_pages").select("content").eq("page_key",pageKey).eq("published",true).maybeSingle();
    if(error){console.error("Page content lookup failed:",error.message);return null;}
    return (data?.content as Record<string,unknown>|undefined)??null;
  },
  ["public-site-page-content-v1"],
  {revalidate:60,tags:["public-site-pages"]}
);

export async function getEntries(entryType:EntryType,limit=12,includeBody=false):Promise<ContentListEntry[]>{
  return getCachedEntries(entryType,limit,includeBody);
}
export async function getEntry(entryType:EntryType,slug:string):Promise<ContentEntry|null>{
  return getCachedEntry(entryType,slug);
}
export async function getSitePageContent<T extends Record<string,unknown>>(pageKey:string):Promise<T|null>{
  return (await getCachedSitePageContent(pageKey)) as T|null;
}
export function formatDate(value:string|null,options?:Intl.DateTimeFormatOptions){
  if(!value)return "Date to be announced";
  return new Intl.DateTimeFormat("en-AU",{day:"numeric",month:"long",year:"numeric",...options,timeZone:"Australia/Brisbane"}).format(new Date(value));
}
