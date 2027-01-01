import { frFRLocale } from "@sanity/locale-fr-fr";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import type { StructureResolver } from "sanity/structure";
import { ExportSubscribers } from "./sanity/ExportSubscribers";
import { schemaTypes } from "./sanity/schemaTypes";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID || "missing-project-id";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.SANITY_DATASET || "production";

const singleton = (id: string, type: string, title: string) => (structure: Parameters<StructureResolver>[0]) =>
  structure.listItem().title(title).child(structure.document().schemaType(type).documentId(id).title(title));

const ACCESS = `(defined(youtubeVerifiedAt) || manualAccess == true)`;

/** Subscribers, newest first. */
const SUBSCRIBER_LISTS = [
  { id: "inscrits-tous", title: "Tous les inscrits", filter: `_type == "subscriber"` },
  { id: "inscrits-acces", title: "Accès débloqué", filter: `_type == "subscriber" && ${ACCESS}` },
  { id: "inscrits-annonces", title: "Annonces par e-mail", filter: `_type == "subscriber" && newsletter == true` },
  { id: "inscrits-sans-acces", title: "Sans accès (anciennes inscriptions)", filter: `_type == "subscriber" && !${ACCESS}` },
];

const subscriberList = (list: (typeof SUBSCRIBER_LISTS)[number]) => (structure: Parameters<StructureResolver>[0]) =>
  structure
    .listItem()
    .id(list.id)
    .title(list.title)
    .child(
      structure
        .documentList()
        .id(list.id)
        .title(list.title)
        .apiVersion("2026-10-22")
        .schemaType("subscriber")
        .filter(list.filter)
        .defaultOrdering([{ field: "subscribedAt", direction: "desc" }])
        .initialValueTemplates([]),
    );

export default defineConfig({
  name: "powerfull-rokia",
  title: "Powerfull Rokia",
  projectId,
  dataset,
  basePath: "/studio",
  plugins: [
    structureTool({
      structure: (structure) =>
        structure
          .list()
          .title("Contenu")
          .items([
            singleton("site", "siteSettings", "E-mail")(structure),
            structure.divider(),
            structure.documentTypeListItem("article").title("Articles"),
            structure.documentTypeListItem("category").title("Catégories"),
            structure.documentTypeListItem("diagnosticAudio").title("Audios de diagnostic"),
            structure.documentTypeListItem("faqItem").title("FAQ"),
            structure.documentTypeListItem("legalPage").title("Pages légales"),
            structure.divider(),
            structure.documentTypeListItem("guestbookEntry").title("Livre d'or"),
            structure.documentTypeListItem("newsletterSubscriber").title("Newsletter"),
            structure.documentTypeListItem("diagnosticSubmission").title("Diagnostics envoyés"),
            structure.divider(),
            singleton("subscriberPage", "subscriberPage", "Page Playlist abonnés")(structure),
            singleton("private.playlistAccess", "playlistAccess", "Accès à la playlist")(structure),
            structure
              .listItem()
              .title("Inscrits (playlist)")
              .child(
                structure
                  .list()
                  .title("Inscrits")
                  .items([
                    ...SUBSCRIBER_LISTS.map((list) => subscriberList(list)(structure)),
                    structure.divider(),
                    structure
                      .listItem()
                      .title("Liste d'opposition")
                      .child(
                        structure
                          .documentTypeList("emailSuppression")
                          .title("Adresses en opposition (désinscrites)")
                          .defaultOrdering([{ field: "addedAt", direction: "desc" }])
                          .initialValueTemplates([]),
                      ),
                    structure.listItem().title("Exporter les inscrits").child(structure.component(ExportSubscribers).id("export-inscrits").title("Exporter les inscrits")),
                  ]),
              ),
          ]),
    }),
    frFRLocale(),
  ],
  schema: { types: schemaTypes },
  document: {
    // Subscribers are only created by the site; the playlist page is a singleton.
    newDocumentOptions: (templates) => templates.filter((template) => !["subscriber", "subscriberPage", "playlistAccess", "emailSuppression"].includes(template.templateId)),
  },
  // Session kept in the browser (no third-party cookie): lets « Exporter les inscrits »
  // send the signed-in user's own token to the site, which checks project membership.
  auth: { loginMethod: "token" },
});
