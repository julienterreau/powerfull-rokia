import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PageHero } from "@/components/layout/PageHero";
import { LockedPlaylist } from "@/components/playlist/LockedPlaylist";
import { SubscribeForm } from "@/components/playlist/SubscribeForm";
import { YoutubeSubscribe } from "@/components/playlist/YoutubeSubscribe";
import { getGlobal } from "@/lib/content";
import { getPlaylistThumbs, getSubscriberPage } from "@/lib/playlist/content";
import { after } from "next/server";
import { purgeInactiveIfDue } from "@/lib/playlist/maintenance";
import { getSubscriber, subscribersConfigured, touchLastSeen } from "@/lib/playlist/subscribers";
import { ACCESS_COOKIE, secretsConfigured, verify } from "@/lib/playlist/tokens";

export const metadata: Metadata = {
  title: "Playlist des abonnés",
  description: "Une sélection de vidéos de Powerfull Rokia réservée aux abonnés, débloquée par e-mail.",
};

/** Access = a validly signed `pr_sub` cookie whose subscriber still exists and is « confirmed ». */
async function confirmedVisitor() {
  const value = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!value || !secretsConfigured() || !subscribersConfigured()) return null;
  const id = verify("access-cookie", value);
  if (!id) return null;
  try {
    const subscriber = await getSubscriber(id);
    return subscriber?.status === "confirmed" ? subscriber : null;
  } catch (error) {
    console.error("[playlist] vérification de l'accès impossible :", error instanceof Error ? error.message : error);
    return null;
  }
}

export default async function PlaylistPage({ searchParams }: { searchParams: Promise<{ bienvenue?: string }> }) {
  const [params, global, page, visitor] = await Promise.all([searchParams, getGlobal(), getSubscriberPage(), confirmedVisitor()]);
  const unlocked = Boolean(visitor);
  // After the response: a visit counts as an interaction, and the daily 3-year purge runs.
  after(async () => {
    if (visitor) await touchLastSeen(visitor).catch((error) => console.error("[playlist] date de visite non enregistrée :", error instanceof Error ? error.message : error));
    await purgeInactiveIfDue();
  });
  const thumbs = unlocked ? [] : await getPlaylistThumbs(page.playlistId);

  return (
    <main id="contenu">
      <PageHero global={global} crumb="Playlist abonnés" eyebrow="Réservé aux abonnés" title={page.title} lead={page.intro} />
      <section style={{ padding: "0 0 110px" }}>
        <div className="c">
          {unlocked ? (
            <div className="pl-open">
              {params.bienvenue === "1" ? (
                <p className="form-ok pl-welcome" role="status">
                  Bienvenue ! Votre adresse est confirmée : la playlist est débloquée sur cet appareil.
                </p>
              ) : null}
              {page.playlistId ? (
                <div className="pl-embed">
                  <iframe
                    title={page.title}
                    src={`https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(page.playlistId)}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <p className="pl-empty">La playlist sera bientôt en ligne. Revenez sur cette page dans quelques jours.</p>
              )}
              <div className="pl-after">
                <div>
                  <h2>Ne manquez aucune vidéo</h2>
                  <p>Abonnez-vous à la chaîne pour être prévenu des nouvelles vidéos et des directs.</p>
                </div>
                <YoutubeSubscribe url={page.subscribeUrl} />
              </div>
            </div>
          ) : (
            <div className="pl-grid">
              <LockedPlaylist thumbs={thumbs} />
              <SubscribeForm consentLabel={page.consentLabel} subscribeUrl={page.subscribeUrl} />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
