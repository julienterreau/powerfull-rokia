import { PLAYLIST_PATH } from "@/lib/playlist/defaults";
import { Button } from "../ui/Button";

/** Banner on the Vidéos page, under the live stream. */
export function PlaylistTeaser() {
  return (
    <div className="pl-teaser">
      <div>
        <h3>La playlist des abonnés</h3>
        <p>Une sélection de vidéos réservée aux abonnés, débloquée gratuitement avec votre e-mail.</p>
      </div>
      <Button label="Débloquer la playlist" url={PLAYLIST_PATH} />
    </div>
  );
}
