import { NextResponse, type NextRequest } from "next/server";
import { PLAYLIST_PATH } from "@/lib/playlist/defaults";
import { GOOGLE_STATE_COOKIE, GOOGLE_STATE_MAX_AGE, googleConfigured, startGoogleCheck } from "@/lib/playlist/google";
import { subscribersConfigured } from "@/lib/playlist/subscribers";
import { ipKey, secretsConfigured } from "@/lib/playlist/tokens";
import { rateLimit } from "@/lib/rate-limit";

const back = (status: string) =>
  new NextResponse(null, { status: 303, headers: { Location: `${PLAYLIST_PATH}?abonnement=${status}`, "Cache-Control": "no-store" } });

/**
 * « Continuer avec Google » (form POST): sends the visitor to Google's consent screen, with a
 * short-lived signed cookie for the return trip. The form's optional `newsletter` box rides along.
 */
export async function POST(request: NextRequest) {
  if (!secretsConfigured() || !subscribersConfigured()) return back("erreur");
  if (!googleConfigured()) return back("indisponible");

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  if (!rateLimit(`google:${ipKey(ip)}`, 10, 10 * 60_000)) return back("trop");

  const form = await request.formData().catch(() => null);
  const { url, cookie } = startGoogleCheck(form?.get("newsletter") === "on");
  const response = new NextResponse(null, { status: 303, headers: { Location: url, "Cache-Control": "no-store" } });
  response.cookies.set(GOOGLE_STATE_COOKIE, cookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/abonnes/google",
    maxAge: GOOGLE_STATE_MAX_AGE,
  });
  return response;
}
