import { NextResponse, type NextRequest } from "next/server";
import { isProjectMember, listSubscribers, subscribersConfigured, type Subscriber } from "@/lib/playlist/subscribers";
import { safeEqual } from "@/lib/playlist/tokens";

/**
 * CSV export of the subscribers. Two ways in:
 * - from the Studio: `Authorization: Bearer <session token of the signed-in user>`, accepted only
 *   when that user is a (human) member of the Sanity project;
 * - fallback for curl: `?secret=EXPORT_SECRET` or the `x-export-secret` header.
 */

async function authorized(request: NextRequest) {
  const exportSecret = process.env.EXPORT_SECRET || "";
  const given = request.nextUrl.searchParams.get("secret") || request.headers.get("x-export-secret") || "";
  if (exportSecret.length >= 16 && given && safeEqual(given, exportSecret)) return true;
  const bearer = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  return bearer ? isProjectMember(bearer) : false;
}

const date = (value?: string) => (value ? new Date(value).toLocaleString("fr-FR", { timeZone: "Europe/Paris" }) : "");

/** Quotes every cell and neutralises spreadsheet formulas (=, +, -, @). */
function cell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

function toCsv(subscribers: Subscriber[]) {
  const header = [
    "E-mail",
    "Prénom",
    "Premier accès le",
    "Abonnement YouTube vérifié le",
    "Accès validé par l'admin",
    "Dernière visite",
    "Annonces par e-mail",
    "Texte accepté",
    "Accord donné le",
  ];
  const rows = subscribers.map((item) => [
    item.email,
    item.firstName ?? "",
    date(item.subscribedAt),
    date(item.youtubeVerifiedAt),
    item.manualAccess ? "Oui" : "Non",
    date(item.lastSeenAt),
    item.newsletter ? "Oui" : "Non",
    item.newsletter ? (item.consent?.text ?? "") : "",
    item.newsletter ? date(item.consent?.at) : "",
  ]);
  // Semicolons and a BOM: opens correctly in Excel set to French.
  return "\uFEFF" + [header, ...rows].map((row) => row.map(cell).join(";")).join("\r\n");
}

export async function GET(request: NextRequest) {
  if (!(await authorized(request))) return NextResponse.json({ error: "Accès refusé." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  if (!subscribersConfigured()) return NextResponse.json({ error: "Sanity n'est pas configuré." }, { status: 503 });
  try {
    const csv = toCsv(await listSubscribers());
    const day = new Date().toISOString().slice(0, 10);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="inscrits-playlist-${day}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[abonnes] export impossible :", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Export impossible." }, { status: 500 });
  }
}
