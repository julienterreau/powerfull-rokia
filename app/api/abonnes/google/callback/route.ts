import { after, NextResponse, type NextRequest } from "next/server";
import { addToSegment } from "@/lib/email";
import { getSubscriberPage } from "@/lib/playlist/content";
import { PLAYLIST_PATH } from "@/lib/playlist/defaults";
import { checkWithGoogle, GOOGLE_STATE_COOKIE, readGoogleState } from "@/lib/playlist/google";
import { getPlaylistAccess, normalizeEmail, recordGoogleCheck, removeSuppression } from "@/lib/playlist/subscribers";
import { ACCESS_COOKIE, ACCESS_COOKIE_MAX_AGE, sign } from "@/lib/playlist/tokens";

/** Back to the page with the outcome; the one-use state cookie is always cleared. */
function back(status: string) {
  const response = new NextResponse(null, { status: 303, headers: { Location: `${PLAYLIST_PATH}?abonnement=${status}`, "Cache-Control": "no-store" } });
  response.cookies.set(GOOGLE_STATE_COOKIE, "", { path: "/api/abonnes/google", maxAge: 0 });
  return response;
}

/**
 * Google sends the visitor back here after the consent screen. A subscriber to the channel, or an
 * address the admin let in, gets the signed access cookie; nobody else is recorded.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  if (params.get("error")) return back(params.get("error") === "access_denied" ? "annule" : "erreur");

  const saved = readGoogleState(request.cookies.get(GOOGLE_STATE_COOKIE)?.value, params.get("state"));
  const code = params.get("code");
  if (!saved || !code) return back("erreur");

  try {
    const check = await checkWithGoogle(code, saved.verifier);
    if (check.result === "error") return back("erreur");

    const [{ manualEmails }, page] = await Promise.all([getPlaylistAccess(), getSubscriberPage()]);
    const subscriber = await recordGoogleCheck({
      email: check.email,
      subscribed: check.result === "subscribed",
      manual: manualEmails.includes(normalizeEmail(check.email)),
      newsletter: saved.newsletter,
      consentText: page.newsletterLabel,
    });
    if (!subscriber) return back("non");

    if (saved.newsletter) {
      after(async () => {
        // A new, explicit consent takes the address off the opt-out list.
        await removeSuppression(subscriber._id).catch(() => {});
        await addToSegment(subscriber.email, subscriber.firstName);
      });
    }

    const response = back("ok");
    response.cookies.set(ACCESS_COOKIE, sign("access-cookie", subscriber._id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ACCESS_COOKIE_MAX_AGE,
    });
    return response;
  } catch (error) {
    console.error("[abonnes] retour de Google impossible :", error instanceof Error ? error.message : error);
    return back("erreur");
  }
}
