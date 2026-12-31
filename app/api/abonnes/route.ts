import { after, NextResponse } from "next/server";
import { purgeInactiveIfDue } from "@/lib/playlist/maintenance";
import { emailConfigured, sendConfirmationEmail } from "@/lib/email";
import { getSubscriberPage } from "@/lib/playlist/content";
import { playlistLinks } from "@/lib/playlist/links";
import { getSubscriber, createSubscriber, subscriberId, subscribersConfigured, updateSubscriber } from "@/lib/playlist/subscribers";
import { CONFIRM_LINK_TTL_MS, hashToken, ipKey, newConfirmToken, secretsConfigured } from "@/lib/playlist/tokens";
import { rateLimit } from "@/lib/rate-limit";
import { playlistSubscribeSchema } from "@/lib/schemas/forms";

/** The same answer whatever the address, so the form never reveals who is registered. */
const SENT = { ok: true, message: "Vérifiez votre boîte mail pour débloquer la playlist." };
const UNAVAILABLE = { error: "L'e-mail n'a pas pu être envoyé. Réessayez dans quelques minutes." };
const RESEND_COOLDOWN_MS = 60_000;

export async function POST(request: Request) {
  after(purgeInactiveIfDue);
  if (!subscribersConfigured() || !emailConfigured() || !secretsConfigured()) {
    console.error("[abonnes] configuration incomplète : vérifiez SANITY_INSCRIPTIONS_TOKEN (ou SANITY_API_TOKEN), RESEND_API_KEY, RESEND_FROM et COOKIE_SECRET.");
    return NextResponse.json(UNAVAILABLE, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  if (!rateLimit(`abonnes:${ipKey(ip)}`, 6, 10 * 60_000)) {
    return NextResponse.json({ error: "Trop de tentatives. Réessayez dans quelques minutes." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  // Honeypot filled in: a robot. Answer as if everything went well.
  if (body?.company) return NextResponse.json(SENT);
  const parsed = playlistSubscribeSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: issue?.message ?? "Formulaire incomplet.", field: issue?.path[0] }, { status: 400 });
  }

  const { firstName, email } = parsed.data;
  const id = subscriberId(email);
  const now = new Date();
  const nowIso = now.toISOString();

  try {
    const [page, existing] = await Promise.all([getSubscriberPage(), getSubscriber(id)]);

    // At most one e-mail a minute per address. (Unsubscribing deletes the record, so signing up
    // again right after is never held back.)
    if (existing?.lastEmailAt && now.getTime() - new Date(existing.lastEmailAt).getTime() < RESEND_COOLDOWN_MS) {
      return NextResponse.json(SENT);
    }

    const token = newConfirmToken();
    // A new link replaces the previous one: only the latest link works.
    const link = { tokenHash: hashToken(token), tokenExpiresAt: new Date(now.getTime() + CONFIRM_LINK_TTL_MS).toISOString(), lastEmailAt: nowIso };
    const consent = { given: true, text: page.consentLabel, at: nowIso };

    if (!existing) {
      // New address, or one that unsubscribed before: its opt-out entry is removed only once
      // the new sign-up is confirmed, proving the owner of the address asked for it.
      await createSubscriber({ _id: id, firstName, email, status: "pending", consent, subscribedAt: nowIso, source: "playlist", ...link });
    } else if (existing.status === "pending") {
      await updateSubscriber(id, { firstName, consent, ...link });
    } else {
      // Already confirmed: only send a fresh access link, nothing is duplicated.
      await updateSubscriber(id, link);
    }

    const sent = await sendConfirmationEmail({
      to: email,
      subject: page.emailSubject,
      siteUrl: playlistLinks.site(),
      firstName: existing?.status === "confirmed" ? existing.firstName || firstName : firstName,
      text: page.emailText,
      confirmUrl: playlistLinks.confirm(token),
      unsubscribeUrl: playlistLinks.unsubscribePage(id),
      oneClickUrl: playlistLinks.oneClick(id),
    });
    if (!sent) {
      // Let the visitor try again straight away.
      await updateSubscriber(id, {}, ["lastEmailAt"]).catch(() => undefined);
      return NextResponse.json(UNAVAILABLE, { status: 502 });
    }
    return NextResponse.json(SENT);
  } catch (error) {
    console.error("[abonnes] inscription impossible :", error instanceof Error ? error.message : error);
    return NextResponse.json(UNAVAILABLE, { status: 500 });
  }
}
