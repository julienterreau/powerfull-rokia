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
};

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

export function getSubscriberByTokenHash(tokenHash: string) {
  return db().fetch<Subscriber | null>(`*[_type == "subscriber" && tokenHash == $tokenHash][0]`, { tokenHash });
}

export function listSubscribers() {
  return db().fetch<Subscriber[]>(`*[_type == "subscriber" && !(_id in path("drafts.**"))] | order(subscribedAt desc)`);
}

export async function createSubscriber(doc: Omit<Subscriber, "_id"> & { _id: string }) {
  await db().createIfNotExists({ _type: "subscriber", ...doc });
}

export async function updateSubscriber(id: string, set: Partial<Omit<Subscriber, "_id">>, unset: (keyof Subscriber)[] = []) {
  let patch = db().patch(id).set(set);
  if (unset.length) patch = patch.unset(unset);
  await patch.commit();
}

/**
 * Unsubscribe: deletes the whole record (first name, consent, dates) and keeps only the
 * address's hash in the opt-out list, in one transaction. Returns the deleted address, or
 * null when there was no record (already unsubscribed or never existed).
 */
export async function unsubscribe(id: string) {
  const subscriber = await getSubscriber(id);
  if (!subscriber) return null;
  await db()
    .transaction()
    .delete(id)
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
 * visit) for 3 years. Returns the deleted addresses so they can also leave Resend.
 */
export async function purgeInactiveSubscribers(now = Date.now()) {
  const cutoff = new Date(now - INACTIVITY_LIMIT_MS).toISOString();
  const stale = await db().fetch<{ _id: string; email: string }[]>(
    `*[_type == "subscriber"
        && coalesce(subscribedAt, _createdAt) < $cutoff
        && coalesce(confirmedAt, "0") < $cutoff
        && coalesce(lastEmailAt, "0") < $cutoff
        && coalesce(lastSeenAt, "0") < $cutoff]{_id, email}`,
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
