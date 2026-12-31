import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/Button";
import { getGlobal } from "@/lib/content";
import { PLAYLIST_PATH } from "@/lib/playlist/defaults";

export const metadata: Metadata = { title: "Lien expiré", robots: { index: false } };

export default async function InvalidLinkPage() {
  const global = await getGlobal();
  return (
    <main id="contenu">
      <PageHero global={global} crumb="Playlist abonnés" eyebrow="Playlist abonnés" title="Ce lien n'est plus valable" />
      <section style={{ padding: "0 0 110px" }}>
        <div className="c">
          <div className="frm pl-notice">
            <p>
              Le lien a expiré ou a été remplacé par un e-mail plus récent. Chaque lien reste valable 7 jours, et seul le dernier e-mail reçu fonctionne.
            </p>
            <p>Indiquez de nouveau votre e-mail : vous recevrez un nouveau lien en quelques instants.</p>
            <Button label="Recevoir un nouveau lien" url={PLAYLIST_PATH} />
          </div>
        </div>
      </section>
    </main>
  );
}
