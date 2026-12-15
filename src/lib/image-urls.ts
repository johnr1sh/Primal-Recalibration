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

/**
 * Reuse a matching image already stored in /public when a content record
 * still points to the original Primal Recalibration media URL.
 * Other URLs are left untouched so existing Supabase/customer images continue
 * to work through the native-image fallback.
 */
export function localizeSiteImage(
  source:string|null|undefined,
  fallback:string
):string{
  if(!source)return fallback;
  if(source.startsWith('/')&&!source.startsWith('//'))return source;

  try{
    const imageUrl=new URL(source);
    const filename=imageUrl.pathname.split('/').filter(Boolean).pop();
    const localImages:Record<string,string>={
      '4b2e1c6123a61d78b825f00784085dec.jpg':'/4b2e1c6123a61d78b825f00784085dec.jpg',
      '7abb7f7039c399a096d02814d36706be.jpg':'/7abb7f7039c399a096d02814d36706be.jpg',
      'c34648cd9d4470b1b05eab46a5856c72.jpg':'/c34648cd9d4470b1b05eab46a5856c72.jpg',
    };
    if(imageUrl.hostname==='theprimalrecalibration.com.au'&&filename&&localImages[filename]){
      return localImages[filename];
    }
  }catch{
    // Keep non-standard image sources unchanged for the existing fallback.
  }

  return source||fallback;
}
