import { NextResponse, type NextRequest } from "next/server";
import { deleteContact } from "@/lib/email";
import { PLAYLIST_PATH } from "@/lib/playlist/defaults";
import { isSuppressed, subscribersConfigured, unsubscribe } from "@/lib/playlist/subscribers";
import { ACCESS_COOKIE, secretsConfigured, verify } from "@/lib/playlist/tokens";

const PAGE = `${PLAYLIST_PATH}/desinscription`;

function redirectTo(path: string) {
  return new NextResponse(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
}

/**
 * Deletes the record and adds the address's hash to the opt-out list (idempotent: a second
 * click finds the opt-out entry). Returns false when the link is not valid.
 */
async function processUnsubscribe(token: string | null) {
  if (!token || !subscribersConfigured() || !secretsConfigured()) return false;
  const id = verify("unsubscribe", token);
  if (!id) return false;
  const email = await unsubscribe(id);
  if (email) {
    await deleteContact(email);
    return true;
  }
  return isSuppressed(id);
}

/** A plain GET never unsubscribes (mail scanners open links): it leads to the page with the button. */
export function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  return redirectTo(token ? `${PAGE}?token=${encodeURIComponent(token)}` : PAGE);
}

/**
 * Two callers:
 * - the « Confirmer la désinscription » form (field `token`), redirected back to the page;
 * - mail clients' one-click unsubscribe (RFC 8058): token in the URL, body `List-Unsubscribe=One-Click`.
 */
export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const fromPage = typeof form?.get("token") === "string";
  const token = fromPage ? String(form?.get("token")) : request.nextUrl.searchParams.get("token");

  try {
    const done = await processUnsubscribe(token);
    if (!fromPage) return new NextResponse(done ? "Désinscription enregistrée." : "Lien invalide.", { status: done ? 200 : 400 });
    if (!done) return redirectTo(`${PAGE}?erreur=1`);
    const response = redirectTo(`${PAGE}?ok=1`);
    response.cookies.delete(ACCESS_COOKIE);
    return response;
  } catch (error) {
    console.error("[abonnes] désinscription impossible :", error instanceof Error ? error.message : error);
    return fromPage ? redirectTo(`${PAGE}?erreur=1`) : new NextResponse("Erreur temporaire.", { status: 500 });
  }
}
