import { Resend } from "resend";

/**
 * Server-only Resend contacts (RESEND_API_KEY, RESEND_SEGMENT_ID). Subscribers who ticked
 * « Recevoir les nouvelles vidéos par e-mail » are mirrored in that segment, used to send the
 * announcements from Resend; Sanity stays the source of truth. Errors are logged, never shown.
 */

let client: Resend | null = null;

function resend() {
  if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY manquant.");
  client ??= new Resend(process.env.RESEND_API_KEY);
  return client;
}

function logError(action: string, error: unknown) {
  const detail = error && typeof error === "object" && "message" in error ? `${"name" in error ? String(error.name) + " — " : ""}${String(error.message)}` : String(error);
  console.error(`[resend] ${action} : ${detail}`);
}

const segmentId = () => process.env.RESEND_SEGMENT_ID || "";

/** Adds a subscriber who accepted the announcements to the Resend segment, creating the contact if needed. */
export async function addToSegment(email: string, firstName?: string) {
  const segment = segmentId();
  if (!segment || !process.env.RESEND_API_KEY) return;
  try {
    const created = await resend().contacts.create({ email, firstName, unsubscribed: false, segments: [{ id: segment }] });
    if (!created.error) return;
    // The contact already exists: subscribe it again and add it to the segment.
    const updated = await resend().contacts.update({ email, firstName, unsubscribed: false });
    if (updated.error) logError("mise à jour du contact", updated.error);
    const added = await resend().contacts.segments.add({ email, segmentId: segment });
    if (added.error) logError("ajout au segment", added.error);
  } catch (error) {
    logError("ajout au segment", error);
  }
}

/**
 * Deletes the contact from Resend (and so from the segment) after an unsubscribe or the
 * 3-year purge: like in Sanity, no first name or e-mail is kept there.
 */
export async function deleteContact(email: string) {
  if (!process.env.RESEND_API_KEY) return;
  try {
    const removed = await resend().contacts.remove({ email });
    if (removed.error && removed.error.name !== "not_found") logError("suppression du contact", removed.error);
  } catch (error) {
    logError("suppression du contact", error);
  }
}
