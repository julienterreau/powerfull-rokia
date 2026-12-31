import { sanityClient, sanityConfigured } from "@/lib/sanity/client";
import { youtubeSubscribeUrl } from "@/lib/utils";
import { PLAYLIST_DEFAULTS } from "./defaults";

export type SubscriberPageContent = {
  title: string;
  intro: string;
  playlistId: string | null;
  subscribeUrl: string;
  consentLabel: string;
  emailSubject: string;
  emailText: string;
};

export type PlaylistThumb = { title: string; url: string };

type RawPage = Partial<Record<"title" | "intro" | "playlistId" | "channel" | "consentLabel" | "emailSubject" | "emailText", string | null>>;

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

const text = (value: string | null | undefined, fallback: string) => value?.trim() || fallback;

export async function getSubscriberPage(): Promise<SubscriberPageContent> {
  let raw: RawPage | null = null;
  if (sanityConfigured()) {
    try {
      raw = await sanityClient().fetch<RawPage | null>(`*[_id == "subscriberPage"][0]{title, intro, playlistId, channel, consentLabel, emailSubject, emailText}`);
    } catch (error) {
      console.error("[playlist] lecture de la page Sanity impossible", error instanceof Error ? error.message : error);
    }
  }
  return {
    title: text(raw?.title, PLAYLIST_DEFAULTS.title),
    intro: text(raw?.intro, PLAYLIST_DEFAULTS.intro),
    playlistId: parsePlaylistId(raw?.playlistId),
    subscribeUrl: channelSubscribeUrl(raw?.channel),
    consentLabel: text(raw?.consentLabel, PLAYLIST_DEFAULTS.consentLabel),
    emailSubject: text(raw?.emailSubject, PLAYLIST_DEFAULTS.emailSubject),
    emailText: text(raw?.emailText, PLAYLIST_DEFAULTS.emailText),
  };
}

/**
 * Thumbnails from the playlist's public RSS feed (no API key). Returns an empty list when
 * the feed is unavailable or empty; the page then shows generic tiles instead.
 */
export async function getPlaylistThumbs(playlistId: string | null, limit = 6): Promise<PlaylistThumb[]> {
  if (!playlistId) return [];
  try {
    const response = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`, { next: { revalidate: 1800 } });
    if (!response.ok) return [];
    const xml = await response.text();
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
    return entries.slice(0, limit).flatMap((entry) => {
      const url = entry.match(/<media:thumbnail[^>]*url="([^"]+)"/)?.[1];
      const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
      return url ? [{ url, title }] : [];
    });
  } catch {
    return [];
  }
}
