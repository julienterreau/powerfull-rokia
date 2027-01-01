import { defineArrayMember, defineField, defineType } from "sanity";
import { PLAYLIST_DEFAULTS } from "../../lib/playlist/defaults";

const linkItem = defineType({
  name: "linkItem",
  title: "Lien",
  type: "object",
  fields: [
    defineField({ name: "label", title: "Libellé", type: "string" }),
    defineField({ name: "url", title: "Adresse", type: "string" }),
    defineField({ name: "variant", title: "Style", type: "string" }),
  ],
});

const labeledText = defineType({
  name: "labeledText",
  title: "Libellé",
  type: "object",
  fields: [defineField({ name: "label", title: "Texte", type: "string" })],
});

const seoFields = defineType({
  name: "seoFields",
  title: "SEO",
  type: "object",
  fields: [
    defineField({ name: "metaTitle", title: "Titre", type: "string" }),
    defineField({ name: "metaDescription", title: "Description", type: "text" }),
  ],
});

const contentBlock = defineType({
  name: "contentBlock",
  title: "Bloc",
  type: "object",
  fields: [
    defineField({
      name: "blockType",
      title: "Type",
      type: "string",
      initialValue: "paragraph",
      validation: (rule) => rule.required(),
      options: {
        list: [
          { title: "Paragraphe", value: "paragraph" },
          { title: "Titre", value: "heading" },
          { title: "Citation", value: "quote" },
          { title: "Note", value: "note" },
          { title: "Verset", value: "verse" },
          { title: "Vidéo YouTube", value: "youtube" },
        ],
      },
    }),
    defineField({ name: "text", title: "Texte", type: "text", hidden: ({ parent }) => parent?.blockType === "verse" || parent?.blockType === "youtube" }),
    defineField({ name: "arabic", title: "Arabe", type: "text", hidden: ({ parent }) => parent?.blockType !== "verse" }),
    defineField({ name: "translation", title: "Traduction", type: "text", hidden: ({ parent }) => parent?.blockType !== "verse" }),
    defineField({ name: "reference", title: "Référence", type: "string", hidden: ({ parent }) => parent?.blockType !== "verse" }),
    defineField({ name: "url", title: "Lien YouTube", type: "string", hidden: ({ parent }) => parent?.blockType !== "youtube" }),
    defineField({ name: "title", title: "Titre de la vidéo", type: "string", hidden: ({ parent }) => parent?.blockType !== "youtube" }),
  ],
  preview: {
    select: { title: "text", blockType: "blockType" },
    prepare: ({ title, blockType }) => ({ title: title || "Bloc", subtitle: blockType }),
  },
});

const textItem = defineType({
  name: "textItem",
  title: "Paragraphe",
  type: "object",
  fields: [defineField({ name: "text", title: "Texte", type: "text" })],
  preview: { select: { title: "text" } },
});

const statItem = defineType({
  name: "statItem",
  title: "Chiffre",
  type: "object",
  fields: [
    defineField({ name: "value", title: "Valeur", type: "string" }),
    defineField({ name: "label", title: "Libellé", type: "string" }),
  ],
  preview: { select: { title: "value", subtitle: "label" } },
});

const numberedItem = defineType({
  name: "numberedItem",
  title: "Élément",
  type: "object",
  fields: [
    defineField({ name: "number", title: "Numéro", type: "string" }),
    defineField({ name: "title", title: "Titre", type: "string" }),
    defineField({ name: "text", title: "Texte", type: "text" }),
  ],
  preview: { select: { title: "title", subtitle: "number" } },
});

const stepItem = defineType({
  name: "stepItem",
  title: "Étape",
  type: "object",
  fields: [
    defineField({ name: "number", title: "Numéro", type: "string" }),
    defineField({ name: "title", title: "Titre", type: "string" }),
    defineField({ name: "text", title: "Texte", type: "text" }),
    defineField({ name: "linkLabel", title: "Lien", type: "string" }),
    defineField({ name: "url", title: "Adresse", type: "string" }),
  ],
  preview: { select: { title: "title", subtitle: "number" } },
});

const featureItem = defineType({
  name: "featureItem",
  title: "Argument",
  type: "object",
  fields: [
    defineField({ name: "icon", title: "Icône", type: "string" }),
    defineField({ name: "title", title: "Titre", type: "string" }),
    defineField({ name: "text", title: "Texte", type: "text" }),
  ],
  preview: { select: { title: "title", subtitle: "icon" } },
});

