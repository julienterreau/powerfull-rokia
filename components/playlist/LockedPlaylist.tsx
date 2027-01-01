import { VIDEO_GRADIENTS } from "@/lib/youtube";
import { LockIcon } from "../ui/icons";

const TILES = 6;

/**
 * Blurred preview of the playlist in the site's colours. Never the real thumbnails: they would
 * give away the ids of the unlisted videos before access is granted.
 */
export function LockedPlaylist({ label = "Playlist réservée aux abonnés", hint = "Abonnez-vous, puis vérifiez votre abonnement" }: { label?: string; hint?: string }) {
  return (
    <div className="pl-locked">
      <div className="pl-thumbs" aria-hidden>
        {Array.from({ length: TILES }, (_, index) => (
          <div className="pl-thumb" key={index} style={{ background: VIDEO_GRADIENTS[index % VIDEO_GRADIENTS.length] }} />
        ))}
      </div>
      <div className="pl-lock">
        <div className="pat" aria-hidden />
        <span className="pl-lock-ic">
          <LockIcon color="#E9D3A3" size={26} />
        </span>
        <p>{label}</p>
        <span>{hint}</span>
      </div>
    </div>
  );
}
