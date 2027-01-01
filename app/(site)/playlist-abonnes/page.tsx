import type { Metadata } from "next";
import { cookies } from "next/headers";
import { after } from "next/server";
import { PageHero } from "@/components/layout/PageHero";
import { VerifyStep } from "@/components/playlist/VerifyStep";
import { getGlobal } from "@/lib/content";
import { getSubscriberPage, parsePlaylistId } from "@/lib/playlist/content";
import { googleConfigured } from "@/lib/playlist/google";
import { purgeInactiveIfDue } from "@/lib/playlist/maintenance";
import { getPlaylistAccess, getSubscriber, hasPlaylistAccess, subscribersConfigured, touchLastSeen } from "@/lib/playlist/subscribers";
import { ACCESS_COOKIE, secretsConfigured, verify } from "@/lib/playlist/tokens";

export const metadata: Metadata = {
  title: "Playlist des abonnés",
  description: "Une sélection de vidéos de Powerfull Rokia réservée aux abonnés de la chaîne.",
};

/** The subscriber behind a validly signed `pr_sub` cookie, if the record still exists. */
async function visitorFromCookie() {
  const value = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!value || !secretsConfigured() || !subscribersConfigured()) return null;
  const id = verify("access-cookie", value);
  if (!id) return null;
  try {
    return await getSubscriber(id);
  } catch (error) {
    console.error("[playlist] vérification de l'accès impossible :", error instanceof Error ? error.message : error);
    return null;
  }
}

/** The playlist id, read from the private settings only once access is granted. */
async function playlistId() {
  try {
    return parsePlaylistId((await getPlaylistAccess()).playlistId);
  } catch (error) {
    console.error("[playlist] lecture de la playlist impossible :", error instanceof Error ? error.message : error);
    return null;
  }
}

/** Locked (subscribe + « Continuer avec Google ») until Google confirmed the subscription, then the playlist. */
export default async function PlaylistPage({ searchParams }: { searchParams: Promise<{ abonnement?: string }> }) {
  const [params, global, page, visitor] = await Promise.all([searchParams, getGlobal(), getSubscriberPage(), visitorFromCookie()]);
  const unlocked = hasPlaylistAccess(visitor);
  const listId = unlocked ? await playlistId() : null;
  // After the response: a visit counts as an interaction, and the daily 3-year purge runs.
  after(async () => {
    if (visitor && unlocked) await touchLastSeen(visitor).catch((error) => console.error("[playlist] date de visite non enregistrée :", error instanceof Error ? error.message : error));
    await purgeInactiveIfDue();
  });

  return (
    <main id="contenu">
      <PageHero global={global} crumb="Playlist abonnés" eyebrow="Réservé aux abonnés" title={page.title} lead={page.intro} />
      <section style={{ padding: "0 0 110px" }}>
        <div className="c">
          {unlocked ? (
            <div className="pl-open">
              {params.abonnement === "ok" ? (
                <p className="form-ok pl-welcome" role="status">
                  Merci ! Votre abonnement est vérifié : la playlist est débloquée sur cet appareil.
                </p>
              ) : null}
              {listId ? (
                <div className="pl-embed">
                  <iframe
                    title={page.title}
                    src={`https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(listId)}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <p className="pl-empty">La playlist sera bientôt en ligne. Revenez sur cette page dans quelques jours.</p>
              )}
            </div>
          ) : (
            <VerifyStep subscribeUrl={page.subscribeUrl} newsletterLabel={page.newsletterLabel} status={params.abonnement} available={googleConfigured()} />
          )}
        </div>
      </section>
    </main>
  );
}
