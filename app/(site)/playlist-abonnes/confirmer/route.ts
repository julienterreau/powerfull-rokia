import { NextResponse, type NextRequest } from "next/server";
import { addToSegment } from "@/lib/email";
import { PLAYLIST_PATH } from "@/lib/playlist/defaults";
import { getSubscriberByTokenHash, removeSuppression, subscribersConfigured, updateSubscriber } from "@/lib/playlist/subscribers";
import { ACCESS_COOKIE, ACCESS_COOKIE_MAX_AGE, hashToken, secretsConfigured, sign } from "@/lib/playlist/tokens";

/** Relative redirect: correct behind the Coolify proxy whatever the internal host. */
function redirectTo(path: string) {
  return new NextResponse(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
}

/**
 * Link from the confirmation e-mail. The link stays valid for 7 days and until a newer one
 * is sent, and confirming twice changes nothing: mail scanners that open links first
 * do not spoil it for the visitor.
 */
export async function GET(request: NextRequest) {
  const invalid = redirectTo(`${PLAYLIST_PATH}/lien-invalide`);
  const token = request.nextUrl.searchParams.get("token");
  if (!token || token.length > 200 || !subscribersConfigured() || !secretsConfigured()) return invalid;

  try {
    const subscriber = await getSubscriberByTokenHash(hashToken(token));
    if (!subscriber) return invalid;
    if (!subscriber.tokenExpiresAt || new Date(subscriber.tokenExpiresAt).getTime() < Date.now()) return invalid;

    if (subscriber.status !== "confirmed") {
      await updateSubscriber(subscriber._id, { status: "confirmed", confirmedAt: new Date().toISOString() });
      // The owner of the address asked again: it leaves the opt-out list (no-op if absent).
      await removeSuppression(subscriber._id);
      await addToSegment(subscriber.email, subscriber.firstName);
    }

    const response = redirectTo(`${PLAYLIST_PATH}?bienvenue=1`);
    response.cookies.set(ACCESS_COOKIE, sign("access-cookie", subscriber._id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ACCESS_COOKIE_MAX_AGE,
    });
    return response;
  } catch (error) {
    console.error("[abonnes] confirmation impossible :", error instanceof Error ? error.message : error);
    return invalid;
  }
}
