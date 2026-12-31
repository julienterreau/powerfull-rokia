import { createElement } from "react";
import { render } from "react-email";
import { Resend } from "resend";
import { ConfirmEmail, type ConfirmEmailProps } from "@/emails/ConfirmEmail";

/**
 * Server-only e-mail sending with Resend (RESEND_API_KEY, RESEND_FROM).
 * When RESEND_SEGMENT_ID is set, confirmed subscribers are mirrored in that Resend segment;
 * Sanity stays the source of truth. Errors are logged here and never reach the visitor.
 */

let client: Resend | null = null;

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM);
}

function resend() {
  if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY manquant.");
  client ??= new Resend(process.env.RESEND_API_KEY);
  return client;
}

function logError(action: string, error: unknown) {
  const detail = error && typeof error === "object" && "message" in error ? `${"name" in error ? String(error.name) + " — " : ""}${String(error.message)}` : String(error);
  console.error(`[resend] ${action} : ${detail}`);
}

type ConfirmationEmail = Omit<ConfirmEmailProps, "siteUrl"> & {
  to: string;
  subject: string;
  siteUrl: string;
  /** Endpoint for one-click unsubscribe (RFC 8058), sent in the List-Unsubscribe header. */
  oneClickUrl: string;
};

/** Returns true when Resend accepted the message. */
export async function sendConfirmationEmail({ to, subject, oneClickUrl, ...props }: ConfirmationEmail) {
  try {
    const element = createElement(ConfirmEmail, props);
    const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
    const { error } = await resend().emails.send({
      from: process.env.RESEND_FROM as string,
      to,
      subject,
      html,
      text,
      headers: {
        "List-Unsubscribe": `<${oneClickUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });
    if (error) {
      logError("envoi de l'e-mail de confirmation", error);
      return false;
    }
    return true;
  } catch (error) {
    logError("envoi de l'e-mail de confirmation", error);
    return false;
  }
}

const segmentId = () => process.env.RESEND_SEGMENT_ID || "";

/** Adds a confirmed subscriber to the Resend segment, creating the contact if needed. */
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
