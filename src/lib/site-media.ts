export const siteMedia = {
  logo: "/logo.png",
  homeHero: "/f00622c04cfc615b02e777fc45040e58.jpg",
  mountain: "/7abb7f7039c399a096d02814d36706be.jpg",
  nightSky: "/c34648cd9d4470b1b05eab46a5856c72.jpg",
  story: "/315e81e4c3dc2b8e2908946c90d4514e.jpg",
  founder: "/d0b611ade3732427be62683e63671d88.jpg",
  eventPortrait: "/4b2e1c6123a61d78b825f00784085dec.jpg",
} as const;

const localImages = new Map<string, string>(
  Object.values(siteMedia).map((path): [string, string] => [path.slice(1), path]),
);

export function localizePublicImage(source: string | null | undefined, fallback: string): string {
  if (!source) return fallback;
  if (source.startsWith("/") && !source.startsWith("//")) {
    const file = source.split(/[?#]/, 1)[0].split("/").pop() || "";
    return localImages.get(file) || source;
  }
  try {
    const url = new URL(source);
    if (url.hostname === "theprimalrecalibration.com.au") {
      const file = url.pathname.split("/").pop() || "";
      return localImages.get(file) || fallback;
    }
    const storageHost = process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
      : "";
    if (storageHost && url.hostname === storageHost && url.protocol === "https:") return source;
  } catch { return fallback; }
  return fallback;
}

export function siteImageSource(source: string | null | undefined, fallback: string): string {
  const localized = localizePublicImage(source, fallback);
  if (localized.startsWith("/") && !localized.startsWith("//")) return localized;
  try {
    const imageHost = new URL(localized).hostname;
    const storageHost = process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
      : "";
    if (storageHost && imageHost === storageHost) return localized;
  } catch { return fallback; }
  return fallback;
}
