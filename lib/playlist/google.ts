import { createHash, randomBytes } from "node:crypto";
import { playlistLinks } from "./links";
import { safeEqual, sign, verify } from "./tokens";

/**
 * Access through Google (OAuth 2.0, authorization code + PKCE). The visitor lets the site read
 * their e-mail address and their YouTube account once; the site asks YouTube a single question
 * (« subscribed to this channel? ») and revokes the access straight after. No Google token is
 * ever stored.
 */

export const GOOGLE_STATE_COOKIE = "pr_google";
export const GOOGLE_STATE_MAX_AGE = 10 * 60;
const SCOPE = "openid email https://www.googleapis.com/auth/youtube.readonly";
const TIMEOUT_MS = 10_000;

/** Test only: sends every Google call to a local mock. Never set it in production. */
function endpoints() {
  const base = process.env.GOOGLE_TEST_BASE_URL?.replace(/\/+$/, "");
  return {
    auth: base ? `${base}/auth` : "https://accounts.google.com/o/oauth2/v2/auth",
    token: base ? `${base}/token` : "https://oauth2.googleapis.com/token",
    revoke: base ? `${base}/revoke` : "https://oauth2.googleapis.com/revoke",
    subscriptions: base ? `${base}/youtube/v3/subscriptions` : "https://www.googleapis.com/youtube/v3/subscriptions",
  };
}

/** The channel to check, as its id (UC + 22 characters), from YOUTUBE_CHANNEL_ID. */
export function youtubeChannelId() {
  const id = process.env.YOUTUBE_CHANNEL_ID?.trim();
  return id && /^UC[A-Za-z0-9_-]{22}$/.test(id) ? id : null;
}

export function googleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && youtubeChannelId());
}

/** Must be listed, exactly, under « URI de redirection autorisés » in Google Cloud. */
export const googleRedirectUri = () => `${playlistLinks.site()}/api/abonnes/google/callback`;

/** Builds the Google consent URL and the signed cookie for the return trip. */
export function startGoogleCheck(newsletter: boolean) {
  const state = randomBytes(16).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const url = new URL(endpoints().auth);
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID || "",
    redirect_uri: googleRedirectUri(),
    response_type: "code",
    scope: SCOPE,
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    access_type: "online",
    // Lets the visitor pick the account (or channel) they subscribed with.
    prompt: "select_account",
  }).toString();
  return { url: url.toString(), cookie: sign("google-oauth", `${state}~${verifier}~${newsletter ? 1 : 0}`) };
}

/** Reads the signed cookie back and checks the `state` Google returned. */
export function readGoogleState(cookie: string | undefined, state: string | null) {
  const value = verify("google-oauth", cookie);
  if (!value || !state) return null;
  const [savedState, verifier, newsletter] = value.split("~");
  if (!savedState || !verifier || !safeEqual(savedState, state)) return null;
  return { verifier, newsletter: newsletter === "1" };
}

export type GoogleCheck = { result: "subscribed" | "not-subscribed"; email: string } | { result: "error" };

/** Accounts without a YouTube channel, or without any subscription: not subscribed. */
const NOT_SUBSCRIBED_REASONS = new Set(["youtubeSignupRequired", "subscriberNotFound", "channelNotFound", "accountClosed", "accountSuspended"]);

/**
 * The verified address, from the ID token. It comes straight from Google's token endpoint over
 * TLS, so its signature needs no further check (OpenID Connect Core, 3.1.3.7); issuer, audience,
 * expiry and `email_verified` are still checked.
 */
function verifiedEmail(idToken: string | undefined) {
  try {
    const payload = JSON.parse(Buffer.from(idToken?.split(".")[1] ?? "", "base64url").toString("utf8")) as {
      iss?: string;
      aud?: string;
      exp?: number;
      email?: string;
      email_verified?: boolean;
    };
    const issuerOk = payload.iss === "https://accounts.google.com" || payload.iss === "accounts.google.com";
    const fresh = typeof payload.exp === "number" && payload.exp * 1000 > Date.now();
    if (!issuerOk || payload.aud !== process.env.GOOGLE_CLIENT_ID || !fresh || payload.email_verified !== true || !payload.email) return null;
    return payload.email;
  } catch {
    return null;
  }
}

async function exchangeCode(code: string, verifier: string) {
  const response = await fetch(endpoints().token, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID || "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
      redirect_uri: googleRedirectUri(),
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    console.error("[abonnes] échange du code Google refusé :", response.status, (await response.text()).slice(0, 300));
    return null;
  }
  return (await response.json()) as { access_token?: string; id_token?: string };
}

async function revoke(token: string) {
  try {
    await fetch(endpoints().revoke, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    console.error("[abonnes] révocation Google impossible :", error instanceof Error ? error.message : error);
  }
}

/** Exchanges the code, reads the address, asks YouTube whether the account follows the channel, then revokes the access. */
export async function checkWithGoogle(code: string, verifier: string): Promise<GoogleCheck> {
  const channelId = youtubeChannelId();
  if (!channelId) return { result: "error" };
  let token: string | undefined;
  try {
    const tokens = await exchangeCode(code, verifier);
    token = tokens?.access_token;
    const email = verifiedEmail(tokens?.id_token);
    if (!token || !email) {
      if (tokens && !email) console.error("[abonnes] adresse Google absente ou non vérifiée dans la réponse.");
      return { result: "error" };
    }
    const url = new URL(endpoints().subscriptions);
    url.search = new URLSearchParams({ part: "id", mine: "true", forChannelId: channelId, maxResults: "1" }).toString();
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (response.ok) {
      const data = (await response.json()) as { items?: unknown[] };
      return { result: (data.items?.length ?? 0) > 0 ? "subscribed" : "not-subscribed", email };
    }
    const body = (await response.json().catch(() => null)) as { error?: { errors?: { reason?: string }[] } } | null;
    const reason = body?.error?.errors?.[0]?.reason ?? "";
    if (NOT_SUBSCRIBED_REASONS.has(reason)) return { result: "not-subscribed", email };
    console.error("[abonnes] lecture des abonnements YouTube refusée :", response.status, reason);
    return { result: "error" };
  } catch (error) {
    console.error("[abonnes] vérification Google impossible :", error instanceof Error ? error.message : error);
    return { result: "error" };
  } finally {
    if (token) await revoke(token);
  }
}
