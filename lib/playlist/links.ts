import { env } from "@/lib/env";

/** The site's absolute base URL, without a trailing slash. */
const siteUrl = () => env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");

export const playlistLinks = {
  site: siteUrl,
};
