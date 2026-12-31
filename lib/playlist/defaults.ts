/** Texts used until the client fills in the « Page Playlist abonnés » document in the Studio. */
export const PLAYLIST_DEFAULTS = {
  title: "La playlist des abonnés",
  intro: "Une sélection de vidéos réservée aux abonnés. Indiquez votre prénom et votre e-mail : vous recevrez un lien pour la débloquer.",
  channel: "@powerfullrokia",
  consentLabel:
    "J'accepte de recevoir par e-mail le lien d'accès à la playlist et les annonces des nouvelles vidéos de Powerfull Rokia. Je peux me désinscrire à tout moment.",
  emailSubject: "Votre accès à la playlist des abonnés",
  emailText: "Merci pour votre inscription. Cliquez sur le bouton ci-dessous pour débloquer la playlist des abonnés. Le lien est valable 7 jours.",
} as const;

export const PLAYLIST_PATH = "/playlist-abonnes";