const cardItem = defineType({
  name: "cardItem",
  title: "Carte",
  type: "object",
  fields: [
    defineField({ name: "icon", title: "Icône", type: "string" }),
    defineField({ name: "title", title: "Titre", type: "string" }),
    defineField({ name: "text", title: "Texte", type: "text" }),
    defineField({ name: "label", title: "Libellé", type: "string" }),
    defineField({ name: "url", title: "Adresse", type: "string" }),
    defineField({ name: "action", title: "Action", type: "string" }),
  ],
  preview: { select: { title: "title", label: "label" }, prepare: ({ title, label }) => ({ title: title || label || "Carte" }) },
});

const homeSection = defineType({
  name: "homeSection",
  title: "Section",
  type: "object",
  fields: [
    defineField({ name: "blockType", title: "Type", type: "string" }),
    defineField({ name: "eyebrow", title: "Surtitre", type: "string" }),
    defineField({ name: "badge", title: "Badge", type: "string" }),
    defineField({ name: "title", title: "Titre", type: "string" }),
    defineField({ name: "titleAccent", title: "Accent", type: "string" }),
    defineField({ name: "titleAfter", title: "Texte après le titre", type: "string" }),
    defineField({ name: "lead", title: "Texte", type: "text" }),
    defineField({ name: "text", title: "Paragraphe", type: "text" }),
    defineField({ name: "note", title: "Note", type: "text" }),
    defineField({ name: "forLabel", title: "Libellé des puces", type: "string" }),
    defineField({ name: "enabled", title: "Afficher", type: "boolean" }),
    defineField({ name: "limit", title: "Nombre", type: "number" }),
    defineField({ name: "placeholder", title: "Placeholder", type: "string" }),
    defineField({ name: "button", title: "Bouton", type: "string" }),
    defineField({ name: "previewTitle", title: "Titre de l'aperçu", type: "string" }),
    defineField({ name: "openLabel", title: "Libellé d'ouverture", type: "string" }),
    defineField({ name: "moreLabel", title: "Libellé « plus »", type: "string" }),
    defineField({ name: "ctaLabel", title: "Libellé du lien", type: "string" }),
    defineField({ name: "ctaHref", title: "Adresse du lien", type: "string" }),
    defineField({ name: "arabic", title: "Arabe", type: "text" }),
    defineField({ name: "translation", title: "Traduction", type: "text" }),
    defineField({ name: "reference", title: "Référence", type: "string" }),
    defineField({ name: "chips", title: "Puces", type: "array", of: [defineArrayMember({ type: "labeledText" })] }),
    defineField({ name: "guarantees", title: "Garanties", type: "array", of: [defineArrayMember({ type: "labeledText" })] }),
    defineField({ name: "items", title: "Éléments", type: "array", of: [defineArrayMember({ type: "labeledText" })] }),
    defineField({ name: "checks", title: "Points", type: "array", of: [defineArrayMember({ type: "labeledText" })] }),
    defineField({ name: "primary", title: "Bouton principal", type: "linkItem" }),
    defineField({ name: "secondary", title: "Bouton secondaire", type: "linkItem" }),
    defineField({ name: "cta", title: "Bouton", type: "linkItem" }),
    defineField({
      name: "steps",
      title: "Étapes",
      type: "array",
      of: [defineArrayMember({ type: "stepItem" })],
    }),
    defineField({
      name: "features",
      title: "Arguments",
      type: "array",
      of: [defineArrayMember({ type: "featureItem" })],
    }),
  ],
  preview: {
    select: { blockType: "blockType", title: "title", eyebrow: "eyebrow" },
    prepare: ({ blockType, title, eyebrow }) => ({ title: title || eyebrow || blockType || "Section", subtitle: blockType }),
  },
});

const imageField = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "image",
    options: { hotspot: true },
    fields: [defineField({ name: "alt", title: "Texte alternatif", type: "string" })],
  });

const youtubeEmbed = defineType({
  name: "youtubeEmbed",
  title: "Vidéo YouTube",
  type: "object",
  fields: [
    defineField({
      name: "url",
      title: "Lien YouTube",
      type: "string",
      description: "Collez l'adresse de la vidéo (youtube.com/watch?v=…, youtu.be/…, Shorts).",
      validation: (rule) =>
        rule.required().custom((value) => (typeof value === "string" && /(?:v=|youtu\.be\/|embed\/|shorts\/)[\w-]{11}/.test(value) ? true : "Adresse YouTube non reconnue.")),
    }),
    defineField({ name: "title", title: "Titre de la vidéo", type: "string", description: "Optionnel, pour l'accessibilité." }),
  ],
  preview: {
    select: { title: "title", subtitle: "url" },
    prepare: ({ title, subtitle }) => ({ title: title || "Vidéo YouTube", subtitle }),
  },
});

