import { frFRLocale } from "@sanity/locale-fr-fr";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import type { StructureResolver } from "sanity/structure";
import { ExportSubscribers } from "./sanity/ExportSubscribers";
import { SUBSCRIBER_STATUSES, schemaTypes } from "./sanity/schemaTypes";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID || "missing-project-id";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.SANITY_DATASET || "production";

const singleton = (id: string, type: string, title: string) => (structure: Parameters<StructureResolver>[0]) =>
  structure.listItem().title(title).child(structure.document().schemaType(type).documentId(id).title(title));

const STATUS_PLURALS: Record<string, string> = { pending: "En attente", confirmed: "Confirmés" };

/** Subscribers, newest first, optionally restricted to one status. */
const subscriberList = (title: string, status?: string) => (structure: Parameters<StructureResolver>[0]) =>
  structure
    .listItem()
    .id(status ? `inscrits-${status}` : "inscrits-tous")
    .title(title)
    .child(
      structure
        .documentList()
        .id(status ? `inscrits-${status}` : "inscrits-tous")
        .title(title)
        .apiVersion("2026-10-22")
        .schemaType("subscriber")
        .filter(status ? `_type == "subscriber" && status == $status` : `_type == "subscriber"`)
        .params(status ? { status } : {})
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
            structure
              .listItem()
              .title("Inscrits (playlist)")
              .child(
                structure
                  .list()
                  .title("Inscrits")
                  .items([
                    subscriberList("Tous les inscrits")(structure),
                    ...SUBSCRIBER_STATUSES.map((status) => subscriberList(STATUS_PLURALS[status.value] ?? status.title, status.value)(structure)),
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
    newDocumentOptions: (templates) => templates.filter((template) => !["subscriber", "subscriberPage", "emailSuppression"].includes(template.templateId)),
  },
  // Session kept in the browser (no third-party cookie): lets « Exporter les inscrits »
  // send the signed-in user's own token to the site, which checks project membership.
  auth: { loginMethod: "token" },
});
