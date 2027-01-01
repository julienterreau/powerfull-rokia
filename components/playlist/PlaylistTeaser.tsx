import { PLAYLIST_PATH } from "@/lib/playlist/defaults";
import { Button } from "../ui/Button";

/** Banner on the Vidéos page, under the live stream. */
export function PlaylistTeaser() {
  return (
    <div className="pl-teaser">
      <div>
        <h3>
          <span aria-hidden="true">🔒 </span>Accès Réservé aux Abonnés : La Playlist des Roqya Inédites
        </h3>
        <p>En remerciement de votre fidélité, accédez à une sélection exclusive de Roqya puissantes et inédites, introuvables publiquement sur YouTube.</p>
      </div>
      <Button label="Débloquer la playlist" url={PLAYLIST_PATH} />
    </div>
  );
}
