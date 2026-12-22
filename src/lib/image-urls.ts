/** Match local demo artwork and images stored in the site's Supabase media bucket. */
export function isOptimizableSiteImage(source:string|null|undefined):source is string{
  if(!source)return false;
  if(source.startsWith('/')&&!source.startsWith('//'))return true;
  try{
    const imageUrl=new URL(source);
    if(imageUrl.protocol!=="https:")return false;
    const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
    if(!supabaseUrl)return false;
    const storageHost=new URL(supabaseUrl).hostname;
    return imageUrl.hostname===storageHost&&imageUrl.pathname.startsWith("/storage/v1/object/public/site-media/");
  }catch{
    return false;
  }
}

/** Keep supported local paths and Supabase media URLs; never map legacy client assets. */
export function localizeSiteImage(source:string|null|undefined,fallback:string):string{
  return source||fallback;
}