const richBody = defineField({
  name: "body",
  title: "Contenu",
  type: "array",
  description: "Texte de l'article. Le bouton « + » de la barre d'outils insère une image ou une vidéo YouTube.",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Titre", value: "h2" },
        { title: "Sous-titre", value: "h3" },
        { title: "Citation", value: "blockquote" },
      ],
      lists: [
        { title: "Puces", value: "bullet" },
        { title: "Numéros", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Gras", value: "strong" },
          { title: "Italique", value: "em" },
        ],
        annotations: [
          defineArrayMember({
            name: "link",
            title: "Lien",
            type: "object",
            fields: [defineField({ name: "href", title: "Adresse", type: "string", validation: (rule) => rule.required() })],
          }),
        ],
      },
    }),
    defineArrayMember({
      type: "image",
      title: "Image",
      options: { hotspot: true },
      fields: [
        defineField({ name: "alt", title: "Texte alternatif", type: "string" }),
        defineField({ name: "caption", title: "Légende", type: "string" }),
      ],
    }),
    defineArrayMember({ type: "youtubeEmbed" }),
  ],
});

export const SUBSCRIBER_STATUSES = [
  { title: "En attente", value: "pending" },
  { title: "Confirmé", value: "confirmed" },
];

/**
 * A person who asked for the subscribers' playlist. The site writes every field;
 * in the Studio only the status can be changed. Documents are created by the API
 * with an id starting with "subscriber." so that they are never publicly readable.
 * Unsubscribing deletes the document and adds the address's hash to the opt-out list;
 * documents without any interaction for 3 years are deleted.
 */
const subscriber = defineType({
  name: "subscriber",
  title: "Inscrit",
  type: "document",
  liveEdit: true,
  fields: [
    defineField({ name: "firstName", title: "Prénom", type: "string", readOnly: true }),
    defineField({ name: "email", title: "E-mail", type: "string", readOnly: true }),
    // Legacy of the e-mail confirmation: every record is « confirmed » now.
    defineField({ name: "status", title: "Statut", type: "string", hidden: true, readOnly: true, options: { list: SUBSCRIBER_STATUSES } }),
    defineField({
      name: "consent",
      title: "Consentement",
      type: "object",
      readOnly: true,
      fields: [
        defineField({ name: "given", title: "Accepté", type: "boolean" }),
        defineField({ name: "text", title: "Texte accepté", type: "text", rows: 3 }),
        defineField({ name: "at", title: "Accepté le", type: "datetime" }),
      ],
    }),
    defineField({ name: "subscribedAt", title: "Inscrit le", type: "datetime", readOnly: true }),
    defineField({ name: "confirmedAt", title: "Confirmé le", type: "datetime", readOnly: true }),
    defineField({ name: "source", title: "Origine", type: "string", readOnly: true, options: { list: [{ title: "Formulaire e-mail (ancien)", value: "playlist" }, { title: "Connexion Google", value: "google" }] } }),
    defineField({ name: "tokenHash", title: "Lien", type: "string", hidden: true, readOnly: true }),
    defineField({ name: "tokenExpiresAt", title: "Lien valable jusqu'au", type: "datetime", hidden: true, readOnly: true }),
    defineField({ name: "lastEmailAt", title: "Dernier e-mail", type: "datetime", hidden: true, readOnly: true }),
    defineField({ name: "lastSeenAt", title: "Dernière visite de la playlist", type: "datetime", readOnly: true }),
    defineField({
      name: "youtubeVerifiedAt",
      title: "Abonnement YouTube vérifié le",
      type: "datetime",
      readOnly: true,
      description: "Date à laquelle Google a confirmé l'abonnement à la chaîne.",
    }),
    defineField({
      name: "manualAccess",
      title: "Accès validé par l'admin",
      type: "boolean",
      initialValue: false,
      description:
        "Garde la playlist débloquée même sans abonnement vérifié. Pour une personne qui n'a jamais utilisé « Continuer avec Google », ajoutez plutôt son adresse dans « Accès à la playlist ».",
    }),
    defineField({ name: "newsletter", title: "Annonces par e-mail", type: "boolean", readOnly: true, description: "A coché « Recevoir les nouvelles vidéos par e-mail »." }),
  ],
  orderings: [{ title: "Date d'inscription", name: "subscribedAtDesc", by: [{ field: "subscribedAt", direction: "desc" }] }],
  preview: {
    select: { firstName: "firstName", email: "email", status: "status", verified: "youtubeVerifiedAt", manual: "manualAccess" },
    prepare: ({ firstName, email, status, verified, manual }) => {
      const label = SUBSCRIBER_STATUSES.find((item) => item.value === status)?.title ?? status;
      const access = verified ? "Abonnement vérifié" : manual ? "Accès validé par l'admin" : "Abonnement non vérifié";
      return { title: firstName ? `${firstName} — ${email}` : email, subtitle: status === "pending" ? `${label} · ${access}` : access };
    },
  },
});

