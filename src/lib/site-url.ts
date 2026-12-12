/** Turn an env value into a clean origin, or "" if it is empty or not a valid address.
 *  Tolerates stray quotes, spaces and a missing "https://". */
function clean(v: string | undefined) {
  const s = (v || "").trim().replace(/^["']+|["']+$/g, "").trim();
  if (!s) return "";
  try {
    return new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`).origin;
  } catch {
    return "";
  }
}

/** Live address: NEXT_PUBLIC_SITE_URL, else Vercel's production domain, else "". */
export const SITE_URL =
  clean(process.env.NEXT_PUBLIC_SITE_URL) ||
  clean(process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL) ||
  clean(process.env.VERCEL_PROJECT_PRODUCTION_URL);
