import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/Button";
import { getGlobal } from "@/lib/content";

export const metadata: Metadata = { title: "Désinscription", robots: { index: false } };

type Search = { token?: string; ok?: string; erreur?: string };

/** Opening the link changes nothing: the visitor confirms with the button (POST). */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<Search> }) {
  const [params, global] = await Promise.all([searchParams, getGlobal()]);
  const token = params.token?.slice(0, 300);

  return (
    <main id="contenu">
      <PageHero global={global} crumb="Désinscription" eyebrow="Playlist abonnés" title={params.ok ? "Vous êtes désinscrit" : "Se désinscrire"} />
      <section style={{ padding: "0 0 110px" }}>
        <div className="c">
          <div className="frm pl-notice">
            {params.ok ? (
              <>
                <p role="status">C&apos;est fait : vous ne recevrez plus d&apos;e-mails de Powerfull Rokia. Votre accord est effacé, et seule une empreinte de votre adresse est gardée dans notre liste d&apos;opposition, pour ne plus jamais vous écrire. Si vous aviez débloqué la playlist, votre accès est conservé.</p>
                <p>Vous pourrez redemander les annonces à tout moment depuis la page de la playlist.</p>
                <Button label="Retour à l'accueil" url="/" variant="outline" />
              </>
            ) : params.erreur || !token ? (
              <>
                <p role="alert">Ce lien de désinscription n&apos;est pas valide. Utilisez le lien « Se désinscrire » présent en bas de nos e-mails.</p>
                <p>
                  Vous pouvez aussi nous écrire à <a href={`mailto:${global.email}`}>{global.email}</a> : nous supprimerons votre inscription.
                </p>
              </>
            ) : (
              <form method="post" action="/api/abonnes/desinscription">
                <input type="hidden" name="token" value={token} />
                <p>Vous ne recevrez plus d&apos;e-mails de notre part et votre accord sera effacé. Si vous avez débloqué la playlist des abonnés, vous y gardez accès.</p>
                <button className="btn bp" type="submit">
                  Confirmer la désinscription
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
