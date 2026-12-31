import type { PlaylistThumb } from "@/lib/playlist/content";
import { VIDEO_GRADIENTS } from "@/lib/youtube";

const TILES = 6;

function LockIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" fill="#E9D3A3" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="#E9D3A3" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Blurred preview of the playlist. Uses the real thumbnails when the playlist's feed answers,
 * otherwise plain tiles in the site's colours.
 */
export function LockedPlaylist({ thumbs }: { thumbs: PlaylistThumb[] }) {
  const tiles = Array.from({ length: TILES }, (_, index) => thumbs[index] ?? null);
  return (
    <div className="pl-locked">
      <div className="pl-thumbs" aria-hidden>
        {tiles.map((thumb, index) => (
          <div className="pl-thumb" key={index} style={{ background: VIDEO_GRADIENTS[index % VIDEO_GRADIENTS.length] }}>
            {thumb ? <img src={thumb.url} alt="" loading="lazy" /> : null}
          </div>
        ))}
      </div>
      <div className="pl-lock">
        <span className="pl-lock-ic">
          <LockIcon />
        </span>
        <p>Playlist réservée aux abonnés</p>
        <span>Débloquez-la avec votre e-mail</span>
      </div>
    </div>
  );
}
