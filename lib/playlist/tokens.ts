import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** Server-only helpers: signed cookie, unsubscribe links and the confirmation link token. */

export const ACCESS_COOKIE = "pr_sub";
export const ACCESS_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
export const CONFIRM_LINK_TTL_MS = 7 * 24 * 60 * 60 * 1000;

type Purpose = "access-cookie" | "unsubscribe" | "ip";

function masterSecret() {
  const secret = process.env.COOKIE_SECRET || "";
  if (secret.length < 32) throw new Error("COOKIE_SECRET doit contenir au moins 32 caractères.");
  return secret;
}

export function secretsConfigured() {
  return (process.env.COOKIE_SECRET || "").length >= 32;
}

/** One key per purpose, so a cookie can never be replayed as an unsubscribe link. */
function keyFor(purpose: Purpose) {
  return createHmac("sha256", masterSecret()).update(`powerfull-rokia:${purpose}`).digest();
}

function mac(purpose: Purpose, value: string) {
  return createHmac("sha256", keyFor(purpose)).update(value).digest("base64url");
}

export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Returns `value.signature`. The value may contain dots; the signature never does. */
export function sign(purpose: Exclude<Purpose, "ip">, value: string) {
  return `${value}.${mac(purpose, value)}`;
}

/** Returns the signed value, or null when the signature does not match. */
export function verify(purpose: Exclude<Purpose, "ip">, signed: string | undefined | null) {
  if (!signed) return null;
  const index = signed.lastIndexOf(".");
  if (index <= 0) return null;
  const value = signed.slice(0, index);
  return safeEqual(signed.slice(index + 1), mac(purpose, value)) ? value : null;
}

/** Random token sent in the confirmation e-mail; only its hash is stored. */
export function newConfirmToken() {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** Rate-limit key derived from the IP: the IP itself is never kept, even in memory. */
export function ipKey(ip: string) {
  return mac("ip", ip).slice(0, 22);
}