/**
 * Opt-out list: the SHA-256 hash of an address that unsubscribed, so that it is never written
 * to again. Nothing else is kept. Signing up again and confirming removes the entry.
 */
const emailSuppression = defineType({
  name: "emailSuppression",
  title: "Adresse en opposition",
  type: "document",
  liveEdit: true,
  readOnly: true,
  fields: [
    defineField({ name: "emailHash", title: "Empreinte de l'e-mail (SHA-256)", type: "string" }),
    defineField({ name: "addedAt", title: "Ajoutée le", type: "datetime" }),
  ],
  orderings: [{ title: "Date", name: "addedAtDesc", by: [{ field: "addedAt", direction: "desc" }] }],
  preview: {
    select: { addedAt: "addedAt", hash: "emailHash" },
    prepare: ({ addedAt, hash }) => ({
      title: addedAt ? `Désinscription du ${new Date(addedAt).toLocaleDateString("fr-FR")}` : "Adresse en opposition",
      subtitle: hash ? `${String(hash).slice(0, 16)}…` : undefined,
    }),
  },
});

const subscriberPage = defineType({
  name: "subscriberPage",
  title: "Page Playlist abonnés",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Titre", type: "string", initialValue: PLAYLIST_DEFAULTS.title }),
    defineField({ name: "intro", title: "Texte d'introduction", type: "text", rows: 4, initialValue: PLAYLIST_DEFAULTS.intro }),
    defineField({
      name: "channel",
      title: "Chaîne YouTube",
      type: "string",
      description: "Adresse de la chaîne ou @identifiant, pour le bouton « S'abonner à la chaîne ». Remplacé par YOUTUBE_CHANNEL_ID s'il est défini sur le serveur.",
      initialValue: PLAYLIST_DEFAULTS.channel,
    }),
    defineField({
      name: "newsletterLabel",
      title: "Texte de la case « annonces par e-mail »",
      type: "text",
      rows: 3,
      description: "Case facultative au-dessus du bouton Google. Ce texte exact est enregistré avec chaque accord.",
      initialValue: PLAYLIST_DEFAULTS.newsletterLabel,
    }),
  ],
  preview: { prepare: () => ({ title: "Page Playlist abonnés" }) },
});

/**
 * Private settings of the playlist. The document id starts with « private. », so, unlike the
 * page texts above, it can never be read without a token: the playlist id stays hidden.
 */
const playlistAccess = defineType({
  name: "playlistAccess",
  title: "Accès à la playlist",
  type: "document",
  fields: [
    defineField({
      name: "playlistId",
      title: "Playlist YouTube",
      type: "string",
      description: "Collez l'adresse de la playlist (youtube.com/playlist?list=…) ou seulement son identifiant. Une playlist « non répertoriée » fonctionne. Elle n'est montrée qu'aux abonnés vérifiés.",
      validation: (rule) =>
        rule.custom((value) => (!value || /(?:list=)?[A-Za-z0-9_-]{12,}/.test(value) ? true : "Adresse de playlist non reconnue.")),
    }),
    defineField({
      name: "manualEmails",
      title: "Accès sans vérification d'abonnement",
      type: "array",
      of: [defineArrayMember({ type: "string", validation: (rule) => rule.email().error("Adresse e-mail non valide.") })],
      description:
        "Adresses Google qui débloquent la playlist avec « Continuer avec Google », même sans abonnement : le propriétaire de la chaîne, un accès offert… Le propriétaire n'est pas abonné à sa propre chaîne.",
    }),
  ],
  preview: { prepare: () => ({ title: "Accès à la playlist" }) },
});

