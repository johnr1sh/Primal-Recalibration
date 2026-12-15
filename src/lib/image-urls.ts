/**
 * Match the exact remote image hosts and paths allowed by next.config.ts.
 * Unknown or legacy external URLs should keep using a native <img> fallback.
 */
export function isOptimizableSiteImage(source:string|null|undefined):source is string{
  if(!source)return false;
  if(source.startsWith('/')&&!source.startsWith('//'))return true;
  try{
    const imageUrl=new URL(source);
    if(imageUrl.protocol!=="https:")return false;
    if(imageUrl.hostname==="theprimalrecalibration.com.au"&&imageUrl.pathname.startsWith("/_assets/media/"))return true;
    const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
    if(!supabaseUrl)return false;
    const storageHost=new URL(supabaseUrl).hostname;
    return imageUrl.hostname===storageHost&&imageUrl.pathname.startsWith("/storage/v1/object/public/site-media/");
  }catch{
    return false;
  }
}
