// Signed unsubscribe tokens. A token names exactly one thing to switch off ("reminders" for a
// member, or "updates" for one registration), so a forwarded email can't change anything else.
// HMAC-SHA256 with a server secret; compared in constant time.
import { createHmac, timingSafeEqual } from "node:crypto";

export type UnsubscribeKind = "reminders" | "updates";
export interface UnsubscribeTarget { kind: UnsubscribeKind; id: string }

const ID_RE = /^[A-Za-z0-9-]{1,36}$/;

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(`unsubscribe:${payload}`).digest("base64url");
}

export function makeUnsubscribeToken(target: UnsubscribeTarget, secret: string): string {
  if (!secret) throw new Error("No secret for unsubscribe links (EMAIL_TOKEN_SECRET or NEXTAUTH_SECRET).");
  const payload = `${target.kind}.${target.id}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function readUnsubscribeToken(token: string, secret: string): UnsubscribeTarget | null {
  if (!secret || typeof token !== "string" || token.length > 200) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [kind, id, mac] = parts;
  if ((kind !== "reminders" && kind !== "updates") || !ID_RE.test(id)) return null;
  const expected = Buffer.from(sign(`${kind}.${id}`, secret));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return { kind, id };
}

export function emailTokenSecret(env: Record<string, string | undefined> = process.env): string {
  return env.EMAIL_TOKEN_SECRET || env.NEXTAUTH_SECRET || "";
}
