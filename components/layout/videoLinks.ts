import { PLAYLIST_PATH } from "@/lib/playlist/defaults";
import { isActive } from "@/lib/utils";

/** The menu item that opens the « Vidéos » sub-menu. */
export const VIDEOS_URL = "/videos";

export type VideoLink = { label: string; url: string; lock?: boolean; current?: (pathname: string) => boolean };

export const VIDEO_LINKS: VideoLink[] = [
  { label: "Dernières vidéos", url: VIDEOS_URL, current: (pathname) => pathname === VIDEOS_URL },
  { label: "Le direct", url: `${VIDEOS_URL}#direct` },
  { label: "Playlist des abonnés", url: PLAYLIST_PATH, lock: true, current: (pathname) => isActive(pathname, PLAYLIST_PATH) },
];

/** « Vidéos » lights up on any of the pages its sub-menu leads to. */
export function videosActive(pathname: string) {
  return isActive(pathname, VIDEOS_URL) || isActive(pathname, PLAYLIST_PATH);
}
