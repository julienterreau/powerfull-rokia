import { sanityClient, sanityConfigured } from "@/lib/sanity/client";
import { youtubeSubscribeUrl } from "@/lib/utils";
import { PLAYLIST_DEFAULTS } from "./defaults";

export type SubscriberPageContent = {
  title: string;
  intro: string;
  subscribeUrl: string;
  newsletterLabel: string;
};

/** Public page texts. The playlist id is not here: it lives in the private « private.playlistAccess » document. */
type RawPage = Partial<Record<"title" | "intro" | "channel" | "newsletterLabel", string | null>>;

/** Accepts a playlist address (…?list=ID) or the bare id. */
export function parsePlaylistId(value?: string | null) {
  const input = value?.trim();
  if (!input) return null;
  const fromUrl = input.match(/[?&]list=([A-Za-z0-9_-]+)/);
  if (fromUrl) return fromUrl[1];
  return /^[A-Za-z0-9_-]{12,}$/.test(input) ? input : null;
}

/** Accepts a channel address or an @handle and returns the « subscribe » link. */
export function channelSubscribeUrl(value?: string | null) {
  const input = value?.trim() || PLAYLIST_DEFAULTS.channel;
  if (input.startsWith("@")) return `https://www.youtube.com/${input}?sub_confirmation=1`;
  if (/^https?:\/\//.test(input)) return youtubeSubscribeUrl(input);
  return `https://www.youtube.com/@${input.replace(/^@/, "")}?sub_confirmation=1`;
}

/** A channel id (UC…) gives the « subscribe » link youtube.com/channel/<id>?sub_confirmation=1. */
export function channelIdSubscribeUrl(value?: string | null) {
  const id = value?.trim();
  return id && /^UC[A-Za-z0-9_-]{20,}$/.test(id) ? `https://www.youtube.com/channel/${id}?sub_confirmation=1` : null;
}

const text = (value: string | null | undefined, fallback: string) => value?.trim() || fallback;

export async function getSubscriberPage(): Promise<SubscriberPageContent> {
  let raw: RawPage | null = null;
  if (sanityConfigured()) {
    try {
      raw = await sanityClient().fetch<RawPage | null>(`*[_id == "subscriberPage"][0]{title, intro, channel, newsletterLabel}`);
    } catch (error) {
      console.error("[playlist] lecture de la page Sanity impossible", error instanceof Error ? error.message : error);
    }
  }
  return {
    title: text(raw?.title, PLAYLIST_DEFAULTS.title),
    intro: text(raw?.intro, PLAYLIST_DEFAULTS.intro),
    // The channel id used for the Google check wins over the Studio field.
    subscribeUrl: channelIdSubscribeUrl(process.env.YOUTUBE_CHANNEL_ID) ?? channelSubscribeUrl(raw?.channel),
    newsletterLabel: text(raw?.newsletterLabel, PLAYLIST_DEFAULTS.newsletterLabel),
  };
}
