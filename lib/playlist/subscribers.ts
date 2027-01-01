import { createHash } from "node:crypto";
import { createClient, type SanityClient } from "@sanity/client";
import { sanityApiToken, sanityApiVersion, sanityDataset, sanityProjectId } from "@/lib/sanity/client";

/**
 * Server-only access to the `subscriber` documents. Writes use SANITY_INSCRIPTIONS_TOKEN,
 * or SANITY_API_TOKEN until a dedicated token exists. The ids start with "subscriber.",
 * which keeps the documents out of any unauthenticated query.
 */

export type SubscriberStatus = "pending" | "confirmed";

export type Subscriber = {
  _id: string;
  firstName?: string;
  email: string;
  status: SubscriberStatus;
  consent?: { given?: boolean; text?: string; at?: string };
  subscribedAt?: string;
  confirmedAt?: string;
  source?: string;
  tokenHash?: string;
  tokenExpiresAt?: string;
  lastEmailAt?: string;
  lastSeenAt?: string;
  /** Set when Google confirmed the subscription to the channel. */
  youtubeVerifiedAt?: string;
  /** Ticked by the admin in the Studio: access without the Google check. */
  manualAccess?: boolean;
  /** Ticked « Recevoir les nouvelles vidéos par e-mail »: in the Resend segment. */
  newsletter?: boolean;
};

/** The playlist opens once Google has confirmed the subscription, or the admin approved the access. */
export function hasPlaylistAccess(subscriber: Subscriber | null | undefined) {
  return Boolean(subscriber?.youtubeVerifiedAt) || subscriber?.manualAccess === true;
}

/** Subscribers without any interaction for this long are deleted. */
export const INACTIVITY_LIMIT_MS = 3 * 365.25 * 24 * 60 * 60 * 1000;

const writeToken = () => process.env.SANITY_INSCRIPTIONS_TOKEN || sanityApiToken;

export function subscribersConfigured() {
  return Boolean(sanityProjectId && sanityDataset && writeToken());
}

let client: SanityClient | null = null;

