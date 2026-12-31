import { deleteContact } from "@/lib/email";
import { purgeInactiveSubscribers, subscribersConfigured } from "./subscribers";

const DAY_MS = 24 * 60 * 60 * 1000;
let lastRun = 0;

/**
 * Deletes subscribers inactive for 3 years, at most once a day per server process.
 * Called with `after()` from the playlist page and the sign-up route, so it needs no
 * scheduled task and never slows a response down.
 */
export async function purgeInactiveIfDue() {
  if (!subscribersConfigured() || Date.now() - lastRun < DAY_MS) return;
  lastRun = Date.now();
  try {
    const emails = await purgeInactiveSubscribers();
    for (const email of emails) await deleteContact(email);
    if (emails.length) console.info(`[abonnes] ${emails.length} inscrit(s) sans interaction depuis 3 ans supprimé(s).`);
  } catch (error) {
    lastRun = 0;
    console.error("[abonnes] purge des inscrits inactifs impossible :", error instanceof Error ? error.message : error);
  }
}