export const schemaTypes = [
  linkItem,
  youtubeEmbed,
  labeledText,
  seoFields,
  contentBlock,
  textItem,
  statItem,
  numberedItem,
  stepItem,
  featureItem,
  cardItem,
  homeSection,
  defineType({
    name: "siteSettings",
    title: "Site",
    type: "document",
    fields: [
      defineField({
        name: "email",
        title: "E-mail du site",
        type: "string",
        description: "Cette adresse est utilisée partout : le pied de page, les mentions légales et la page de confidentialité.",
        validation: (rule) => rule.required().email(),
      }),
      defineField({ name: "siteName", title: "Nom du site", type: "string", hidden: true }),
      defineField({ name: "baseline", title: "Baseline", type: "text", hidden: true }),
      defineField({ name: "youtubeUrl", title: "URL YouTube", type: "string", hidden: true }),
      defineField({ name: "youtubeHandle", title: "Chaîne YouTube", type: "string", hidden: true }),
      defineField({ name: "disclaimer", title: "Mention", type: "text", hidden: true }),
      defineField({ name: "callWidgetEnabled", title: "Bouton d'appel", type: "boolean", hidden: true }),
      defineField({ name: "logo", title: "Logo", type: "image", hidden: true }),
      defineField({ name: "menu", title: "Menu", type: "array", of: [defineArrayMember({ type: "linkItem" })], hidden: true }),
      defineField({ name: "discover", title: "Pied de page — découvrir", type: "array", of: [defineArrayMember({ type: "linkItem" })], hidden: true }),
      defineField({ name: "aboutLinks", title: "Pied de page — à propos", type: "array", of: [defineArrayMember({ type: "linkItem" })], hidden: true }),
      defineField({ name: "legal", title: "Pied de page — légal", type: "array", of: [defineArrayMember({ type: "linkItem" })], hidden: true }),
      defineField({ name: "seo", title: "SEO", type: "seoFields", hidden: true }),
    ],
  }),
  defineType({
    name: "homePage",
    title: "Accueil",
    type: "document",
    fields: [
      defineField({ name: "seo", title: "SEO", type: "seoFields" }),
      defineField({ name: "sections", title: "Sections", type: "array", of: [defineArrayMember({ type: "homeSection" })] }),
    ],
  }),
  defineType({
    name: "aboutPage",
    title: "À propos",
    type: "document",
    fields: [
      defineField({ name: "crumb", title: "Fil d'Ariane", type: "string" }),
      defineField({ name: "eyebrow", title: "Surtitre", type: "string" }),
      defineField({ name: "title", title: "Titre", type: "string" }),
      defineField({ name: "titleAccent", title: "Accent", type: "string" }),
      defineField({ name: "titleAfter", title: "Après le titre", type: "string" }),
      defineField({ name: "lead", title: "Introduction", type: "text" }),
      defineField({ name: "storyEyebrow", title: "Histoire — surtitre", type: "string" }),
      defineField({ name: "storyTitle", title: "Histoire — titre", type: "string" }),
      defineField({ name: "storyAccent", title: "Histoire — accent", type: "string" }),
      defineField({ name: "story", title: "Histoire", type: "array", of: [defineArrayMember({ type: "textItem" })] }),
      defineField({ name: "storyCta", title: "Histoire — bouton", type: "linkItem" }),
      imageField("photo", "Photo"),
      defineField({ name: "photoLabel", title: "Légende de la photo", type: "string" }),
      defineField({ name: "stats", title: "Chiffres", type: "array", of: [defineArrayMember({ type: "statItem" })] }),
      defineField({ name: "valuesEyebrow", title: "Valeurs — surtitre", type: "string" }),
      defineField({ name: "valuesTitle", title: "Valeurs — titre", type: "string" }),
      defineField({ name: "valuesAccent", title: "Valeurs — accent", type: "string" }),
      defineField({ name: "values", title: "Valeurs", type: "array", of: [defineArrayMember({ type: "numberedItem" })] }),
      defineField({ name: "disclaimerTitle", title: "Mention — titre", type: "string" }),
      defineField({ name: "disclaimer", title: "Mention", type: "text" }),
      defineField({ name: "ctaTitle", title: "Appel — titre", type: "string" }),
      defineField({ name: "ctaLead", title: "Appel — texte", type: "text" }),
      defineField({ name: "ctaPrimary", title: "Bouton principal", type: "linkItem" }),
      defineField({ name: "ctaSecondary", title: "Bouton secondaire", type: "linkItem" }),
      defineField({ name: "seo", title: "SEO", type: "seoFields" }),
    ],
  }),
  defineType({
    name: "category",
    title: "Catégorie",
    type: "document",
    fields: [
      defineField({ name: "name", title: "Nom", type: "string" }),
      defineField({ name: "slug", title: "Slug", type: "string" }),
      defineField({ name: "color", title: "Couleur", type: "string" }),
    ],
  }),
  defineType({
    name: "article",
    title: "Article",
    type: "document",
    groups: [
      { name: "content", title: "Article", default: true },
      { name: "publication", title: "Publication" },
      { name: "seo", title: "SEO" },
    ],
    fields: [
      defineField({ name: "title", title: "Titre", type: "string", group: "content", validation: (rule) => rule.required() }),
      defineField({
        name: "slug",
        title: "Adresse",
        type: "slug",
        group: "content",
        options: { source: "title", maxLength: 96 },
        description: "Cliquez sur « Générer » : l'adresse est créée depuis le titre (/blog/…).",
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: "excerpt",
        title: "Chapô",
        type: "text",
        rows: 3,
        group: "content",
        description: "Quelques lignes d'introduction, affichées sur les cartes et en haut de l'article. Optionnel.",
        validation: (rule) => rule.max(300).warning("Un chapô court se lit mieux sur les cartes."),
      }),
      { ...richBody, group: "content" },
      defineField({
        name: "content",
        title: "Ancien contenu (blocs)",
        type: "array",
        group: "content",
        description: "Ancien format. Il n'est affiché que si « Contenu » est vide : recopiez le texte dans « Contenu » puis videz ce champ.",
        of: [defineArrayMember({ type: "contentBlock" })],
        hidden: ({ value }) => !Array.isArray(value) || value.length === 0,
      }),
      defineField({
        ...imageField("cover", "Image de couverture"),
        group: "publication",
        description: "Affichée sur la page d'accueil, dans la liste du blog et en haut de l'article.",
      }),
      defineField({ name: "category", title: "Catégorie", type: "reference", group: "publication", to: [{ type: "category" }] }),
      defineField({ name: "featured", title: "À la une", type: "boolean", group: "publication", initialValue: false }),
      defineField({ name: "author", title: "Auteur", type: "string", group: "publication", initialValue: "Powerfull Rokia" }),
      defineField({
        name: "publishedAt",
        title: "Date de publication",
        type: "datetime",
        group: "publication",
        initialValue: () => new Date().toISOString(),
      }),
      defineField({ name: "seo", title: "SEO", type: "seoFields", group: "seo", description: "Optionnel : par défaut, le titre et le chapô sont utilisés." }),
    ],
    orderings: [{ title: "Date de publication", name: "publishedAtDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
    preview: {
      select: { title: "title", subtitle: "excerpt", media: "cover" },
      prepare: ({ title, subtitle, media }) => ({ title: title || "Sans titre", subtitle, media }),
    },
  }),
  defineType({
    name: "video",
    title: "Vidéo",
    type: "document",
    fields: [
      defineField({ name: "title", title: "Titre", type: "string" }),
      defineField({ name: "youtubeUrl", title: "Lien YouTube", type: "string", description: "Collez l'adresse de la vidéo YouTube." }),
      defineField({ name: "duration", title: "Durée", type: "string" }),
      defineField({ name: "description", title: "Description", type: "text" }),
      defineField({ name: "category", title: "Catégorie", type: "reference", to: [{ type: "category" }] }),
      imageField("thumbnail", "Miniature"),
      defineField({ name: "gradient", title: "Fond de secours", type: "string" }),
      defineField({ name: "featured", title: "À la une", type: "boolean" }),
      defineField({ name: "publishedAt", title: "Date", type: "datetime" }),
    ],
  }),
  defineType({
    name: "testimonial",
    title: "Témoignage",
    type: "document",
    fields: [
      defineField({ name: "handle", title: "Pseudo", type: "string" }),
      defineField({ name: "text", title: "Texte", type: "text" }),
      defineField({ name: "url", title: "Lien", type: "string" }),
      defineField({ name: "visible", title: "Visible", type: "boolean" }),
      defineField({ name: "order", title: "Ordre", type: "number" }),
    ],
  }),
  defineType({
    name: "faqItem",
    title: "Question",
    type: "document",
    fields: [
      defineField({ name: "question", title: "Question", type: "string" }),
      defineField({ name: "answer", title: "Réponse", type: "text" }),
      defineField({ name: "order", title: "Ordre", type: "number" }),
      defineField({ name: "showOnHome", title: "Afficher sur l'accueil", type: "boolean", description: "Cochez pour montrer cette question sur la page d'accueil." }),
    ],
    preview: { select: { title: "question" } },
  }),
  defineType({
    name: "diagnosticAudio",
    title: "Audio de diagnostic",
    type: "document",
    fields: [
      defineField({ name: "title", title: "Titre", type: "string" }),
      defineField({ name: "order", title: "Ordre", type: "number" }),
      defineField({ name: "isActive", title: "Actif", type: "boolean" }),
      defineField({ name: "file", title: "Fichier audio", type: "file" }),
    ],
  }),
  defineType({
    name: "diagnosticResult",
    title: "Tranche de résultat",
    type: "document",
    fields: [
      defineField({ name: "minScore", title: "Score minimum", type: "number" }),
      defineField({ name: "maxScore", title: "Score maximum", type: "number" }),
      defineField({ name: "title", title: "Titre", type: "string" }),
      defineField({ name: "text", title: "Texte", type: "text" }),
    ],
  }),
  defineType({
    name: "diagnosticSubmission",
    title: "Soumission du diagnostic",
    type: "document",
    fields: [
      defineField({ name: "name", title: "Nom", type: "string" }),
      defineField({ name: "email", title: "E-mail", type: "string" }),
      defineField({ name: "answers", title: "Réponses", type: "text" }),
      defineField({ name: "score", title: "Score", type: "number" }),
      defineField({ name: "submittedAt", title: "Envoyé le", type: "datetime" }),
    ],
    preview: { select: { title: "name", subtitle: "email" } },
  }),
  defineType({
    name: "guestbookEntry",
    title: "Avis",
    type: "document",
    fields: [
      defineField({ name: "authorName", title: "Nom", type: "string" }),
      defineField({ name: "message", title: "Message", type: "text" }),
      defineField({ name: "fromClient", title: "Réponse du site", type: "boolean" }),
      defineField({ name: "parent", title: "Réponse à", type: "reference", to: [{ type: "guestbookEntry" }] }),
    ],
    preview: { select: { title: "authorName", subtitle: "message" } },
  }),
  defineType({
    name: "guestbookReaction",
    title: "Réaction",
    type: "document",
    fields: [
      defineField({ name: "entry", title: "Avis", type: "reference", to: [{ type: "guestbookEntry" }] }),
      defineField({ name: "emoji", title: "Emoji", type: "string" }),
      defineField({ name: "visitorId", title: "Visiteur", type: "string" }),
    ],
  }),
  defineType({
    name: "contactMessage",
    title: "Message",
    type: "document",
    fields: [
      defineField({ name: "name", title: "Nom", type: "string" }),
      defineField({ name: "email", title: "E-mail", type: "string" }),
      defineField({ name: "subject", title: "Sujet", type: "string" }),
      defineField({ name: "message", title: "Message", type: "text" }),
      defineField({ name: "consent", title: "Consentement", type: "boolean" }),
    ],
  }),
  defineType({
    name: "newsletterSubscriber",
    title: "Abonné",
    type: "document",
    fields: [
      defineField({ name: "email", title: "E-mail", type: "string" }),
      defineField({ name: "source", title: "Origine", type: "string", options: { list: [{ title: "Blog", value: "blog" }, { title: "Podcast", value: "podcast" }] } }),
    ],
    preview: { select: { title: "email", subtitle: "source" } },
  }),
  defineType({
    name: "legalPage",
    title: "Page légale",
    type: "document",
    fields: [
      defineField({ name: "title", title: "Titre", type: "string", validation: (rule) => rule.required() }),
      defineField({
        name: "slug",
        title: "Adresse",
        type: "string",
        description: "Devient l'adresse de la page. Exemple : mentions-legales. N'utilisez pas blog, videos, diagnostic, a-propos ou temoignages.",
        validation: (rule) => rule.required(),
      }),
      defineField({ name: "eyebrow", title: "Surtitre", type: "string" }),
      defineField({ name: "lead", title: "Introduction", type: "text" }),
      defineField({ name: "content", title: "Contenu", type: "array", of: [defineArrayMember({ type: "contentBlock" })] }),
      defineField({ name: "seo", title: "SEO", type: "seoFields" }),
    ],
    preview: { select: { title: "title", subtitle: "slug" } },
  }),
  defineType({
    name: "pageSettings",
    title: "Page",
    type: "document",
    fields: [
      defineField({ name: "crumb", title: "Fil d'Ariane", type: "string" }),
      defineField({ name: "eyebrow", title: "Surtitre", type: "string" }),
      defineField({ name: "title", title: "Titre", type: "string" }),
      defineField({ name: "titleAccent", title: "Accent", type: "string" }),
      defineField({ name: "lead", title: "Introduction", type: "text" }),
      defineField({ name: "guarantees", title: "Garanties", type: "array", of: [defineArrayMember({ type: "labeledText" })] }),
      defineField({ name: "tipsEyebrow", title: "Conseils — surtitre", type: "string" }),
      defineField({ name: "tipsTitle", title: "Conseils — titre", type: "string" }),
      defineField({ name: "tipsAccent", title: "Conseils — accent", type: "string" }),
      defineField({ name: "tips", title: "Conseils", type: "array", of: [defineArrayMember({ type: "numberedItem" })] }),
      defineField({ name: "toolEyebrow", title: "Outil — surtitre", type: "string" }),
      defineField({ name: "toolTitle", title: "Outil — titre", type: "string" }),
      defineField({ name: "toolAccent", title: "Outil — accent", type: "string" }),
      defineField({ name: "nameLabel", title: "Libellé du nom", type: "string" }),
      defineField({ name: "emailLabel", title: "Libellé de l'e-mail", type: "string" }),
      defineField({ name: "subjectLabel", title: "Libellé du sujet", type: "string" }),
      defineField({ name: "messageLabel", title: "Libellé du message", type: "string" }),
      defineField({ name: "namePlaceholder", title: "Placeholder du nom", type: "string" }),
      defineField({ name: "emailPlaceholder", title: "Placeholder de l'e-mail", type: "string" }),
      defineField({ name: "subjectPlaceholder", title: "Placeholder du sujet", type: "string" }),
      defineField({ name: "messagePlaceholder", title: "Placeholder du message", type: "string" }),
      defineField({ name: "progressLabel", title: "Libellé de progression", type: "string" }),
      defineField({ name: "yesLabel", title: "Libellé oui", type: "string" }),
      defineField({ name: "noLabel", title: "Libellé non", type: "string" }),
      defineField({ name: "submitLabel", title: "Libellé d'envoi", type: "string" }),
      defineField({ name: "confidential", title: "Mention confidentielle", type: "string" }),
      defineField({ name: "moreLabel", title: "Libellé « plus »", type: "string" }),
      defineField({ name: "resultNote", title: "Note de résultat", type: "text" }),
      defineField({ name: "readLabel", title: "Libellé de lecture", type: "string" }),
      defineField({ name: "featuredLabel", title: "Libellé à la une", type: "string" }),
      defineField({ name: "loadMore", title: "Libellé charger plus", type: "string" }),
      defineField({ name: "newsletterTitle", title: "Newsletter — titre", type: "string" }),
      defineField({ name: "newsletterText", title: "Newsletter — texte", type: "text" }),
      defineField({ name: "newsletterPlaceholder", title: "Newsletter — placeholder", type: "string" }),
      defineField({ name: "newsletterButton", title: "Newsletter — bouton", type: "string" }),
      defineField({ name: "empty", title: "Liste vide", type: "string" }),
      defineField({ name: "latestLabel", title: "Libellé dernière vidéo", type: "string" }),
      defineField({ name: "watchLabel", title: "Libellé regarder", type: "string" }),
      defineField({ name: "allLabel", title: "Libellé tout voir", type: "string" }),
      defineField({ name: "allUrl", title: "Adresse tout voir", type: "string" }),
      defineField({ name: "bannerTitle", title: "Bannière — titre", type: "string" }),
      defineField({ name: "bannerText", title: "Bannière — texte", type: "text" }),
      defineField({ name: "bannerCta", title: "Bannière — bouton", type: "linkItem" }),
      defineField({ name: "filters", title: "Filtres", type: "array", of: [defineArrayMember({ type: "labeledText" })] }),
      defineField({ name: "cards", title: "Cartes", type: "array", of: [defineArrayMember({ type: "cardItem" })] }),
      defineField({ name: "formTitle", title: "Formulaire — titre", type: "string" }),
      defineField({ name: "consent", title: "Consentement", type: "text" }),
      defineField({ name: "submit", title: "Bouton d'envoi", type: "string" }),
      defineField({ name: "success", title: "Message de succès", type: "string" }),
      defineField({ name: "faqEyebrow", title: "FAQ — surtitre", type: "string" }),
      defineField({ name: "faqTitle", title: "FAQ — titre", type: "string" }),
      defineField({ name: "faqAccent", title: "FAQ — accent", type: "string" }),
      defineField({ name: "seo", title: "SEO", type: "seoFields" }),
    ],
  }),
  subscriber,
  emailSuppression,
  subscriberPage,
  playlistAccess,
];