function db() {
  if (!subscribersConfigured()) throw new Error("Sanity n'est pas configuré pour les inscriptions.");
  client ??= createClient({ projectId: sanityProjectId, dataset: sanityDataset, apiVersion: sanityApiVersion, token: writeToken(), useCdn: false, perspective: "raw" });
  return client;
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

/** SHA-256 of the normalized address: the only thing kept in the opt-out list. */
export function emailHash(email: string) {
  return createHash("sha256").update(normalizeEmail(email)).digest("hex");
}

/** One document per address: the id is derived from the normalized e-mail. */
export function subscriberId(email: string) {
  return `subscriber.${emailHash(email).slice(0, 32)}`;
}

/** The opt-out entry of an address shares the hash part of its subscriber id. */
function suppressionIdFor(subscriberDocId: string) {
  return `suppression.${subscriberDocId.replace(/^subscriber\./, "")}`;
}

export function getSubscriber(id: string) {
  return db().fetch<Subscriber | null>(`*[_id == $id && _type == "subscriber"][0]`, { id });
}

export function listSubscribers() {
  return db().fetch<Subscriber[]>(`*[_type == "subscriber" && !(_id in path("drafts.**"))] | order(subscribedAt desc)`);
}

/**
 * Private settings (id « private.playlistAccess »: never readable without a token, unlike the
 * public page texts): the playlist id and the addresses let in without the Google check.
 */
export type PlaylistAccess = { playlistId: string | null; manualEmails: string[] };

export async function getPlaylistAccess(): Promise<PlaylistAccess> {
  const doc = await db().fetch<{ playlistId?: string; manualEmails?: string[] } | null>(`*[_id == "private.playlistAccess"][0]{playlistId, manualEmails}`);
  return { playlistId: doc?.playlistId?.trim() || null, manualEmails: (doc?.manualEmails ?? []).map(normalizeEmail) };
}

type GoogleOutcome = { email: string; firstName?: string; subscribed: boolean; manual: boolean; newsletter: boolean; consentText: string };

/**
 * After Google answered: records the verified subscriber (one document per address) and returns
 * it, or returns null when the visitor may not enter (not subscribed and no manual access).
 * Nothing is written for a visitor who is not let in.
 */
export async function recordGoogleCheck({ email, firstName, subscribed, manual, newsletter, consentText }: GoogleOutcome) {
  const id = subscriberId(email);
  const existing = await getSubscriber(id);
  if (!subscribed && !manual && !existing?.manualAccess) return null;
  const now = new Date().toISOString();
  const set: Partial<Subscriber> = { email: normalizeEmail(email), status: "confirmed", confirmedAt: existing?.confirmedAt ?? now };
  if (firstName && !existing?.firstName) set.firstName = firstName;
  if (subscribed) set.youtubeVerifiedAt = now;
  if (manual) set.manualAccess = true;
  // Consent is only ever added here, never withdrawn: withdrawing goes through the unsubscribe link.
  if (newsletter) Object.assign(set, { newsletter: true, consent: { given: true, text: consentText, at: now } });
  await db()
    .transaction()
    .createIfNotExists({ _id: id, _type: "subscriber", email: normalizeEmail(email), status: "confirmed", subscribedAt: now, source: "google" })
    .patch(id, (patch) => patch.set(set))
    .commit();
  return getSubscriber(id);
}

export async function updateSubscriber(id: string, set: Partial<Omit<Subscriber, "_id">>, unset: (keyof Subscriber)[] = []) {
  let patch = db().patch(id).set(set);
  if (unset.length) patch = patch.unset(unset);
  await patch.commit();
}

/**
 * Unsubscribe from the e-mails: the consent is erased and the address's hash joins the opt-out
 * list, in one transaction. A record that still grants playlist access is kept (without its
 * consent); any other record is deleted. Returns the address, or null when there was no record.
 */
export async function unsubscribe(id: string) {
  const subscriber = await getSubscriber(id);
  if (!subscriber) return null;
  const transaction = db().transaction();
  if (hasPlaylistAccess(subscriber)) transaction.patch(id, (patch) => patch.set({ newsletter: false }).unset(["consent"]));
  else transaction.delete(id);
  await transaction
    .createOrReplace({ _id: suppressionIdFor(id), _type: "emailSuppression", emailHash: emailHash(subscriber.email), addedAt: new Date().toISOString() })
    .commit();
  return subscriber.email;
}

export async function isSuppressed(id: string) {
  return Boolean(await db().fetch<string | null>(`*[_id == $id][0]._id`, { id: suppressionIdFor(id) }));
}

/** Signing up again and confirming the address takes it off the opt-out list. */
export async function removeSuppression(id: string) {
  await db().delete(suppressionIdFor(id));
}

/** Records a visit to the unlocked playlist (an interaction), at most once a day. */
export async function touchLastSeen(subscriber: Subscriber) {
  if (subscriber.lastSeenAt && Date.now() - new Date(subscriber.lastSeenAt).getTime() < 24 * 60 * 60 * 1000) return;
  await updateSubscriber(subscriber._id, { lastSeenAt: new Date().toISOString() });
}

/**
 * Deletes subscribers with no interaction (sign-up, confirmation, e-mail requested, playlist
 * visit, subscription check) for 3 years. Returns the deleted addresses so they can also leave Resend.
 */
export async function purgeInactiveSubscribers(now = Date.now()) {
  const cutoff = new Date(now - INACTIVITY_LIMIT_MS).toISOString();
  const stale = await db().fetch<{ _id: string; email: string }[]>(
    `*[_type == "subscriber"
        && coalesce(subscribedAt, _createdAt) < $cutoff
        && coalesce(confirmedAt, "0") < $cutoff
        && coalesce(lastEmailAt, "0") < $cutoff
        && coalesce(lastSeenAt, "0") < $cutoff
        && coalesce(youtubeVerifiedAt, "0") < $cutoff]{_id, email}`,
    { cutoff },
  );
  if (stale.length) {
    const transaction = db().transaction();
    stale.forEach((item) => transaction.delete(item._id));
    await transaction.commit();
  }
  return stale.map((item) => item.email);
}

/** True when the signed-in Studio user (identified by their own session token) belongs to the project. */
export async function isProjectMember(userToken: string) {
  if (!sanityProjectId || !userToken) return false;
  try {
    const response = await fetch(`https://api.sanity.io/v2021-06-07/projects/${sanityProjectId}`, {
      headers: { Authorization: `Bearer ${userToken}` },
      cache: "no-store",
    });
    if (!response.ok) return false;
    const project = (await response.json()) as { id?: string; members?: { isCurrentUser?: boolean; isRobot?: boolean }[] };
    return project.id === sanityProjectId && Boolean(project.members?.some((member) => member.isCurrentUser && !member.isRobot));
  } catch {
    return false;
  }
}
