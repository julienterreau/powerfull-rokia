import Link from "next/link";
import { LockedPlaylist } from "./LockedPlaylist";
import { YoutubeSubscribe } from "./YoutubeSubscribe";

/** Outcomes of the Google check, from `?abonnement=` on the return trip. */
const MESSAGES: Record<string, { text: string; alert: boolean }> = {
  non: {
    text: "Aucun abonnement à la chaîne n'a été trouvé sur ce compte Google. Abonnez-vous, puis vérifiez à nouveau. Si vous avez plusieurs comptes ou chaînes, choisissez celui avec lequel vous êtes abonné.",
    alert: true,
  },
  annule: { text: "La vérification a été annulée. Elle est nécessaire pour débloquer la playlist.", alert: true },
  erreur: { text: "La vérification n'a pas abouti. Réessayez dans quelques instants.", alert: true },
  trop: { text: "Trop de tentatives. Réessayez dans quelques minutes.", alert: true },
  indisponible: { text: "La vérification n'est pas encore disponible. Revenez sur cette page dans quelques jours.", alert: true },
};

/** The « G » mark, as Google's sign-in branding guidelines require it. */
function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/**
 * The locked page: subscribe to the channel, then « Continuer avec Google » confirms the
 * subscription (and gives the verified address). The announcements box is optional.
 */
export function VerifyStep({ subscribeUrl, newsletterLabel, status, available }: { subscribeUrl: string; newsletterLabel: string; status?: string; available: boolean }) {
  const message = status ? MESSAGES[status] : undefined;
  return (
    <div className="pl-grid">
      <LockedPlaylist label="Playlist réservée aux abonnés" hint="Abonnez-vous, puis vérifiez votre abonnement" />
      <div className="frm pl-form pl-gate">
        {message ? (
          <p className="form-err pl-step-err" role="alert">
            {message.text}
          </p>
        ) : null}
        <h2>Débloquer la playlist</h2>
        <p className="pl-form-lead">Elle est réservée aux abonnés de la chaîne Powerfull Rokia. Deux étapes suffisent.</p>
        <ol className="pl-steps">
          <li>
            <span className="pl-step-label">Abonnez-vous à la chaîne, si ce n&apos;est pas déjà fait.</span>
            <YoutubeSubscribe url={subscribeUrl} className="pl-step-btn" />
          </li>
          <li>
            <span className="pl-step-label">Vérifiez votre abonnement avec le compte Google de votre chaîne YouTube.</span>
            {available ? (
              <form method="post" action="/api/abonnes/google" className="pl-google">
                <label className="pl-optin">
                  <input type="checkbox" name="newsletter" />
                  <span>
                    {newsletterLabel} <em>(facultatif)</em>
                  </span>
                </label>
                <button type="submit" className="gsi-btn">
                  <GoogleMark />
                  <span>Continuer avec Google</span>
                </button>
              </form>
            ) : (
              <p className="pl-privacy">La vérification sera disponible très prochainement.</p>
            )}
          </li>
        </ol>
        <p className="pl-privacy">
          Google nous transmet votre adresse e-mail et nous indique si vous êtes abonné à la chaîne. Nous ne gardons aucun accès à votre compte.{" "}
          <Link href="/confidentialite">Politique de confidentialité</Link>
        </p>
      </div>
    </div>
  );
}
