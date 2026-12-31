import { env } from "@/lib/env";
import { PLAYLIST_PATH } from "./defaults";
import { sign } from "./tokens";

/** Absolute links used in e-mails. */
const siteUrl = () => env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");

export const playlistLinks = {
  site: siteUrl,
  confirm: (token: string) => `${siteUrl()}${PLAYLIST_PATH}/confirmer?token=${encodeURIComponent(token)}`,
  /** Page with the « Confirmer la désinscription » button. */
  unsubscribePage: (subscriberId: string) => `${siteUrl()}${PLAYLIST_PATH}/desinscription?token=${encodeURIComponent(sign("unsubscribe", subscriberId))}`,
  /** One-click endpoint (POST) announced in the List-Unsubscribe header. */
  oneClick: (subscriberId: string) => `${siteUrl()}/api/abonnes/desinscription?token=${encodeURIComponent(sign("unsubscribe", subscriberId))}`,
};
